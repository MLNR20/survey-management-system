import { z, type ZodType } from 'zod'

/** Field name -> first error message for that field. */
export type FieldErrors = Record<string, string>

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

const nameRule = (label: string, pattern: RegExp, patternMessage: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .regex(pattern, `${label} ${patternMessage}`)
    .min(2, `${label} must be at least 2 letters`)
    .max(255, `${label} must be at most 255 letters`)

/** Letters only (any language, accents allowed), 2-255 characters. */
export const personName = (label: string) =>
  nameRule(label, /^\p{L}+$/u, 'can only contain letters')

/** A-Z only, 2-255 characters. Mirrors the server's customer name validation chain. */
export const alphabeticName = (label: string) =>
  nameRule(label, /^[A-Za-z]+$/, 'can only contain letters (A-Z)')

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

export const stateCode = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{2}$/, 'Use the 2-letter state code')
  .toUpperCase()
