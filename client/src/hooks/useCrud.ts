import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage, type Entity, type Page, type PageQuery, type Resource } from '../lib/resource.ts'

const FIRST_PAGE: PageQuery = { page: 1, pageSize: 10, search: '' }

/**
 * One page of a resource, searched and sorted by the server, plus the mutations. Every mutation
 * refetches the page, since it can change which rows belong on it.
 */
export function useCrud<T extends Entity, TInput>(resource: Resource<T, TInput>) {
  const [query, setQuery] = useState<PageQuery>(FIRST_PAGE)
  const [data, setData] = useState<Page<T>>({ ...FIRST_PAGE, items: [], total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Bumping this re-runs the load effect without changing the query.
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    resource
      .page(query)
      .then((result) => {
        if (cancelled) return
        // The page emptied, e.g. its last row was deleted: go back to the last one that exists.
        if (result.items.length === 0 && result.page > 1) {
          setQuery((q) => ({ ...q, page: Math.max(result.totalPages, 1) }))
          return
        }
        setData(result)
        setError(null)
        setLoading(false)
      })
      .catch((e: unknown) => {
        if (cancelled) return
        setError(getErrorMessage(e))
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [resource, query, reloadKey])

  /** Changes the search, sort or page size from the first page, unless a page is given. */
  const changeQuery = useCallback((changes: Partial<PageQuery>) => {
    setQuery((q) => ({ ...q, page: 1, ...changes }))
  }, [])

  const refresh = useCallback(() => setReloadKey((k) => k + 1), [])

  const reload = useCallback(() => {
    setLoading(true)
    refresh()
  }, [refresh])

  // Mutations throw so the caller (the form) can show the error inline.
  const create = useCallback(
    async (input: TInput) => {
      await resource.create(input)
      refresh()
    },
    [resource, refresh],
  )

  const update = useCallback(
    async (id: number, input: TInput) => {
      await resource.update(id, input)
      refresh()
    },
    [resource, refresh],
  )

  const remove = useCallback(
    async (id: number) => {
      await resource.remove(id)
      refresh()
    },
    [resource, refresh],
  )

  /** Runs a delete that keeps the row on the server, then drops it from the list. */
  const softRemove = useCallback(
    async (id: number, run: (id: number) => Promise<void>) => {
      await run(id)
      refresh()
    },
    [refresh],
  )

  return {
    items: data.items,
    total: data.total,
    totalPages: data.totalPages,
    query,
    changeQuery,
    loading,
    error,
    reload,
    create,
    update,
    remove,
    softRemove,
  }
}
