import { z } from "zod";

export const countParamSchema = z.object({
  model: z.string().min(1).max(50),
});

export type CountParams = z.output<typeof countParamSchema>;
