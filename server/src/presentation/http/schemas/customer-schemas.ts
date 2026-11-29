import { z } from "zod";
import { personNameValidator } from "../../../domain/validation/string-validator.js";

/** Trims the input, then reports the validation chain's first failure as a zod issue. */
const personName = (label: string) => {
  const validator = personNameValidator(label);
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const message = validator.validate(value);
      if (message) ctx.addIssue({ code: "custom", message });
    });
};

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
