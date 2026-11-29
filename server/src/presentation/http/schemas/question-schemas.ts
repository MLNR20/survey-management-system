import { z } from "zod";

export const questionCategorySchema = z.enum(["LIKERT_SCALE", "YES_NO", "DESCRIPTION"]);

export const questionBodySchema = z.object({
  surveyId: z.number().int().positive(),
  title: z.string().trim().min(1).max(500),
  category: questionCategorySchema,
  required: z.boolean().default(false),
  position: z.number().int().min(0).default(0),
});
