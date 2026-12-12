import { z } from 'zod'
import { alphanumericName, stateCode, zipCode } from '../../lib/validation.ts'

export const customerSchema = z.object({
  firstName: alphanumericName('First name'),
  lastName: alphanumericName('Last name'),
  zipCode,
  state: stateCode,
})

export type CustomerInput = z.infer<typeof customerSchema>

export interface Customer extends CustomerInput {
  id: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}
