import { CATEGORY_LABELS } from '../questions/question.ts'
import { formatPercentage, type QuestionBreakdown } from './analytics.ts'
import { CountBarChart } from './CountBarChart.tsx'

const badge = 'rounded-full px-2 py-0.5 text-xs font-medium'

const plural = (count: number, noun: string) => `${count.toLocaleString()} ${noun}${count === 1 ? '' : 's'}`

/** The chart's figures as a table, for reading without hovering. */
function ValuesTable({ question }: { question: QuestionBreakdown }) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-slate-500 dark:text-slate-400">Show values</summary>
      <table className="mt-2 w-full tabular-nums">
        <thead className="sr-only">
          <tr>
            <th scope="col">Answer</th>
            <th scope="col">Count</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {question.breakdown.map((entry) => (
            <tr key={entry.value} className="border-t border-slate-100 dark:border-slate-800">
              <th scope="row" className="py-1 pr-3 text-left font-normal break-words">
                {entry.value}
              </th>
              <td className="py-1 text-right">{entry.count.toLocaleString()}</td>
              <td className="w-20 py-1 text-right">{formatPercentage(entry.percentage)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

function CardBody({ question }: { question: QuestionBreakdown }) {
  if (question.answerCount === 0) {
    return <p className="grid h-48 place-items-center text-sm text-slate-400">No answers yet</p>
  }

  // Free text has nothing to chart: the count is the figure.
  if (question.category === 'DESCRIPTION') {
    return (
      <div className="grid h-48 place-content-center text-center">
        <span className="text-4xl font-semibold tabular-nums">{question.answerCount.toLocaleString()}</span>
        <span className="text-sm text-slate-500 dark:text-slate-400">written answers</span>
      </div>
    )
  }

  return (
    <>
      <CountBarChart
        title={question.title}
        horizontal={question.category !== 'LIKERT_SCALE'}
        bars={question.breakdown.map(({ value, count, percentage }) => ({ label: value, count, percentage }))}
      />
      <ValuesTable question={question} />
    </>
  )
}

export function QuestionCard({ question }: { question: QuestionBreakdown }) {
  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`${badge} bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300`}>
          {CATEGORY_LABELS[question.category]}
        </span>
        {!question.isActive && (
          <span className={`${badge} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`}>Inactive</span>
        )}
      </div>

      <h3 className="m-0 text-base font-semibold break-words text-slate-900 dark:text-slate-100">{question.title}</h3>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        {plural(question.answerCount, 'answer')}
        {question.average !== null &&
          ` · average ${question.average.toLocaleString(undefined, { maximumFractionDigits: 2 })} of 5`}
      </p>

      <CardBody question={question} />

      {question.unmatchedCount > 0 && (
        <p className="text-xs text-amber-700 dark:text-amber-400">
          {plural(question.unmatchedCount, 'answer')} not charted: not one of the current choices.
        </p>
      )}
    </article>
  )
}
