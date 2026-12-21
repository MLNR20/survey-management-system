import { z } from "zod";
import type {
  CreateSurveyRequestDto,
  UpdateSurveyRequestDto,
} from "../../../application/dtos/survey-dto.js";
import {
  checkChoices,
  choicesSchema,
  dropUnusedChoices,
  questionCategorySchema,
} from "./question-schemas.js";

export const updateSurveySchema = z.object({
  title: z.string().trim().min(1).max(200),
  subheader: z.string().trim().max(2000).nullish().transform((v) => (v ? v : null)),
  isActive: z.boolean().default(true),
}) satisfies z.ZodType<UpdateSurveyRequestDto>;

export const createSurveySchema = z.object({
  title: z.string().trim().min(1).max(200),
  subheader: z.string().trim().max(2000).nullish().transform((v) => (v ? v : null)),
  isActive: z.boolean().default(true),
  questions: z
    .array(
      z
        .object({
          title: z.string().trim().min(1).max(500),
          category: questionCategorySchema,
          options: choicesSchema,
          required: z.boolean().default(false),
        })
        .superRefine(checkChoices)
        .transform(dropUnusedChoices),
    )
    .max(1, "A survey can have only one active question")
    .default([]),
}) satisfies z.ZodType<CreateSurveyRequestDto>;
