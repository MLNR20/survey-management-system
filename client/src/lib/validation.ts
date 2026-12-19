import { isAxiosError } from 'axios'
import { z, type ZodType } from 'zod'
import { US_STATES } from './us-states.ts'

/** Field name -> first error message for that field. */
export type FieldErrors = Record<string, string>

interface ServerIssue {
  location?: string
  path?: unknown[]
  message?: string
}

/**
 * One message per field from the API's `issues` list. Only issues about `fields` are kept, so a
 * message is never attached to an input the user cannot see; null when none of them are.
 */
export function issuesToFieldErrors(issues: unknown, fields: readonly string[]): FieldErrors | null {
  if (!Array.isArray(issues)) return null

  const errors: FieldErrors = {}
  for (const issue of issues as ServerIssue[]) {
    if (issue.location !== undefined && issue.location !== 'body') continue
    const key = String(issue.path?.[0] ?? '')
    if (fields.includes(key) && issue.message && !(key in errors)) errors[key] = issue.message
  }
  return Object.keys(errors).length > 0 ? errors : null
}

/** Field errors carried by a failed request (a 400 with `issues`), or null for any other error. */
export function serverFieldErrors(error: unknown, fields: readonly string[]): FieldErrors | null {
  if (!isAxiosError<{ issues?: unknown }>(error) || error.response?.status !== 400) return null
  return issuesToFieldErrors(error.response.data?.issues, fields)
}

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; errors: FieldErrors }

/** Runs a zod schema and flattens the issues to one message per field. */
export function validate<T>(schema: ZodType<T>, values: unknown): ValidationResult<T> {
  const result = schema.safeParse(values)
  if (result.success) return { success: true, data: result.data }

  const errors: FieldErrors = {}
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? '')
    if (key && !(key in errors)) errors[key] = issue.message
  }
  return { success: false, errors }
}

/* ---------- Reusable field rules ---------- */

/**
 * Short text with no special characters: letters and digits only, 2 to `max` characters.
 * Mirrors the server's validation chain (used for first/last names and role names).
 */
export const alphanumericName = (label: string, max = 255) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .regex(/^[A-Za-z0-9]+$/, `${label} can only contain letters (A-Z) and digits (0-9)`)
    .min(2, `${label} must be at least 2 characters`)
    .max(max, `${label} must be at most ${max} characters`)

/**
 * A properly formed address: one @, a dotted domain with a 2+ letter TLD,
 * no spaces. Trimmed and lowercased so "  Bob@Example.COM " matches "bob@example.com".
 */
export const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .max(254, 'Email must be at most 254 characters')
  .pipe(z.email('Enter a valid email address, like name@example.com'))

export const newPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')

export const zipCode = z
  .string()
  .trim()
  .regex(/^\d{5}(-\d{4})?$/, 'Enter a valid ZIP code (12345 or 12345-6789)')

export const stateCode = z.string().refine((code) => US_STATES.some((s) => s.value === code), 'Choose a state')
