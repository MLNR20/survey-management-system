import { z } from 'zod'
import { email, newPassword, personName } from '../../lib/validation.ts'

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required').max(128),
})

export const registerSchema = z.object({
  firstName: personName('First name'),
  lastName: personName('Last name'),
  email,
  password: newPassword,
})
