import axios, { isAxiosError } from 'axios'
import { emitValidationIssues } from './validation-events.ts'

export interface Entity {
  id: number
}

/** Which rows of a resource to fetch. */
export interface PageQuery {
  /** Starts at 1. */
  page: number
  pageSize: number
  search: string
  /** Column to sort by; omit for the server's own order. */
  sort?: string
  order?: 'asc' | 'desc'
}

export interface Page<T> {
  items: T[]
  page: number
  pageSize: number
  /** Matching rows across every page. */
  total: number
  totalPages: number
}

export interface Resource<T extends Entity, TInput> {
  page: (query: PageQuery) => Promise<Page<T>>
  get: (id: number) => Promise<T>
  create: (input: TInput) => Promise<T>
  update: (id: number, input: TInput) => Promise<T>
  remove: (id: number) => Promise<void>
}

/** Shared axios instance; the Vite dev server proxies /api to the Express server. */
export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Announce the server's field-level validation errors so a mounted form can show them inline.
// The error still rejects, so callers decide separately what else to do with it.
api.interceptors.response.use(undefined, (error: unknown) => {
  if (isAxiosError<{ issues?: unknown }>(error) && error.response?.status === 400) {
    emitValidationIssues(error.response.data?.issues)
  }
  return Promise.reject(error)
})

/** Turns any thrown value into a message that is safe to show to the user. */
export function getErrorMessage(error: unknown): string {
  if (isAxiosError<{ message?: string; error?: string }>(error)) {
    return (
      error.response?.data?.message ??
      error.response?.data?.error ??
      (error.response ? `Request failed (${error.response.status})` : 'Cannot reach the API server')
    )
  }
  return error instanceof Error ? error.message : 'Something went wrong'
}

/**
 * REST client for one resource. Expects:
 *   GET    /pages/{path}?page&pageSize&search&sort&order -> Page<T>
 *   GET    /{path}/:id  -> T
 *   POST   /{path}      -> T
 *   PUT    /{path}/:id  -> T
 *   DELETE /{path}/:id  -> 204 / empty
 */
export function createResource<T extends Entity, TInput = Omit<T, keyof Entity>>(
  path: string,
): Resource<T, TInput> {
  return {
    page: async (query) => (await api.get<Page<T>>(`/pages${path}`, { params: query })).data,
    get: async (id) => (await api.get<T>(`${path}/${id}`)).data,
    create: async (input) => (await api.post<T>(path, input)).data,
    update: async (id, input) => (await api.put<T>(`${path}/${id}`, input)).data,
    remove: async (id) => {
      await api.delete(`${path}/${id}`)
    },
  }
}
