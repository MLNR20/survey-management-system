import { z } from "zod";

// Letters only (any language), 2-255 characters.
const personName = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .regex(/^\p{L}+$/u, `${label} can only contain letters`)
    .min(2, `${label} must be at least 2 letters`)
    .max(255, `${label} must be at most 255 letters`);

export const customerBodySchema = z.object({
  firstName: personName("First name"),
  lastName: personName("Last name"),
  zipCode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Invalid ZIP code (12345 or 12345-6789)"),
  state: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/, "State must be exactly 2 letters")
    .transform((v) => v.toUpperCase()),
});
