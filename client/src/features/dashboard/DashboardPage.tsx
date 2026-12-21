import { useEffect, useState, type ReactNode } from 'react'
import { IconCard } from '../../components/IconCard'
import { PageLayout } from '../../components/PageLayout'
import { api, getErrorMessage } from '../../lib/resource.ts'

type Health = { status: string; database: string }

type MetricState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; value: string }

interface CardConfig {
  id: string
  label: string
  path: string
  /** Turns the response body of `path` into the figure shown on the card. */
  read: (data: never) => string
  icon: ReactNode
  /** Page to open on click. Omit when the entity has no page yet. */
  target?: string
}

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
    {children}
  </svg>
)

const readCount = ({ count }: { count: number }) => String(count)

const readAverage = ({ average }: { average: number }) =>
  average.toLocaleString(undefined, { maximumFractionDigits: 2 })

const CARDS: CardConfig[] = [
  {
    id: 'customers',
    label: 'Customers',
    path: '/counts/customers',
    read: readCount,
    target: 'customers',
    icon: svg(
      <>
        <path d="M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M21 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </>,
    ),
  },
  {
    id: 'questions',
    label: 'Questions',
    path: '/counts/questions',
    read: readCount,
    target: 'questions',
    icon: svg(
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01" />
      </>,
    ),
  },
  {
    id: 'surveys',
    label: 'Surveys',
    path: '/counts/surveys',
    read: readCount,
    target: 'surveys',
    icon: svg(
      <>
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <path d="M9 12l2 2 4-4M9 17h6" />
      </>,
    ),
  },
  {
    id: 'average-responses',
    label: 'Avg. responses per survey',
    path: '/surveys/average-responses',
    read: readAverage,
    target: 'surveys',
    icon: svg(<path d="M3 3v18h18M8 17v-5M13 17V7M18 17v-8" />),
  },
]

function useMetric({ path, read }: CardConfig): MetricState {
  const [state, setState] = useState<MetricState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    api
      .get<never>(path)
      .then((res) => {
        if (!cancelled) setState({ status: 'ready', value: read(res.data) })
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ status: 'error', message: getErrorMessage(e) })
      })
    return () => {
      cancelled = true
    }
  }, [path, read])

  return state
}

function StatCard({ card, onNavigate }: { card: CardConfig; onNavigate: (page: string) => void }) {
  const metric = useMetric(card)
  const { target } = card

  return (
    <IconCard
      icon={card.icon}
      label={card.label}
      value={metric.status === 'ready' ? metric.value : metric.status === 'loading' ? '…' : '–'}
      error={metric.status === 'error' ? metric.message : undefined}
      onClick={target ? () => onNavigate(target) : undefined}
    />
  )
}

function useApiStatus(): string {
  const [status, setStatus] = useState('checking…')

  useEffect(() => {
    let cancelled = false
    api
      .get<Health>('/health')
      .then((res) => {
        if (!cancelled) setStatus(`${res.data.status} (database ${res.data.database})`)
      })
      .catch((e: unknown) => {
        if (!cancelled) setStatus(getErrorMessage(e))
      })
    return () => {
      cancelled = true
    }
  }, [])

  return status
}

export function DashboardPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const apiStatus = useApiStatus()
  return (
    <PageLayout title="Dashboard" subheader="An overview of your customers, questions and surveys.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {CARDS.map((card) => (
          <StatCard key={card.id} card={card} onNavigate={onNavigate} />
        ))}
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">API: {apiStatus}</p>
    </PageLayout>
  )
}
