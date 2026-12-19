import { z } from "zod";
import { alphanumericValidator } from "../../../domain/validation/string-validator.js";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type IdParams = z.output<typeof idParamSchema>;

/** Trims the input, then allows only letters and digits, at least 2 characters (reports the first failure). */
export const alphanumericText = (label: string, max = 255) => {
  const validator = alphanumericValidator(label, max);
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const message = validator.validate(value);
      if (message) ctx.addIssue({ code: "custom", message });
    });
};
