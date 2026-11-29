import { z } from 'zod'

export const QUESTION_CATEGORIES = ['LIKERT_SCALE', 'YES_NO', 'DESCRIPTION'] as const
export type QuestionCategory = (typeof QUESTION_CATEGORIES)[number]

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  LIKERT_SCALE: 'Likert 1-5',
  YES_NO: 'Yes / No',
  DESCRIPTION: 'Description',
}

export const questionSchema = z.object({
  surveyId: z.number('Survey ID is required').int('Survey ID must be a whole number').positive('Survey ID must be positive'),
  title: z.string().trim().min(1, 'Title is required').max(500, 'Title must be at most 500 characters'),
  category: z.enum(QUESTION_CATEGORIES, 'Choose a category'),
  required: z.boolean().default(false),
  position: z.number('Position must be a number').int('Position must be a whole number').min(0, 'Position cannot be negative').default(0),
})

export type QuestionInput = z.infer<typeof questionSchema>

export interface Question extends QuestionInput {
  id: number
}
