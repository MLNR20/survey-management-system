import { z } from "zod";
import type { QuestionRequestDto } from "../../../application/dtos/question-dto.js";
import { MAX_CHOICES, MIN_CHOICES, type QuestionCategory } from "../../../domain/entities/survey.js";

export const questionCategorySchema = z.enum([
  "LIKERT_SCALE",
  "YES_NO",
  "DESCRIPTION",
  "MULTIPLE_CHOICE",
]);

/** Raw choices; the rules that depend on the category live in `checkChoices`. */
export const choicesSchema = z.array(z.string().trim()).default([]);

interface WithChoices {
  category: QuestionCategory;
  options: string[];
}

/** A multiple choice question needs MIN_CHOICES to MAX_CHOICES distinct, non-empty choices. */
export const checkChoices = ({ category, options }: WithChoices, ctx: z.RefinementCtx) => {
  if (category !== "MULTIPLE_CHOICE") return;
  const fail = (message: string) => ctx.addIssue({ code: "custom", path: ["options"], message });

  if (options.length < MIN_CHOICES) fail(`Add at least ${MIN_CHOICES} choices`);
  else if (options.length > MAX_CHOICES) fail(`A question can have at most ${MAX_CHOICES} choices`);
  else if (options.some((o) => o.length === 0)) fail("Choices cannot be empty");
  else if (options.some((o) => o.length > 200)) fail("Choices must be at most 200 characters");
  else if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) {
    fail("Choices must be different from each other");
  }
};

/** Only multiple choice questions keep choices, so switching category clears them. */
export const dropUnusedChoices = <T extends WithChoices>(question: T): T =>
  question.category === "MULTIPLE_CHOICE" ? question : { ...question, options: [] };

export const questionBodySchema = z
  .object({
    surveyId: z.number().int().positive(),
    title: z.string().trim().min(1).max(500),
    category: questionCategorySchema,
    options: choicesSchema,
    required: z.boolean().default(false),
    position: z.number().int().min(0).default(0),
  })
  .superRefine(checkChoices)
  .transform(dropUnusedChoices) satisfies z.ZodType<QuestionRequestDto>;
