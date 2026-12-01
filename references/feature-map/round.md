# One round

A player starts a round, hits the dot for points, and sees the result when the
20-second clock runs out.

## Sub-features

- R1: Start a round from the start screen; the overlay disappears and the first dot appears.
- R2: A hit scores one point and moves the dot; the dot shrinks by 2 px per hit, down to 24 px.
- R3: A click on the board that misses the dot counts against accuracy, never against score.
- R4: At zero remaining time the round ends and the result screen shows hits and accuracy.
- R5: The best score is written to `localStorage['pulse:best']` and shown in the header across reloads.
- R6: With a keyboard, the dot takes focus on appearance and Space or Enter hits it.
- R7: The dark color scheme and every width from 320 to 1536 keep the layout with no horizontal overflow; reduced motion removes the dot's halo animation.

## How to get to it (user POV)

- Entry one: open `/` and press **Start round** in the board overlay.
- Entry two: after the clock runs out, press **Play again** on the result screen.

## Driving it with Playwright

Preconditions: dev server on `http://localhost:5173`, empty `localStorage`,
Chromium.

- Action: `pnpm verify` (or `BASE_URL=... node scripts/verify-path.mjs`)
  → Observable: every line prints `ok`, the script exits 0, and six screenshots
  exist under `.agent/evidence/<timestamp>/`.
- Action: click **Start round**
  → Observable: `[data-testid="target"]` is visible and
  `document.activeElement.dataset.testid === 'target'`.
- Action: `Space`, then click the dot twice
  → Observable: `[data-testid="score"]` reads `3`, `[data-testid="time"]` counts down.
- Action: advance the Playwright clock by 20100 ms
  → Observable: heading `Time’s up`, `[data-testid="summary"]` reads
  `You hit 3 dots at 100% accuracy.`
- Action: read `localStorage.getItem('pulse:best')`
  → Observable: `"3"`; reopening `/` shows Best 3.

## Gotchas

- The dot is re-rendered at a new position after each hit; keep the locator
  (`getByTestId`) rather than a cached element handle.
- `pnpm dev` without `--strictPort` silently picks another port and the verify
  script hits the wrong app.
- The Playwright clock must be installed before **Start round**; the deadline is
  computed from `Date.now()` at click time.
- jsdom component tests use `fireEvent`, not `userEvent`: `userEvent` with fake
  timers stalls under React 19.
