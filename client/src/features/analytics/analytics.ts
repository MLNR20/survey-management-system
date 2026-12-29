import type { QuestionCategory } from '../questions/question.ts'

export const formatPercentage = (percentage: number) =>
  `${percentage.toLocaleString(undefined, { maximumFractionDigits: 1 })}%`

export interface AnswerBreakdown {
  value: string
  count: number
  /** 0 to 100, unrounded. */
  percentage: number
}

export interface QuestionBreakdown {
  id: number
  surveyId: number
  surveyTitle: string
  title: string
  category: QuestionCategory
  required: boolean
  isActive: boolean
  answerCount: number
  /** Every possible answer; empty for DESCRIPTION questions. */
  breakdown: AnswerBreakdown[]
  unmatchedCount: number
  /** Mean rating of a LIKERT_SCALE question; null otherwise. */
  average: number | null
}

/** Response of GET /analytics/questions. */
export interface QuestionAnalytics {
  questionCount: number
  answerCount: number
  categories: { category: QuestionCategory; questionCount: number; answerCount: number }[]
  questions: QuestionBreakdown[]
}
