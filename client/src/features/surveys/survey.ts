import { z } from 'zod'

export const surveySchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title must be at most 200 characters'),
  description: z.string().trim().max(2000, 'Description must be at most 2000 characters').default(''),
  isActive: z.boolean().default(true),
})

export type SurveyInput = z.infer<typeof surveySchema>

export interface Survey {
  id: number
  title: string
  description: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  /** Present on list/update responses; a just-created survey returns `questions` instead. */
  questionCount?: number
  responseCount?: number
  questions?: unknown[]
}
