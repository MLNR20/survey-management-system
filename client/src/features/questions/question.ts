import { z } from 'zod'

export const QUESTION_CATEGORIES = ['LIKERT_SCALE', 'YES_NO', 'DESCRIPTION', 'MULTIPLE_CHOICE'] as const
export type QuestionCategory = (typeof QUESTION_CATEGORIES)[number]

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  LIKERT_SCALE: 'Likert 1-5',
  YES_NO: 'Yes / No',
  DESCRIPTION: 'Description',
  MULTIPLE_CHOICE: 'Multiple choice',
}

// Mirrors the server's limits for multiple choice questions.
export const MIN_CHOICES = 2
export const MAX_CHOICES = 5

/** Why the choices are invalid for a multiple choice question, or null when they are fine. */
function choicesError(options: string[]): string | null {
  if (options.length < MIN_CHOICES) return `Add at least ${MIN_CHOICES} choices`
  if (options.length > MAX_CHOICES) return `A question can have at most ${MAX_CHOICES} choices`
  const empty = options.findIndex((o) => o.length === 0)
  if (empty >= 0) return `Choice ${empty + 1} is empty. Fill it in or remove it`
  if (options.some((o) => o.length > 200)) return 'Choices must be at most 200 characters'
  if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) {
    return 'Choices must be different from each other'
  }
  return null
}

export const questionSchema = z
  .object({
    surveyId: z.number('Survey ID is required').int('Survey ID must be a whole number').positive('Survey ID must be positive'),
    title: z.string().trim().min(1, 'Title is required').max(500, 'Title must be at most 500 characters'),
    category: z.enum(QUESTION_CATEGORIES, 'Choose a category'),
    options: z.array(z.string().trim()).default([]),
    required: z.boolean().default(false),
    position: z.number('Position must be a number').int('Position must be a whole number').min(0, 'Position cannot be negative').default(0),
  })
  .superRefine(
    ({ category, options }, ctx) => {
      if (category !== 'MULTIPLE_CHOICE') return
      const message = choicesError(options)
      if (message) ctx.addIssue({ code: 'custom', path: ['options'], message })
    },
    // Report choice problems alongside other fields' errors instead of only after they pass.
    {
      when: ({ value }) =>
        z.object({ category: z.literal('MULTIPLE_CHOICE'), options: z.array(z.string()) }).safeParse(value).success,
    },
  )
  // Only multiple choice questions keep choices.
  .transform((q) => (q.category === 'MULTIPLE_CHOICE' ? q : { ...q, options: [] }))

export type QuestionInput = z.infer<typeof questionSchema>

export interface Question extends QuestionInput {
  id: number
  isActive: boolean
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}
