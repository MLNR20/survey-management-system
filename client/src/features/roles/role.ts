import { z } from 'zod'
import { alphanumericName } from '../../lib/validation.ts'

export const roleSchema = z.object({
  name: alphanumericName('Name', 100),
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
