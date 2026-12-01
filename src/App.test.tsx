import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { BEST_SCORE_KEY } from './game/storage'

function endRound() {
  act(() => {
    vi.advanceTimersByTime(20_100)
  })
}

describe('Pulse round', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('scores a hit, ends after twenty seconds, and saves the best score', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Start round' }))
    const target = screen.getByTestId('target')
    expect(target).toBeInTheDocument()
    expect(document.activeElement).toBe(target)

    fireEvent.click(target)
    expect(screen.getByTestId('score')).toHaveTextContent('1')

    endRound()

    expect(screen.getByRole('heading', { name: /time’s up/i })).toBeInTheDocument()
    expect(screen.getByTestId('score')).toHaveTextContent('1')
    expect(screen.getByTestId('best-score')).toHaveTextContent('1')
    expect(window.localStorage.getItem(BEST_SCORE_KEY)).toBe('1')
  })

  it('counts a board click as a miss without lowering the score', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Start round' }))
    fireEvent.click(screen.getByTestId('board'))
    fireEvent.click(screen.getByTestId('target'))

    expect(screen.getByTestId('score')).toHaveTextContent('1')

    endRound()

    expect(screen.getByTestId('summary')).toHaveTextContent('You hit 1 dot at 50% accuracy.')
  })

  it('offers another round after the clock runs out', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Start round' }))
    fireEvent.click(screen.getByTestId('target'))
    endRound()

    fireEvent.click(screen.getByRole('button', { name: 'Play again' }))

    expect(screen.getByTestId('score')).toHaveTextContent('0')
    expect(screen.getByTestId('target')).toBeInTheDocument()
  })
})
