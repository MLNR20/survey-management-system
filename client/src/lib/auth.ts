import { isAxiosError } from 'axios'
import { api } from './resource'

export interface AuthUser {
  id: number
  firstName: string
  lastName: string
  email: string
}

export interface Session {
  user: AuthUser
  accessToken: string
  refreshToken: string
  /** When the access token expires, in `Date.now()` time. Missing in sessions saved earlier. */
  expiresAt?: number
}

/** What the server answers when it issues tokens. */
interface TokenPair {
  accessToken: string
  refreshToken: string
  /** Access token lifetime in seconds. */
  expiresIn: number
}

export interface RegisterInput {
  firstName: string
  lastName: string
  email: string
  password: string
}

const STORAGE_KEY = 'sms.session'
/** Refresh this long before the access token expires, so it is still valid on arrival. */
const REFRESH_MARGIN_MS = 30_000

// Counted from this clock, so a server clock that differs does not matter.
const toTokens = ({ accessToken, refreshToken, expiresIn }: TokenPair) => ({
  accessToken,
  refreshToken,
  expiresAt: Date.now() + expiresIn * 1000,
})

// Stands in for storage where the browser blocks it: without a token every request is refused.
let unsaved: Session | null = null

/** Reads the saved session; storage can be unavailable or hold stale/garbled data. */
export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Session>
    return parsed.user && parsed.accessToken && parsed.refreshToken ? (parsed as Session) : null
  } catch {
    return unsaved
  }
}

function saveSession(session: Session | null) {
  unsaved = session
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage blocked: the session just won't survive a reload.
  }
}

const sessionExpiredListeners = new Set<() => void>()

/** Calls `listener` when the server no longer accepts the session. Returns the unsubscribe. */
export function onSessionExpired(listener: () => void): () => void {
  sessionExpiredListeners.add(listener)
  return () => {
    sessionExpiredListeners.delete(listener)
  }
}

const isFresh = (session: Session) => (session.expiresAt ?? 0) - Date.now() > REFRESH_MARGIN_MS

/** Lets only one tab refresh at a time, where the browser supports it. */
const withRefreshLock = <T>(run: () => Promise<T>): Promise<T> =>
  navigator.locks ? (navigator.locks.request('sms.refresh', run) as Promise<T>) : run()

/**
 * Trades the refresh token for a new pair. A refresh token works once: the server treats a second
 * use as theft and ends every session, so this must never run twice for the same token.
 */
async function refreshSession(): Promise<Session | null> {
  // Read again: another tab may have refreshed, or signed out, while this one waited.
  const session = loadSession()
  if (!session || isFresh(session)) return session
  try {
    const { data } = await api.post<TokenPair>('/auth/refresh', { refreshToken: session.refreshToken })
    const next = { user: session.user, ...toTokens(data) }
    saveSession(next)
    return next
  } catch (error) {
    // Unreachable or busy: keep the session and try again on the next request.
    if (!isAxiosError(error) || error.response?.status !== 401) return session
    saveSession(null)
    sessionExpiredListeners.forEach((listener) => listener())
    throw new Error('Your session has expired. Please sign in again.', { cause: error })
  }
}

let refreshing: Promise<Session | null> | null = null

/** The saved session, refreshed first if its access token is about to expire. */
async function freshSession(): Promise<Session | null> {
  const session = loadSession()
  if (!session || isFresh(session)) return session
  // Requests made at the same time share one refresh.
  refreshing ??= withRefreshLock(refreshSession).finally(() => {
    refreshing = null
  })
  return refreshing
}

// Tells the server who is making each request, which it records in the audit log.
api.interceptors.request.use(async (config) => {
  // Answer links work for anyone, so a stale session must not get in their way.
  if (config.url?.startsWith('/public/')) return config
  // The sign-in calls carry their own credentials, and a refresh must not wait on itself.
  const session = config.url?.startsWith('/auth/') ? loadSession() : await freshSession()
  if (session) config.headers.set('Authorization', `Bearer ${session.accessToken}`)
  return config
})

// A refused request means the token is no good, whatever this browser thinks of its age.
api.interceptors.response.use(undefined, (error: unknown) => {
  if (isAxiosError(error) && error.response?.status === 401 && !error.config?.url?.startsWith('/auth/')) {
    const session = loadSession()
    // Signed out in another tab: there is nothing left to send.
    if (!session) sessionExpiredListeners.forEach((listener) => listener())
    // Refresh before the next request, which signs out if the session itself is over.
    else saveSession({ ...session, expiresAt: 0 })
  }
  return Promise.reject(error)
})

export async function login(email: string, password: string): Promise<Session> {
  const { data } = await api.post<TokenPair & { user: AuthUser }>('/auth/login', { email, password })
  const session = { user: data.user, ...toTokens(data) }
  saveSession(session)
  return session
}

export async function register(input: RegisterInput): Promise<Session> {
  const { data } = await api.post<TokenPair & { user: AuthUser }>('/auth/register', input)
  const session = { user: data.user, ...toTokens(data) }
  saveSession(session)
  return session
}

/** Revokes the refresh token on the server (best effort) and clears the local session. */
export async function logout(session: Session): Promise<void> {
  try {
    // A current access token lets the server record who signed out. Refreshing replaces the
    // refresh token, so the one to revoke is read afterwards.
    await freshSession()
    await api.post('/auth/logout', { refreshToken: (loadSession() ?? session).refreshToken })
  } catch {
    // Even if the server is unreachable, the user must end up signed out locally.
  } finally {
    saveSession(null)
  }
}

/** Prefers the first field-level validation message the API returns. */
export function authErrorMessage(error: unknown): string {
  if (isAxiosError<{ error?: string; issues?: { message?: string }[] }>(error)) {
    const data = error.response?.data
    return (
      data?.issues?.[0]?.message ??
      data?.error ??
      (error.response ? `Request failed (${error.response.status})` : 'Cannot reach the API server')
    )
  }
  return error instanceof Error ? error.message : 'Something went wrong'
}
