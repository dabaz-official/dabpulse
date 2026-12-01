import { useCallback, useEffect, useRef, useState } from 'react'
import { ActionButton } from './components/ActionButton'
import { PulseMark } from './components/PulseMark'
import { ROUND_MS, accuracy, formatSeconds, placeTarget, type Target } from './game/engine'
import { readBest, writeBest } from './game/storage'

type Phase = 'idle' | 'playing' | 'over'

function boardRect(board: HTMLDivElement | null) {
  const rect = board?.getBoundingClientRect()
  return { width: rect?.width ?? 0, height: rect?.height ?? 0 }
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const [remaining, setRemaining] = useState(ROUND_MS)
  const [target, setTarget] = useState<Target | null>(null)
  const [best, setBest] = useState(readBest)
  const [bestAtStart, setBestAtStart] = useState(0)

  const boardRef = useRef<HTMLDivElement>(null)
  const targetRef = useRef<HTMLButtonElement>(null)
  const deadlineRef = useRef(0)
  const hitsRef = useRef(0)

  useEffect(() => {
    if (phase !== 'playing') return
    const tick = () => {
      const left = Math.max(0, deadlineRef.current - Date.now())
      setRemaining(left)
      if (left === 0) {
        setPhase('over')
        setBest(writeBest(hitsRef.current))
      }
    }
    const id = window.setInterval(tick, 100)
    return () => window.clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase !== 'playing' || !target) return
    targetRef.current?.focus({ preventScroll: true })
  }, [phase, target])

  const start = useCallback(() => {
    const rect = boardRect(boardRef.current)
    deadlineRef.current = Date.now() + ROUND_MS
    setBestAtStart(readBest())
    hitsRef.current = 0
    setHits(0)
    setMisses(0)
    setRemaining(ROUND_MS)
    setTarget(placeTarget(rect, 0))
    setPhase('playing')
  }, [])

  const handleHit = useCallback(() => {
    if (phase !== 'playing') return
    const next = hits + 1
    hitsRef.current = next
    setHits(next)
    setTarget(placeTarget(boardRect(boardRef.current), next))
  }, [hits, phase])

  const handleBoardClick = () => {
    if (phase === 'playing') setMisses((value) => value + 1)
  }

  const percentLeft = Math.max(0, Math.min(100, (remaining / ROUND_MS) * 100))
  const finalAccuracy = Math.round(accuracy(hits, misses) * 100)

  return (
    <div className="min-h-dvh bg-background text-text-primary">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1200px] flex-col px-4 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between py-6">
          <span className="flex items-center gap-2 text-h3 font-semibold">
            <PulseMark className="size-6 text-primary-text" />
            Pulse
          </span>
          <span className="flex items-baseline gap-2 text-label text-text-secondary">
            Best
            <span
              className="font-mono text-body tabular-nums text-text-primary"
              data-testid="best-score"
            >
              {best}
            </span>
          </span>
        </header>

        <main className="flex flex-1 flex-col items-center justify-start pb-12 sm:justify-center">
          <section aria-labelledby="tagline" className="w-full max-w-[32rem]">
            <h1 id="tagline" className="text-balance text-h2">
              Tap the dot before the clock runs out
            </h1>
            <p className="mt-2 text-body-sm text-text-secondary">
              Twenty seconds. Every hit shrinks the dot. Misses cost accuracy, not score.
            </p>

            <div className="mt-6 rounded-lg border border-border bg-surface p-4 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-caption uppercase text-text-tertiary">Time</span>
                  <div className="font-mono text-h2 tabular-nums" data-testid="time">
                    {formatSeconds(remaining)}s
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-caption uppercase text-text-tertiary">Score</span>
                  <div
                    className="font-mono text-h2 tabular-nums"
                    data-testid="score"
                    role="status"
                    aria-live="polite"
                  >
                    {hits}
                  </div>
                </div>
              </div>

              <div
                className="mt-3 h-1 w-full overflow-hidden rounded-pill bg-surface-secondary"
                aria-hidden="true"
              >
                <div className="h-full bg-primary" style={{ width: `${percentLeft}%` }} />
              </div>

              <div
                ref={boardRef}
                data-testid="board"
                onClick={handleBoardClick}
                className="relative mt-4 aspect-square w-full overflow-hidden rounded-md border border-border bg-surface-secondary select-none"
              >
                {phase === 'playing' && target ? (
                  <button
                    ref={targetRef}
                    type="button"
                    data-testid="target"
                    aria-label="Hit the dot"
                    onClick={(event) => {
                      event.stopPropagation()
                      handleHit()
                    }}
                    className="pulse-target absolute rounded-full bg-primary text-on-primary"
                    style={{
                      left: target.x - target.radius,
                      top: target.y - target.radius,
                      width: target.radius * 2,
                      height: target.radius * 2,
                    }}
                  >
                    <span className="pulse-target-core" aria-hidden="true" />
                  </button>
                ) : null}

                {phase !== 'playing' ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-surface/95 p-6 text-center">
                    {phase === 'idle' ? (
                      <>
                        <p className="max-w-xs text-body text-text-secondary">
                          One round lasts twenty seconds. Hit the dot as often as you can.
                        </p>
                        <ActionButton onClick={start}>Start round</ActionButton>
                        <p className="text-caption text-text-tertiary">
                          Keyboard: the dot takes focus, so Space or Enter hits it.
                        </p>
                      </>
                    ) : (
                      <>
                        <h2 className="text-h3">Time&rsquo;s up</h2>
                        <p className="text-body text-text-secondary" data-testid="summary">
                          You hit {hits} {hits === 1 ? 'dot' : 'dots'} at {finalAccuracy}% accuracy.
                        </p>
                        <p className="text-label text-primary-text">
                          {hits > bestAtStart ? 'New best score' : `Best ${bestAtStart}`}
                        </p>
                        <ActionButton onClick={start}>Play again</ActionButton>
                      </>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        </main>

        <footer className="pb-6 text-caption text-text-tertiary">
          Best score is saved on this device.
        </footer>
      </div>
    </div>
  )
}
