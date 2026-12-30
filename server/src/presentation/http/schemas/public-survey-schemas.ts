import { z } from "zod";
import type { SubmitResponseRequestDto } from "../../../application/dtos/response-dto.js";

export const publicSurveyParamSchema = z.object({
  publicId: z.uuid(),
});

export const submitResponseSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.number().int().positive(),
        // The database rejects text holding a null character.
        value: z
          .string()
          .transform((v) => v.replace(/\u0000/g, "").trim())
          .pipe(z.string().max(2000)),
      }),
    )
    .max(200),
}) satisfies z.ZodType<SubmitResponseRequestDto>;

export type PublicSurveyParams = z.output<typeof publicSurveyParamSchema>;
