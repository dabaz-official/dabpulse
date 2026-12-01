# Pulse

A twenty-second reflex game. Tap the dot, it shrinks, the clock runs out.

Play it at <https://dabpulse.vercel.app/>.

## Stack

- Vite 9 + React 19 + TypeScript 6
- Tailwind CSS v4, tokens from DabDesign, fonts from DabFonts
- Vitest + Testing Library for logic and component tests
- Playwright for the end-to-end verification path

## Commands

```sh
pnpm install
pnpm dev          # http://localhost:5173
pnpm check        # format, lint, typecheck, test, build
pnpm verify       # drive the real round in Chromium; writes .agent/evidence/
pnpm assets       # regenerate icons, favicon.ico and og.png
```

`pnpm verify` needs a running dev server. Use `BASE_URL` to point it at another
origin, for example `BASE_URL=https://dabpulse.vercel.app pnpm verify`.

## How the game works

- A round lasts 20 seconds.
- Every hit scores one point and shrinks the dot by 2px, down to 24px.
- A click on the board that misses the dot counts against accuracy, not score.
- The best score is stored in `localStorage` under `pulse:best`.

The round logic lives in `src/game/engine.ts` and is pure; `src/App.tsx` owns the
timer and the round state.

## Structure

```
src/game/          pure round logic and best-score storage
src/components/    small presentational pieces
src/index.css      theme tokens and base styles
scripts/           asset generation and the verification path
docs/theme.md      accent mapping and measured contrast pairs
```

## Design sources

[`AGENTS.md`](AGENTS.md) pins dabkit, DabDesign, and DabFonts. Read it before
changing UI, copy, or tokens.
