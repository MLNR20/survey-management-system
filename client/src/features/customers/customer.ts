import { z } from 'zod'
import { alphabeticName, stateCode, zipCode } from '../../lib/validation.ts'

export const customerSchema = z.object({
  firstName: alphabeticName('First name'),
  lastName: alphabeticName('Last name'),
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
