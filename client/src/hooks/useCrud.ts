import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage, type Entity, type Resource } from '../lib/resource.ts'

export function useCrud<T extends Entity, TInput>(resource: Resource<T, TInput>) {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Bumping this re-runs the load effect (used by `reload`).
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    resource
      .list()
      .then((data) => {
        if (!cancelled) {
          setItems(data)
          setError(null)
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(getErrorMessage(e))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [resource, reloadKey])

  const reload = useCallback(() => {
    setLoading(true)
    setReloadKey((k) => k + 1)
  }, [])

  // Mutations throw so the caller (the form) can show the error inline.
  const create = useCallback(
    async (input: TInput) => {
      const created = await resource.create(input)
      setItems((prev) => [...prev, created])
      return created
    },
    [resource],
  )

  const update = useCallback(
    async (id: number, input: TInput) => {
      const updated = await resource.update(id, input)
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)))
      return updated
    },
    [resource],
  )

  const remove = useCallback(
    async (id: number) => {
      await resource.remove(id)
      setItems((prev) => prev.filter((i) => i.id !== id))
    },
    [resource],
  )

  /** Runs a delete that keeps the row on the server, then drops it from the list. */
  const softRemove = useCallback(async (id: number, run: (id: number) => Promise<void>) => {
    await run(id)
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  return { items, loading, error, reload, create, update, remove, softRemove }
}
