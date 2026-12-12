import { z } from 'zod'

export const roleSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be at most 100 characters'),
  description: z.string().trim().max(500, 'Description must be at most 500 characters').default(''),
})

export type RoleInput = z.infer<typeof roleSchema>

export interface Role {
  id: number
  name: string
  description: string | null
  isActive: boolean
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}
