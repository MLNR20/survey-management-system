import { useState, type FormEvent } from 'react'
import type { ZodType } from 'zod'
import { useFormValidator } from '../../hooks/useFormValidator.ts'
import { getErrorMessage } from '../../lib/resource.ts'
import { ListInput } from './ListInput.tsx'

export interface FieldConfig<TValues> {
  name: keyof TValues & string
  label: string
  type?: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'checkbox' | 'list'
  placeholder?: string
  /** Required for `select`. */
  options?: { value: string; label: string }[]
  /** For `list`: singular name of one entry. Defaults to "item". */
  itemLabel?: string
  /** For `list`: fewest rows shown; blank ones are added to reach it. */
  minItems?: number
  /** For `list`: most rows the user can add. */
  maxItems?: number
  /** Render the field only while this returns true for the values currently in the form. */
  visibleWhen?: (values: Record<string, unknown>) => boolean
}

interface EntityFormProps<TValues> {
  fields: FieldConfig<TValues>[]
  /** Source of truth for validation; the form only collects raw input. */
  schema: ZodType<TValues>
  initialValues?: Partial<TValues>
  /** May throw; the message is shown above the buttons. */
  onSubmit: (values: TValues) => Promise<unknown>
  onCancel: () => void
  submitLabel?: string
}

type RawValue = string | boolean | string[]
type Raw = Record<string, RawValue>

const inputClass =
  'w-full rounded-md border bg-transparent px-3 py-2 text-sm focus-visible:outline-2 ' +
  'focus-visible:outline-indigo-500'

/** The string, boolean or string list an input holds for a field's starting value. */
function toRaw<TValues>(field: FieldConfig<TValues>, value: unknown): RawValue {
  if (field.type === 'checkbox') return Boolean(value)
  if (field.type === 'list') {
    const items = Array.isArray(value) ? value.map(String) : []
    const blanks = Math.max((field.minItems ?? 0) - items.length, 0)
    return [...items, ...Array<string>(blanks).fill('')]
  }
  return value == null ? '' : String(value)
}

export function EntityForm<TValues extends object>({
  fields,
  schema,
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save',
}: EntityFormProps<TValues>) {
  const [raw, setRaw] = useState<Raw>(() => {
    const initial: Raw = {}
    for (const field of fields) {
      const value = (initialValues as Record<string, unknown> | undefined)?.[field.name]
      initial[field.name] = toRaw(field, value)
    }
    return initial
  })
  // Listens for the API's validation errors and shows each one under its field.
  const { errors, validate, isFieldError, clearError } = useFormValidator(fields.map((f) => f.name))
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const setValue = (name: string, value: RawValue) => {
    setRaw((prev) => ({ ...prev, [name]: value }))
    clearError(name)
  }

  // Inputs hold strings; convert to the types the zod schema expects.
  const toTyped = (): Record<string, unknown> => {
    const typed: Record<string, unknown> = {}
    for (const field of fields) {
      const value = raw[field.name]
      if (field.type === 'number') typed[field.name] = value === '' ? undefined : Number(value)
      else typed[field.name] = value
    }
    return typed
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError(null)

    const data = validate(schema, toTyped())
    if (!data) return

    setSubmitting(true)
    try {
      await onSubmit(data)
    } catch (err) {
      // Field problems the API caught are already inline; anything else goes above the buttons.
      if (!isFieldError(err)) setSubmitError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {fields.map((field) => {
        if (field.visibleWhen && !field.visibleWhen(raw)) return null

        const id = `field-${field.name}`
        const error = errors[field.name]
        const common = {
          id,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': error ? `${id}-error` : undefined,
        }
        const borderClass = error ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'

        return (
          <div key={field.name} className="flex flex-col gap-1">
            {field.type === 'checkbox' ? (
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  {...common}
                  type="checkbox"
                  checked={Boolean(raw[field.name])}
                  onChange={(e) => setValue(field.name, e.target.checked)}
                />
                {field.label}
              </label>
            ) : field.type === 'list' ? (
              <ListInput
                id={id}
                label={field.label}
                itemLabel={field.itemLabel ?? 'item'}
                values={raw[field.name] as string[]}
                onChange={(values) => setValue(field.name, values)}
                minItems={field.minItems}
                maxItems={field.maxItems}
                inputClassName={`${inputClass} ${borderClass}`}
                error={error}
              />
            ) : (
              <>
                <label htmlFor={id} className="text-sm font-medium">
                  {field.label}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    {...common}
                    rows={3}
                    value={String(raw[field.name])}
                    placeholder={field.placeholder}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    className={`${inputClass} ${borderClass}`}
                  />
                ) : field.type === 'select' ? (
                  <select
                    {...common}
                    value={String(raw[field.name])}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    className={`${inputClass} ${borderClass}`}
                  >
                    <option value="">Select…</option>
                    {field.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    {...common}
                    type={field.type ?? 'text'}
                    value={String(raw[field.name])}
                    placeholder={field.placeholder}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    className={`${inputClass} ${borderClass}`}
                  />
                )}
              </>
            )}
            {error && (
              <p id={`${id}-error`} role="alert" className="text-xs text-red-600">
                {error}
              </p>
            )}
          </div>
        )
      })}

      {submitError && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {submitError}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
