import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navbar } from './components/Navbar'
import { Sidebar, type SidebarItem } from './components/Sidebar'
import { CustomersPage } from './features/customers/CustomersPage.tsx'
import { LoginPage } from './features/auth/LoginPage.tsx'
import { DashboardPage } from './features/dashboard/DashboardPage.tsx'
import { loadSession, logout, onSessionExpired, type Session } from './lib/auth.ts'
import { QuestionsPage } from './features/questions/QuestionsPage.tsx'
import { RolesPage } from './features/roles/RolesPage.tsx'
import { SurveysPage } from './features/surveys/SurveysPage.tsx'

// Loaded when first opened, since it brings Chart.js with it.
const AnalyticsPage = lazy(() =>
  import('./features/analytics/AnalyticsPage.tsx').then((module) => ({ default: module.AnalyticsPage })),
)

type Page = 'dashboard' | 'analytics' | 'customers' | 'surveys' | 'questions' | 'roles'

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
    <path d={d} />
  </svg>
)

// Listed in sidebar order: entries of one section must sit next to each other.
const NAV: { id: Page; label: string; section?: string; icon: ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: icon('M3 12l9-9 9 9M5 10v10h14V10') },
  { id: 'analytics', label: 'Analytics', icon: icon('M3 3v18h18M8 17v-5M13 17V7M18 17v-8') },
  {
    id: 'surveys',
    label: 'Surveys',
    section: 'Survey builder',
    icon: icon('M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 3h6v4H9zM9 12l2 2 4-4M9 17h6'),
  },
  {
    id: 'questions',
    label: 'Questions',
    section: 'Survey builder',
    icon: icon('M12 22a10 10 0 100-20 10 10 0 000 20zM9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01'),
  },
  {
    id: 'customers',
    label: 'Customers',
    section: 'Management',
    icon: icon('M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 11a4 4 0 100-8 4 4 0 000 8z'),
  },
  { id: 'roles', label: 'Roles', section: 'Management', icon: icon('M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z') },
]

const isPage = (value: string): value is Page => NAV.some((n) => n.id === value)

const LOGOUT_ICON = icon('M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9')

function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [session, setSession] = useState<Session | null>(loadSession)
  const [signingOut, setSigningOut] = useState(false)

  // Back to the sign-in page once the session can no longer be refreshed.
  useEffect(
    () =>
      onSessionExpired(() => {
        setPage('dashboard')
        setSession(null)
      }),
    [],
  )

  async function handleLogout() {
    if (!session) return
    setSigningOut(true)
    await logout(session)
    setSigningOut(false)
    setPage('dashboard')
    setSession(null)
  }

  const items = useMemo<SidebarItem[]>(
    () => NAV.map((n) => ({ ...n, active: page === n.id, onClick: () => setPage(n.id) })),
    [page],
  )

  if (!session) return <LoginPage onSignedIn={setSession} />

  return (
    <div className="flex h-screen flex-col">
      <Navbar title="Survey Me" user={session.user} />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          items={items}
          footer={(collapsed) => (
            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              title={collapsed ? 'Log out' : undefined}
              className={
                'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 ' +
                'transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50 ' +
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 ' +
                (collapsed ? 'justify-center' : '')
              }
            >
              <span className="grid h-5 w-5 shrink-0 place-items-center">{LOGOUT_ICON}</span>
              <span className={collapsed ? 'sr-only' : 'truncate'}>{signingOut ? 'Logging out…' : 'Log out'}</span>
            </button>
          )}
        />
        <main className="flex-1 overflow-y-auto p-6">
          {page === 'dashboard' && <DashboardPage onNavigate={(p) => isPage(p) && setPage(p)} />}
          {page === 'analytics' && (
            <Suspense fallback={<p className="text-sm text-slate-500">Loading…</p>}>
              <AnalyticsPage />
            </Suspense>
          )}
          {page === 'customers' && <CustomersPage />}
          {page === 'surveys' && <SurveysPage />}
          {page === 'questions' && <QuestionsPage />}
          {page === 'roles' && <RolesPage />}
        </main>
      </div>
    </div>
  )
}

export default App
