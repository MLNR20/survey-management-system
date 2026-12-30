import type { PublicQuestion } from './public-survey.ts'

const RATINGS = ['1', '2', '3', '4', '5']
const YES_NO = ['Yes', 'No']

const option =
  'flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm ' +
  'transition-colors hover:border-indigo-300 has-checked:border-indigo-600 has-checked:bg-indigo-50'

export interface QuestionFieldProps {
  question: PublicQuestion
  value: string
  onChange: (value: string) => void
}

/** One question with the input that suits its category. */
export function QuestionField({ question, value, onChange }: QuestionFieldProps) {
  const { id, title, category, options, required } = question
  const name = `question-${id}`
  const marker = required && (
    <span className="text-red-600" aria-hidden="true">
      {' '}
      *
    </span>
  )

  if (category === 'DESCRIPTION') {
    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={name} className="font-medium break-words text-slate-900">
          {title}
          {marker}
        </label>
        <textarea
          id={name}
          rows={4}
          maxLength={2000}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-indigo-500"
        />
      </div>
    )
  }

  const choices = category === 'LIKERT_SCALE' ? RATINGS : category === 'YES_NO' ? YES_NO : options

  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
      <legend className="mb-2 p-0 font-medium break-words text-slate-900">
        {title}
        {marker}
      </legend>
      <div className={category === 'MULTIPLE_CHOICE' ? 'flex flex-col gap-2' : 'flex flex-wrap gap-2'}>
        {choices.map((choice) => (
          <label key={choice} className={option}>
            <input
              type="radio"
              name={name}
              value={choice}
              required={required}
              checked={value === choice}
              onChange={() => onChange(choice)}
              className="accent-indigo-600"
            />
            <span className="min-w-0 break-words">{choice}</span>
          </label>
        ))}
      </div>
      {category === 'LIKERT_SCALE' && <p className="text-xs text-slate-500">1 is lowest, 5 is highest.</p>}
    </fieldset>
  )
}
