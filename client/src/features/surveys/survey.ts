import { z } from 'zod'

export const surveySchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title must be at most 200 characters'),
  subheader: z.string().trim().max(2000, 'Subheader must be at most 2000 characters').default(''),
  isActive: z.boolean().default(true),
})

export type SurveyInput = z.infer<typeof surveySchema>

export interface Survey {
  id: number
  /** Id used in the answer link. */
  publicId: string
  title: string
  subheader: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  /** Present on list/update responses; a just-created survey returns `questions` instead. */
  questionCount?: number
  responseCount?: number
  questions?: unknown[]
}
