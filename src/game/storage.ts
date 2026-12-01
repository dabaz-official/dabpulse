export const BEST_SCORE_KEY = 'pulse:best'

function isValidScore(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

export function readBest(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY)
    if (raw === null) return 0
    const parsed = Number.parseInt(raw, 10)
    return isValidScore(parsed) ? parsed : 0
  } catch {
    return 0
  }
}

export function writeBest(score: number): number {
  const next = isValidScore(score) ? score : 0
  try {
    const best = Math.max(readBest(), next)
    window.localStorage.setItem(BEST_SCORE_KEY, String(best))
    return best
  } catch {
    return next
  }
}
