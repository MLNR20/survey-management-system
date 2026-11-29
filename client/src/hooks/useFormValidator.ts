import { useCallback, useState } from 'react'
import type { ZodType } from 'zod'
import { validate, type FieldErrors } from '../lib/validation.ts'

/**
 * Field-level validation state for any form, backed by a zod schema.
 *
 *   const { errors, validate, clearError } = useFormValidator()
 *   const data = validate(schema, values)   // typed data, or null (errors are set)
 */
export function useFormValidator() {
  const [errors, setErrors] = useState<FieldErrors>({})

  const run = useCallback(<T,>(schema: ZodType<T>, values: unknown): T | null => {
    const result = validate(schema, values)
    setErrors(result.success ? {} : result.errors)
    return result.success ? result.data : null
  }, [])

  /** Call from onChange so a message disappears as soon as the user edits the field. */
  const clearError = useCallback((name: string) => {
    setErrors((prev) => {
      if (!(name in prev)) return prev
      const { [name]: _removed, ...rest } = prev
      return rest
    })
  }, [])

  const reset = useCallback(() => setErrors({}), [])

  return { errors, validate: run, clearError, reset }
}
