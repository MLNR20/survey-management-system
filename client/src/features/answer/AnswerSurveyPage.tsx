import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { getErrorMessage } from '../../lib/resource.ts'
import { fetchSurvey, submitResponse, type PublicSurvey } from './public-survey.ts'
import { QuestionField } from './QuestionField.tsx'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; survey: PublicSurvey }

function Frame({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-2xl p-4 text-left sm:py-10">
      <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white p-6">{children}</div>
    </main>
  )
}

function AnswerForm({ publicId, survey }: { publicId: string; survey: PublicSurvey }) {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSending(true)
    setError(null)
    try {
      await submitResponse(publicId, answers)
      setSent(true)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <p role="status" className="text-slate-700">
        Thank you. Your answers have been sent.
      </p>
    )
  }

  if (survey.questions.length === 0) {
    return <p className="text-slate-500">This survey has no questions yet.</p>
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      {survey.questions.map((question) => (
        <QuestionField
          key={question.id}
          question={question}
          value={answers[question.id] ?? ''}
          onChange={(value) => setAnswers((current) => ({ ...current, [question.id]: value }))}
        />
      ))}
      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={sending}
        className="self-start rounded-md bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {sending ? 'Sending…' : 'Submit answers'}
      </button>
    </form>
  )
}

/** The page behind a survey's answer link. No sign-in needed. */
export function AnswerSurveyPage({ publicId }: { publicId: string }) {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    fetchSurvey(publicId)
      .then((survey) => {
        if (!cancelled) setState({ status: 'ready', survey })
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ status: 'error', message: getErrorMessage(e) })
      })
    return () => {
      cancelled = true
    }
  }, [publicId])

  if (state.status === 'loading') {
    return (
      <Frame>
        <p className="text-slate-500">Loading…</p>
      </Frame>
    )
  }
  if (state.status === 'error') {
    return (
      <Frame>
        <p role="alert" className="text-slate-700">
          {state.message}
        </p>
      </Frame>
    )
  }

  return (
    <Frame>
      <header className="flex flex-col gap-2">
        <h1 className="!m-0 !text-2xl !font-bold !tracking-normal break-words">{state.survey.title}</h1>
        {state.survey.subheader && <p className="text-slate-500">{state.survey.subheader}</p>}
      </header>
      <AnswerForm publicId={publicId} survey={state.survey} />
    </Frame>
  )
}
