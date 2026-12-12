import { z } from "zod";
import { US_STATE_CODES } from "../../../domain/validation/us-states.js";

export const customerBodySchema = z.object({
  // The name rules are enforced by the `validatePersonNames` middleware.
  firstName: z.string(),
  lastName: z.string(),
  zipCode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Invalid ZIP code (12345 or 12345-6789)"),
  state: z
    .string()
    .trim()
    .toUpperCase()
    .refine((code) => US_STATE_CODES.has(code), "State must be a US state code"),
});
