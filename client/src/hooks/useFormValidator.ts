import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ZodType } from 'zod'
import { issuesToFieldErrors, serverFieldErrors, validate, type FieldErrors } from '../lib/validation.ts'
import { onValidationIssues } from '../lib/validation-events.ts'

/**
 * Field-level validation state for any form, backed by a zod schema.
 *
 * Pass the names of the form's fields and the hook also listens for the API's validation errors
 * (the axios instance announces every 400 "Invalid request") and maps each one onto its field,
 * so the server's rules show up inline exactly like the client-side ones.
 *
 *   const { errors, validate, isFieldError, clearError } = useFormValidator(['title'])
 *   const data = validate(schema, values)   // typed data, or null (errors are set)
 *   try { await save(data) } catch (e) {
 *     if (!isFieldError(e)) showBanner(e)    // field problems are already inline
 *   }
 */
export function useFormValidator(fields: readonly string[] = []) {
  const [errors, setErrors] = useState<FieldErrors>({})

  // Callers usually pass a fresh array each render; key on the names so the listener stays put.
  const key = fields.join('\n')
  const names = useMemo(() => (key ? key.split('\n') : []), [key])

  useEffect(() => {
    if (names.length === 0) return
    return onValidationIssues((issues) => {
      const fromServer = issuesToFieldErrors(issues, names)
      if (fromServer) setErrors(fromServer)
    })
  }, [names])

  const run = useCallback(<T,>(schema: ZodType<T>, values: unknown): T | null => {
    const result = validate(schema, values)
    setErrors(result.success ? {} : result.errors)
    return result.success ? result.data : null
  }, [])

  /** True when the error is a server validation failure the listener showed on this form's fields. */
  const isFieldError = useCallback(
    (error: unknown): boolean => serverFieldErrors(error, names) !== null,
    [names],
  )

  /** Call from onChange so a message disappears as soon as the user edits the field. */
  const clearError = useCallback((name: string) => {
    setErrors((prev) => {
      if (!(name in prev)) return prev
      const { [name]: _removed, ...rest } = prev
      return rest
    })
  }, [])

  const reset = useCallback(() => setErrors({}), [])

  return { errors, validate: run, isFieldError, clearError, reset }
}
