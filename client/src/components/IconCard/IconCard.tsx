import type { ReactNode } from 'react'

export interface IconCardProps {
  /** Any node, e.g. an inline SVG. Shown in the tinted square. */
  icon: ReactNode
  label: string
  /** The headline figure or text, e.g. a count. */
  value: ReactNode
  /** Optional error message shown under the value. */
  error?: string
  /** Makes the whole card a button. Without it the card is static. */
  onClick?: () => void
  className?: string
}

const base =
  'flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left dark:border-slate-800 dark:bg-slate-900'

const interactive =
  'transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 focus-visible:outline-2 ' +
  'focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ' +
  'dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/5'

export function IconCard({ icon, label, value, error, onClick, className = '' }: IconCardProps) {
  const content = (
    <>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm text-slate-500 dark:text-slate-400">{label}</span>
        <span className="block text-3xl font-semibold tabular-nums">{value}</span>
        {error && (
          <span role="alert" className="block truncate text-xs text-red-600 dark:text-red-400">
            {error}
          </span>
        )}
      </span>
    </>
  )

  return onClick ? (
    <button type="button" onClick={onClick} className={`${base} ${interactive} ${className}`}>
      {content}
    </button>
  ) : (
    <div className={`${base} ${className}`}>{content}</div>
  )
}

export default IconCard
