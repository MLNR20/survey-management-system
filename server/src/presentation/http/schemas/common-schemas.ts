import { z } from "zod";
import { personNameValidator } from "../../../domain/validation/string-validator.js";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type IdParams = z.output<typeof idParamSchema>;

/** Trims the input, then reports the validation chain's first failure as a zod issue. */
export const personName = (label: string) => {
  const validator = personNameValidator(label);
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const message = validator.validate(value);
      if (message) ctx.addIssue({ code: "custom", message });
    });
};
