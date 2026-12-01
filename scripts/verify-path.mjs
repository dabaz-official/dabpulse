import { mkdir } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { chromium } from '@playwright/test'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const RUN = new Date().toISOString().replace(/[:.]/g, '-')
const OUT = `.agent/evidence/${RUN}`

const failures = []
const notes = []

function check(condition, message) {
  if (condition) {
    notes.push(`ok   ${message}`)
  } else {
    failures.push(message)
    notes.push(`FAIL ${message}`)
  }
}

await mkdir(OUT, { recursive: true })

// Honor the shell's proxy settings; Chromium otherwise uses the system proxy,
// which can resolve public hosts differently from curl.
const proxyServer = process.env.HTTPS_PROXY ?? process.env.HTTP_PROXY
const browser = await chromium.launch(
  proxyServer ? { proxy: { server: proxyServer, bypass: process.env.NO_PROXY ?? undefined } } : {},
)

// --- Core path: start, hit, finish, persist best score -------------------
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const page = await context.newPage()
const consoleErrors = []
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text())
})
page.on('pageerror', (error) => consoleErrors.push(error.message))

await page.goto(BASE, { waitUntil: 'load' })
await page.screenshot({ path: `${OUT}/01-start-light.png` })
check(
  (await page.getByRole('heading', { level: 1 }).innerText()) ===
    'Tap the dot before the clock runs out',
  'h1 is the tagline',
)

const fontLoaded = await page.evaluate(() => document.fonts.check('16px "Dab Sans"'))
check(fontLoaded, 'Dab Sans is loaded')

async function axe(page, label) {
  const results = await new AxeBuilder({ page }).analyze()
  const blocking = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  )
  check(
    blocking.length === 0,
    `axe ${label}: ${blocking.map((violation) => violation.id).join(', ') || 'no serious/critical violations'}`,
  )
}

await axe(page, 'start screen')

await page.clock.install()
await page.getByRole('button', { name: 'Start round' }).click()
await page.getByTestId('target').waitFor()
check(await page.getByTestId('target').isVisible(), 'target appears after start')
check(
  await page.evaluate(() => document.activeElement?.dataset.testid === 'target'),
  'target takes keyboard focus',
)

await page.keyboard.press('Space')
await page.waitForFunction(
  () => document.querySelector('[data-testid="score"]')?.textContent === '1',
)
check(true, 'Space hits the dot without a pointer')
await page.screenshot({ path: `${OUT}/02-playing-first-dot.png` })

for (let hit = 2; hit <= 3; hit += 1) {
  await page.getByTestId('target').click()
  await page.waitForFunction(
    (expected) => document.querySelector('[data-testid="score"]')?.textContent === String(expected),
    hit,
  )
}
check((await page.getByTestId('score').innerText()) === '3', 'three hits score three')
await page.screenshot({ path: `${OUT}/03-playing-three-hits.png` })

await page.clock.runFor(20_100)
await page.getByTestId('summary').waitFor()
const summary = await page.getByTestId('summary').innerText()
check(/You hit 3 dots at 100% accuracy\./.test(summary), `result summary: ${summary}`)
await axe(page, 'result screen')
await page.screenshot({ path: `${OUT}/04-result.png` })

const stored = await page.evaluate(() => localStorage.getItem('pulse:best'))
check(stored === '3', `best score stored as ${stored}`)

const reloaded = await context.newPage()
await reloaded.goto(BASE, { waitUntil: 'load' })
check(
  (await reloaded.getByTestId('best-score').innerText()) === '3',
  'best score survives a reload',
)
await reloaded.close()

// --- Dark scheme ---------------------------------------------------------
const dark = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  colorScheme: 'dark',
})
const darkPage = await dark.newPage()
await darkPage.goto(BASE, { waitUntil: 'load' })
await darkPage.screenshot({ path: `${OUT}/05-start-dark.png` })
const darkBackground = await darkPage.evaluate(
  () => getComputedStyle(document.body).backgroundColor,
)
check(darkBackground === 'rgb(10, 10, 10)', `dark background: ${darkBackground}`)
await dark.close()

// --- Responsive widths ---------------------------------------------------
const widths = [320, 375, 390, 640, 768, 1024, 1280, 1536]
const narrow = await browser.newContext({ viewport: { width: 375, height: 812 } })
const narrowPage = await narrow.newPage()
await narrowPage.goto(BASE, { waitUntil: 'load' })
for (const width of widths) {
  await narrowPage.setViewportSize({ width, height: 812 })
  const overflow = await narrowPage.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  check(!overflow, `no horizontal overflow at ${width}`)
}
await narrowPage.setViewportSize({ width: 375, height: 812 })
await narrowPage.screenshot({ path: `${OUT}/06-start-375.png`, fullPage: true })
await narrow.close()

// --- Reduced motion ------------------------------------------------------
const reduced = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  reducedMotion: 'reduce',
})
const reducedPage = await reduced.newPage()
await reducedPage.goto(BASE, { waitUntil: 'load' })
await reducedPage.getByRole('button', { name: 'Start round' }).click()
const haloAnimation = await reducedPage.evaluate(() => {
  const dot = document.querySelector('[data-testid="target"]')
  return dot ? getComputedStyle(dot, '::before').animationName : 'missing'
})
check(haloAnimation === 'none', `reduced motion disables the halo (${haloAnimation})`)
await reduced.close()

check(consoleErrors.length === 0, `console clean (${consoleErrors.join(' | ') || 'none'})`)

await browser.close()

console.log(notes.join('\n'))
console.log(`\nScreenshots: ${OUT}`)
if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed`)
  process.exit(1)
}
console.log('\nAll checks passed')
