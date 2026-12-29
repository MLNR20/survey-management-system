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
}

export interface RegisterInput {
  firstName: string
  lastName: string
  email: string
  password: string
}

const STORAGE_KEY = 'sms.session'

/** Reads the saved session; storage can be unavailable or hold stale/garbled data. */
export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Session>
    return parsed.user && parsed.accessToken && parsed.refreshToken ? (parsed as Session) : null
  } catch {
    return null
  }
}

// Tells the server who is making each request, which it records in the audit log.
api.interceptors.request.use((config) => {
  const token = loadSession()?.accessToken
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

function saveSession(session: Session | null) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage blocked: the session just won't survive a reload.
  }
}

export async function login(email: string, password: string): Promise<Session> {
  const { data } = await api.post<Session>('/auth/login', { email, password })
  const session = { user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken }
  saveSession(session)
  return session
}

export async function register(input: RegisterInput): Promise<Session> {
  const { data } = await api.post<Session>('/auth/register', input)
  const session = { user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken }
  saveSession(session)
  return session
}

/** Revokes the refresh token on the server (best effort) and clears the local session. */
export async function logout(session: Session): Promise<void> {
  try {
    await api.post('/auth/logout', { refreshToken: session.refreshToken })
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
