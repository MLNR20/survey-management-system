import { useEffect, useState } from 'react'
import { PageLayout } from '../../components/PageLayout'
import { api, getErrorMessage } from '../../lib/resource.ts'
import { CATEGORY_LABELS } from '../questions/question.ts'
import type { QuestionAnalytics, QuestionBreakdown } from './analytics.ts'
import { CountBarChart } from './CountBarChart.tsx'
import { QuestionCard } from './QuestionCard.tsx'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: QuestionAnalytics }

function useQuestionAnalytics(): State {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    api
      .get<QuestionAnalytics>('/analytics/questions')
      .then((res) => {
        if (!cancelled) setState({ status: 'ready', data: res.data })
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ status: 'error', message: getErrorMessage(e) })
      })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}

/** The server sends questions ordered by survey, so each survey's are next to each other. */
function groupBySurvey(questions: QuestionBreakdown[]) {
  const surveys: { id: number; title: string; questions: QuestionBreakdown[] }[] = []
  for (const question of questions) {
    const last = surveys[surveys.length - 1]
    if (last?.id === question.surveyId) last.questions.push(question)
    else surveys.push({ id: question.surveyId, title: question.surveyTitle, questions: [question] })
  }
  return surveys
}

const card = 'rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900'

function Total({ label, value }: { label: string; value: number }) {
  return (
    <div className={`${card} flex flex-col justify-center`}>
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      <span className="text-3xl font-semibold tabular-nums">{value.toLocaleString()}</span>
    </div>
  )
}

function Analytics({ data }: { data: QuestionAnalytics }) {
  if (data.questionCount === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">No questions yet.</p>
  }

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr_2fr]">
        <Total label="Questions" value={data.questionCount} />
        <Total label="Answers" value={data.answerCount} />
        <div className={`${card} min-w-0`}>
          <h2 className="!mb-3 !text-sm">Questions by category</h2>
          <CountBarChart
            title="Questions by category"
            horizontal
            bars={data.categories.map(({ category, questionCount }) => ({
              label: CATEGORY_LABELS[category],
              count: questionCount,
            }))}
          />
        </div>
      </div>

      {groupBySurvey(data.questions).map((survey) => (
        <section key={survey.id} aria-labelledby={`survey-${survey.id}`} className="flex flex-col gap-3">
          <h2 id={`survey-${survey.id}`} className="!m-0 !text-lg !font-semibold break-words">
            {survey.title}
          </h2>
          <div className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {survey.questions.map((question) => (
              <QuestionCard key={question.id} question={question} />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}

export function AnalyticsPage() {
  const state = useQuestionAnalytics()

  return (
    <PageLayout title="Analytics" subheader="How each survey question has been answered.">
      {state.status === 'loading' && <p className="text-sm text-slate-500">Loading…</p>}
      {state.status === 'error' && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.message}
        </p>
      )}
      {state.status === 'ready' && <Analytics data={state.data} />}
    </PageLayout>
  )
}
