import { z } from "zod";
import { alphanumericText } from "./common-schemas.js";

export const roleBodySchema = z.object({
  // Letters and digits only, at least 2 characters.
  name: alphanumericText("Name", 100),
  // A blank description is stored as null.
  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .nullish()
    .transform((value) => value || null),
});
