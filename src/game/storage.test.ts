import { beforeEach, describe, expect, it } from 'vitest'
import { BEST_SCORE_KEY, readBest, writeBest } from './storage'

describe('best score storage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('starts at zero when nothing is stored', () => {
    expect(readBest()).toBe(0)
  })

  it('keeps the highest score written', () => {
    expect(writeBest(4)).toBe(4)
    expect(writeBest(2)).toBe(4)
    expect(readBest()).toBe(4)
  })

  it('ignores a corrupted value', () => {
    window.localStorage.setItem(BEST_SCORE_KEY, 'not-a-number')
    expect(readBest()).toBe(0)
  })
})
