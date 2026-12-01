export interface Rect {
  width: number
  height: number
}

export interface Target {
  /** Center x, in board pixels. */
  x: number
  /** Center y, in board pixels. */
  y: number
  /** Radius, in board pixels. */
  radius: number
}

export const ROUND_MS = 20_000
export const TARGET_START_RADIUS = 56
export const TARGET_MIN_RADIUS = 24
export const TARGET_SHRINK_PER_HIT = 2
export const BOARD_PADDING = 8

export function targetRadius(hits: number): number {
  const shrink = Math.max(0, hits) * TARGET_SHRINK_PER_HIT
  return Math.max(TARGET_MIN_RADIUS, TARGET_START_RADIUS - shrink)
}

export function placeTarget(rect: Rect, hits: number, random: () => number = Math.random): Target {
  const radius = targetRadius(hits)
  const edge = radius + BOARD_PADDING
  const spanX = rect.width - edge * 2
  const spanY = rect.height - edge * 2
  const x = spanX > 0 ? edge + random() * spanX : rect.width / 2
  const y = spanY > 0 ? edge + random() * spanY : rect.height / 2
  return { x, y, radius }
}

export function accuracy(hits: number, misses: number): number {
  const attempts = hits + misses
  if (attempts <= 0) return 1
  return hits / attempts
}

export function formatSeconds(ms: number): string {
  return (Math.max(0, ms) / 1000).toFixed(1)
}
