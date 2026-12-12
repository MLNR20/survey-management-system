import { useEffect, useState, type ReactNode } from 'react'
import { IconCard } from '../../components/IconCard'
import { PageLayout } from '../../components/PageLayout'
import { api, getErrorMessage } from '../../lib/resource.ts'

type Health = { status: string; database: string }

type CountState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; count: number }

interface CardConfig {
  id: string
  label: string
  path: string
  icon: ReactNode
  /** Page to open on click. Omit when the entity has no page yet. */
  target?: string
}

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
    {children}
  </svg>
)

const CARDS: CardConfig[] = [
  {
    id: 'customers',
    label: 'Customers',
    path: '/counts/customers',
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
    target: 'surveys',
    icon: svg(
      <>
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <path d="M9 12l2 2 4-4M9 17h6" />
      </>,
    ),
  },
]

function useCount(path: string): CountState {
  const [state, setState] = useState<CountState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    api
      .get<{ count: number }>(path)
      .then((res) => {
        if (!cancelled) setState({ status: 'ready', count: res.data.count })
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ status: 'error', message: getErrorMessage(e) })
      })
    return () => {
      cancelled = true
    }
  }, [path])

  return state
}

function StatCard({ card, onNavigate }: { card: CardConfig; onNavigate: (page: string) => void }) {
  const count = useCount(card.path)
  const { target } = card

  return (
    <IconCard
      icon={card.icon}
      label={card.label}
      value={count.status === 'ready' ? count.count : count.status === 'loading' ? '…' : '–'}
      error={count.status === 'error' ? count.message : undefined}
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
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CARDS.map((card) => (
          <StatCard key={card.id} card={card} onNavigate={onNavigate} />
        ))}
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">API: {apiStatus}</p>
    </PageLayout>
  )
}
