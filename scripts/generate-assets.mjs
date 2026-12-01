import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const ROOT = new URL('..', import.meta.url).pathname
const ICON_SVG = await readFile(`${ROOT}public/icon.svg`, 'utf8')
const SANS = await readFile(`${ROOT}public/fonts/DabSans-Regular.woff2`)
const SANS_BOLD = await readFile(`${ROOT}public/fonts/DabSans-SemiBold.woff2`)

const sizes = [
  { file: 'public/apple-icon.png', size: 180 },
  { file: 'public/icons/icon-192.png', size: 192 },
  { file: 'public/icons/icon-512.png', size: 512 },
  { file: 'public/icons/icon-maskable-512.png', size: 512 },
]

const browser = await chromium.launch()

async function shoot(html, width, height, omitBackground) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  await page.setContent(html)
  await page.evaluate(() => document.fonts.ready)
  const buffer = await page.screenshot({ omitBackground, type: 'png' })
  await page.close()
  return buffer
}

const iconPage = (size) => `<!doctype html>
<html><head><style>
  html, body { margin: 0; background: transparent; }
  svg { display: block; width: ${size}px; height: ${size}px; }
</style></head><body>${ICON_SVG}</body></html>`

await mkdir(`${ROOT}public/icons`, { recursive: true })
for (const { file, size } of sizes) {
  await writeFile(`${ROOT}${file}`, await shoot(iconPage(size), size, size, true))
}

function buildIco(entries) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(entries.length, 4)

  const directory = Buffer.alloc(16 * entries.length)
  let offset = 6 + directory.length
  entries.forEach((entry, index) => {
    const at = index * 16
    directory.writeUInt8(entry.size >= 256 ? 0 : entry.size, at)
    directory.writeUInt8(entry.size >= 256 ? 0 : entry.size, at + 1)
    directory.writeUInt8(0, at + 2)
    directory.writeUInt8(0, at + 3)
    directory.writeUInt16LE(1, at + 4)
    directory.writeUInt16LE(32, at + 6)
    directory.writeUInt32LE(entry.png.length, at + 8)
    directory.writeUInt32LE(offset, at + 12)
    offset += entry.png.length
  })

  return Buffer.concat([header, directory, ...entries.map((entry) => entry.png)])
}

const icoEntries = []
for (const size of [16, 32, 48]) {
  icoEntries.push({ size, png: await shoot(iconPage(size), size, size, true) })
}
await writeFile(`${ROOT}public/favicon.ico`, buildIco(icoEntries))

const fontFace = (family, weight, buffer) =>
  `@font-face { font-family: '${family}'; font-weight: ${weight}; src: url(data:font/woff2;base64,${buffer.toString('base64')}) format('woff2'); font-display: block; }`

const ogHtml = `<!doctype html>
<html><head><style>
  ${fontFace('Dab Sans', 400, SANS)}
  ${fontFace('Dab Sans', 600, SANS_BOLD)}
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1200px; height: 630px; }
  body {
    background: #FAFAFA;
    color: #171717;
    font-family: 'Dab Sans', sans-serif;
    padding: 80px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .top { display: flex; align-items: center; gap: 20px; }
  .mark { width: 64px; height: 64px; }
  .name { font-size: 40px; font-weight: 600; letter-spacing: 0; }
  .main { display: flex; align-items: center; justify-content: space-between; gap: 64px; }
  h1 { margin: 0; font-size: 104px; line-height: 1.05; font-weight: 600; letter-spacing: -0.02em; }
  p { margin: 20px 0 0; font-size: 36px; line-height: 1.4; color: #404040; max-width: 700px; }
  .dot { position: relative; width: 240px; height: 240px; flex: none; }
  .dot::before, .dot::after {
    content: ''; position: absolute; border-radius: 50%;
  }
  .dot::before { inset: 0; background: #EDE9FE; }
  .dot::after { inset: 48px; background: #6D28D9; }
  .foot { font-size: 24px; color: #525252; }
</style></head>
<body>
  <div class="top">
    <img class="mark" src="data:image/svg+xml;base64,${Buffer.from(ICON_SVG).toString('base64')}" alt="" />
    <span class="name">Pulse</span>
  </div>
  <div class="main">
    <div>
      <h1>Pulse</h1>
      <p>Tap the dot before the clock runs out. Twenty seconds, and it shrinks with every hit.</p>
    </div>
    <div class="dot"></div>
  </div>
  <div class="foot">A reflex game in one screen.</div>
</body></html>`

await writeFile(`${ROOT}public/og.png`, await shoot(ogHtml, 1200, 630, false))
await browser.close()

console.log('Generated icons, favicon.ico, and og.png')
