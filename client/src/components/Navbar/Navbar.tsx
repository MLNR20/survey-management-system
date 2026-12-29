import type { ReactNode } from 'react'

export interface NavbarUser {
  firstName: string
  lastName: string
  email: string
}

export interface NavbarProps {
  title: string
  /** The signed-in user, shown in the profile menu. */
  user: NavbarUser
}

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
    <path d={d} />
  </svg>
)

const BELL_ICON = icon('M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0')
const PROFILE_ICON = icon('M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z')

/** An icon button that opens a small panel; clicking outside it or pressing Escape closes it. */
function NavbarMenu({ id, label, icon, children }: { id: string; label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={label}
        title={label}
        className="grid h-9 w-9 place-items-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        {icon}
      </button>
      {/* Popovers sit above the page, so this is placed against the window, under the navbar. */}
      <div
        id={id}
        popover="auto"
        className="fixed inset-auto top-14 right-4 m-0 min-w-56 rounded-lg border border-slate-200 bg-white p-4 text-left text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
      >
        {children}
      </div>
    </>
  )
}

/** The bar across the top of the app: its name, notifications and the signed-in user. */
export function Navbar({ title, user }: NavbarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
      <span className="flex items-center gap-2 font-semibold">
        <img src="/favicon.svg" alt="" className="h-7 w-7" />
        {title}
      </span>
      <div className="flex items-center gap-1">
        <NavbarMenu id="navbar-notifications" label="Notifications" icon={BELL_ICON}>
          <p className="text-slate-500 dark:text-slate-400">No notifications yet.</p>
        </NavbarMenu>
        <NavbarMenu id="navbar-profile" label="Profile" icon={PROFILE_ICON}>
          <p className="font-medium">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-slate-500 dark:text-slate-400">{user.email}</p>
        </NavbarMenu>
      </div>
    </header>
  )
}

export default Navbar
