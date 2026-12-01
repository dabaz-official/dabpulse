import { describe, expect, it } from 'vitest'
import {
  ROUND_MS,
  TARGET_MIN_RADIUS,
  TARGET_START_RADIUS,
  accuracy,
  formatSeconds,
  placeTarget,
  targetRadius,
} from './engine'

describe('targetRadius', () => {
  it('starts at the full radius and shrinks by two pixels per hit', () => {
    expect(targetRadius(0)).toBe(TARGET_START_RADIUS)
    expect(targetRadius(5)).toBe(TARGET_START_RADIUS - 10)
  })

  it('never shrinks below the floor', () => {
    expect(targetRadius(1_000)).toBe(TARGET_MIN_RADIUS)
  })

  it('ignores a negative hit count', () => {
    expect(targetRadius(-3)).toBe(TARGET_START_RADIUS)
  })
})

describe('placeTarget', () => {
  const board = { width: 400, height: 400 }

  it('keeps the whole circle inside the board at both random extremes', () => {
    for (const value of [0, 1]) {
      const target = placeTarget(board, 0, () => value)
      expect(target.x - target.radius).toBeGreaterThanOrEqual(0)
      expect(target.y - target.radius).toBeGreaterThanOrEqual(0)
      expect(target.x + target.radius).toBeLessThanOrEqual(board.width)
      expect(target.y + target.radius).toBeLessThanOrEqual(board.height)
    }
  })

  it('is deterministic for a given random source', () => {
    expect(placeTarget(board, 3, () => 0.5)).toEqual(placeTarget(board, 3, () => 0.5))
  })

  it('centers the target on a board smaller than the target', () => {
    const tiny = { width: 20, height: 20 }
    expect(placeTarget(tiny, 0, () => 0.25)).toMatchObject({ x: 10, y: 10 })
  })
})

describe('accuracy', () => {
  it('is one before any attempt', () => {
    expect(accuracy(0, 0)).toBe(1)
  })

  it('counts hits against every attempt', () => {
    expect(accuracy(3, 1)).toBe(0.75)
  })
})

describe('formatSeconds', () => {
  it('renders one decimal place and never goes negative', () => {
    expect(formatSeconds(ROUND_MS)).toBe('20.0')
    expect(formatSeconds(1_234)).toBe('1.2')
    expect(formatSeconds(-500)).toBe('0.0')
  })
})
