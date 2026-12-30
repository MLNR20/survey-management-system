import { api } from '../../lib/resource.ts'
import type { QuestionCategory } from '../questions/question.ts'

export interface PublicQuestion {
  id: number
  title: string
  category: QuestionCategory
  /** Choices of a MULTIPLE_CHOICE question; empty for other categories. */
  options: string[]
  required: boolean
}

export interface PublicSurvey {
  title: string
  subheader: string | null
  questions: PublicQuestion[]
}

const path = (publicId: string) => `/public/surveys/${encodeURIComponent(publicId)}`

export const fetchSurvey = async (publicId: string) => (await api.get<PublicSurvey>(path(publicId))).data

export async function submitResponse(publicId: string, answers: Record<number, string>): Promise<void> {
  await api.post(`${path(publicId)}/responses`, {
    answers: Object.entries(answers).map(([questionId, value]) => ({ questionId: Number(questionId), value })),
  })
}
