import type { ReactNode } from 'react'

export interface DetailItem {
  label: string
  value: ReactNode
}

export interface DetailListProps {
  items: DetailItem[]
  className?: string
}

/** Read-only label/value pairs in a two column grid. A missing value shows as a dash. */
export function DetailList({ items, className = '' }: DetailListProps) {
  return (
    <dl className={`grid gap-x-8 gap-y-5 sm:grid-cols-2 ${className}`}>
      {items.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-slate-500 dark:text-slate-400">{label}</dt>
          <dd className="mt-1 break-words font-medium">{value === null || value === undefined || value === '' ? '—' : value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default DetailList
