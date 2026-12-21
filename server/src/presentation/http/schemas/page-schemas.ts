import { z } from "zod";
import type { PageRequestDto } from "../../../application/dtos/page-dto.js";

export const pageParamSchema = z.object({
  model: z.string().min(1).max(50),
});

export type PageParams = z.output<typeof pageParamSchema>;

export const pageQuerySchema = z.object({
  // The upper limit keeps the number of rows to skip within what the database accepts.
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).default(""),
  // Each model accepts only its own sortable fields; the repository checks the name.
  sort: z.string().max(50).default(""),
  order: z.enum(["asc", "desc"]).default("asc"),
}) satisfies z.ZodType<PageRequestDto>;
