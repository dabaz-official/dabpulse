---
name: Verify Pulse
description: Start the Pulse reflex game and drive one full round — start, hit the dot, finish, persist the best score — leaving screenshots and a check log. Use when changing Pulse UI, game logic, theme tokens, or surface metadata.
---

# Verify Pulse

Pulse is a single-page Vite + React game served at `/`. One round lasts 20
seconds, every hit scores a point and shrinks the dot, and the best score lives
in `localStorage` under `pulse:best`.

## Launch

```sh
pnpm install
pnpm exec vite --host 127.0.0.1 --port 5173 --strictPort > /tmp/pulse-dev.log 2>&1 &
echo $! > /tmp/pulse-dev.pid
```

Ready when both are true:

```sh
curl -sf http://127.0.0.1:5173 | grep -q '<title>Pulse'
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5173   # 200
```

There is no database, seed data, migration, or login. A fresh Playwright
browser context starts with no best score.

## Doctor

Run these before blaming the app:

```sh
lsof -nP -iTCP:5173 -sTCP:LISTEN        # the listener must be this dev server
node -v                                  # v24.x, see .nvmrc
curl -s http://127.0.0.1:5173 | grep -o '<title>[^<]*'
```

If the title is not `Pulse — Tap the dot before the clock runs out`, or the port
belongs to another process, stop and restart on port 5173 with `--strictPort`.

## Drive

```sh
BASE_URL=http://127.0.0.1:5173 pnpm verify
```

The same script drives production: `BASE_URL=https://dabpulse.vercel.app pnpm verify`.
The browser inherits `HTTPS_PROXY`/`NO_PROXY` from the shell, because Chromium's
system proxy may resolve public hosts differently from `curl`.

The script is `scripts/verify-path.mjs` (Chromium via Playwright). It:

1. loads `/`, checks the `h1` is the tagline and Dab Sans is loaded;
2. runs axe on the start screen and requires no serious or critical violations;
3. installs the Playwright clock, clicks **Start round**, and checks the dot
   takes keyboard focus;
4. presses Space for hit 1, then clicks the dot twice more, expecting score 3;
5. advances the clock 20.1 s and expects the result summary and axe-clean screen;
6. asserts `localStorage['pulse:best'] === '3'` and that a reload keeps Best 3;
7. screenshots the dark scheme and a 375 px viewport, checks horizontal overflow
   at 320/375/390/640/768/1024/1280/1536, confirms reduced motion disables the
   dot's halo animation, and requires a clean console.

Stable handles, in preference order:

| Handle         | Query                                                           |
| -------------- | --------------------------------------------------------------- |
| Start / replay | `getByRole('button', { name: 'Start round' })`, `'Play again'`  |
| Dot            | `getByTestId('target')` — moves after every hit, so re-query it |
| Board (miss)   | `getByTestId('board')`                                          |
| Score / time   | `getByTestId('score')`, `getByTestId('time')`                   |
| Result copy    | `getByTestId('summary')`, heading `/time’s up/i`                |
| Best           | `getByTestId('best-score')`                                     |

The dot is focused automatically when a round starts, so `Space` and `Enter`
hit it without a pointer. Use the Playwright clock (`page.clock.install()` then
`runFor(20100)`) instead of waiting 20 real seconds.

## Evidence

Every run writes to `.agent/evidence/<ISO timestamp>/`:

```
01-start-light.png        start screen, light scheme
02-playing-first-dot.png  first dot after one keyboard hit
03-playing-three-hits.png score 3 mid-round
04-result.png             time-up screen with the summary
05-start-dark.png         dark scheme
06-start-375.png          375 px full-page screenshot
```

Attach the script's stdout: each line is `ok` or `FAIL` with the check name.
The run exits non-zero on any failure and prints the screenshot folder.

## Cleanup

```sh
kill "$(cat /tmp/pulse-dev.pid)"
```

Kill only the PID you started; never `pkill -f vite`. Keep `.agent/evidence/`
for the report. Two instances can run side by side on different ports
(`--port 5174`), and each browser context keeps its own best score.
