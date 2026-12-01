interface PulseMarkProps {
  className?: string
}

export function PulseMark({ className }: PulseMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M2 12h4l2.5-7 4 14 2.5-7H22" />
    </svg>
  )
}
