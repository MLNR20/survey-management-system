import { z } from "zod";
import type { LoginRequestDto } from "../../../application/dtos/login-dto.js";
import type { RefreshRequestDto } from "../../../application/dtos/refresh-dto.js";

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));

export const registerSchema = z.object({
  // The name rules are enforced by the `validatePersonNames` middleware.
  firstName: z.string(),
  lastName: z.string(),
  email,
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export type RegisterInput = z.output<typeof registerSchema>;

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(128),
}) satisfies z.ZodType<LoginRequestDto>;

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
}) satisfies z.ZodType<RefreshRequestDto>;
