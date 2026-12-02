import { useCallback, useState } from 'react'
import type { ZodType } from 'zod'
import { serverFieldErrors, validate, type FieldErrors } from '../lib/validation.ts'

/**
 * Field-level validation state for any form, backed by a zod schema.
 *
 *   const { errors, validate, applyServerErrors, clearError } = useFormValidator()
 *   const data = validate(schema, values)   // typed data, or null (errors are set)
 *   try { await save(data) } catch (e) {
 *     if (!applyServerErrors(e, ['title'])) showBanner(e)   // the API's own field errors, inline
 *   }
 */
export function useFormValidator() {
  const [errors, setErrors] = useState<FieldErrors>({})

  const run = useCallback(<T,>(schema: ZodType<T>, values: unknown): T | null => {
    const result = validate(schema, values)
    setErrors(result.success ? {} : result.errors)
    return result.success ? result.data : null
  }, [])

  /**
   * Shows the API's field-level validation errors next to `fields`. Returns false (and changes
   * nothing) when the error is not one the form can show, so the caller can display it elsewhere.
   */
  const applyServerErrors = useCallback((error: unknown, fields: readonly string[]): boolean => {
    const fromServer = serverFieldErrors(error, fields)
    if (fromServer) setErrors(fromServer)
    return fromServer !== null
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

  return { errors, validate: run, applyServerErrors, clearError, reset }
}
