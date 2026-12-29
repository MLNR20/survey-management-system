import type { ReactNode } from 'react'

/** A 24x24 outline icon in the current text colour, sized for an IconCard. */
export function CardIcon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
      {children}
    </svg>
  )
}

export function QuestionIcon() {
  return (
    <CardIcon>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01" />
    </CardIcon>
  )
}

export function AnswerIcon() {
  return (
    <CardIcon>
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      <path d="M8 10l3 3 5-6" />
    </CardIcon>
  )
}
