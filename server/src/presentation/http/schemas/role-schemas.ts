import { z } from "zod";

export const roleBodySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be at most 100 characters"),
  // A blank description is stored as null.
  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .nullish()
    .transform((value) => value || null),
});
