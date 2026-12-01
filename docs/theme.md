# Pulse site theme

**Scope:** every surface of Pulse, both color schemes.
**Accent hue:** violet, from the DabDesign ramp. Neutral roles use the core
mapping unchanged.

## Aliases

| Alias                   | Light        | Dark         |
| ----------------------- | ------------ | ------------ |
| `color-primary`         | `violet-700` | `violet-500` |
| `color-primary-hover`   | `violet-800` | `violet-400` |
| `color-primary-pressed` | `violet-900` | `violet-300` |
| `color-primary-subtle`  | `violet-100` | `violet-900` |
| `color-on-primary`      | `white`      | `black`      |
| `color-primary-text`    | `violet-700` | `violet-400` |

The board uses `color-surface-secondary`; the dot uses `color-primary` with
`color-on-primary` for its center. No surface tint is applied.

## Measured contrast

Measured with the WCAG 2.2 relative-luminance formula on the values in
`src/index.css`, not estimated.

| Pair                                                   |   Light |    Dark | Minimum |
| ------------------------------------------------------ | ------: | ------: | ------: |
| `color-on-primary` on `color-primary`                  |  7.10:1 |  4.96:1 |   4.5:1 |
| `color-primary-text` on `color-background`             |  6.81:1 |  7.27:1 |   4.5:1 |
| `color-primary-text` on `color-surface`                |  7.10:1 |  6.59:1 |   4.5:1 |
| `color-text-primary` on `color-surface`                | 17.93:1 | 17.18:1 |   4.5:1 |
| `color-text-secondary` on `color-surface`              | 10.37:1 | 12.09:1 |   4.5:1 |
| `color-text-tertiary` on `color-background`            |  7.49:1 |  7.85:1 |   4.5:1 |
| `color-primary` on `color-surface-secondary` (the dot) |  6.52:1 |  3.57:1 |     3:1 |

`color-border` on `color-surface` is 1.26:1 light and 1.18:1 dark. It is a
decorative divider only; it never marks an interactive boundary.

## Open questions

- The dot's halo ring uses `color-primary-subtle` and is decorative; it is not
  counted as a non-text contrast pair.
- No glass surfaces are used (DabDesign 1.2.0 §6.1); if one is added, it needs
  its own measured pair and an opaque fallback.
