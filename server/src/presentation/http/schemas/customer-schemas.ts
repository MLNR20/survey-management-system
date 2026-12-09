import { z } from "zod";
import { personName } from "./common-schemas.js";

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
