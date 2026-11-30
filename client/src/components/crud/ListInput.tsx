interface ListInputProps {
  id: string
  /** Heading for the whole group, e.g. "Choices". */
  label: string
  /** Singular name of one entry, e.g. "choice". */
  itemLabel: string
  values: string[]
  onChange: (values: string[]) => void
  /** Entries below this count can't be removed. */
  minItems?: number
  /** No more entries can be added once this count is reached. */
  maxItems?: number
  inputClassName: string
  error?: string
}

const buttonClass =
  'rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100 ' +
  'disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800'

/** An ordered list of text inputs with add and remove buttons. */
export function ListInput({
  id,
  label,
  itemLabel,
  values,
  onChange,
  minItems = 0,
  maxItems = Infinity,
  inputClassName,
  error,
}: ListInputProps) {
  const full = values.length >= maxItems

  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-1 text-sm font-medium">{label}</legend>

      {values.map((value, index) => (
        // Inputs are fully controlled, so the position is a safe key.
        <div key={index} className="flex gap-2">
          <input
            type="text"
            value={value}
            aria-label={`${itemLabel} ${index + 1}`}
            aria-invalid={error ? true : undefined}
            placeholder={`${itemLabel[0].toUpperCase()}${itemLabel.slice(1)} ${index + 1}`}
            onChange={(e) => onChange(values.map((v, i) => (i === index ? e.target.value : v)))}
            className={inputClassName}
          />
          <button
            type="button"
            aria-label={`Remove ${itemLabel} ${index + 1}`}
            disabled={values.length <= minItems}
            onClick={() => onChange(values.filter((_, i) => i !== index))}
            className={buttonClass}
          >
            ✕
          </button>
        </div>
      ))}

      <div className="flex items-center justify-between">
        <button type="button" disabled={full} onClick={() => onChange([...values, ''])} className={buttonClass}>
          Add {itemLabel}
        </button>
        {Number.isFinite(maxItems) && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {values.length} of {maxItems} max
          </span>
        )}
      </div>
    </fieldset>
  )
}
