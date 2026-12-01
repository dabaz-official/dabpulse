import type { ReactNode } from 'react'

interface ActionButtonProps {
  children: ReactNode
  onClick: () => void
}

export function ActionButton({ children, onClick }: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-6 text-label text-on-primary transition-colors duration-100 hover:bg-primary-hover active:bg-primary-pressed"
    >
      {children}
    </button>
  )
}
