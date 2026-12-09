import { z } from 'zod'
import { alphabeticName, email, newPassword } from '../../lib/validation.ts'

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required').max(128),
})

export const registerSchema = z.object({
  firstName: alphabeticName('First name'),
  lastName: alphabeticName('Last name'),
  email,
  password: newPassword,
})
