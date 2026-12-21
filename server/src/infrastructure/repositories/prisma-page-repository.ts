import type { PageQuery, PageRepository, PageResult } from "../../domain/repositories/page-repository.js";

/** Prisma passes `contains` to ILIKE as is, so escape what ILIKE would read as a wildcard. */
const literal = (word: string) => word.replace(/[\\%_]/g, "\\$&");

export interface PrismaPageOptions<TRow, TWhere> {
  /** Runs the model's `findMany`; add the ordering and relations here. */
  findMany: (args: { where: TWhere; skip: number; take: number }) => PromiseLike<TRow[]>;
  /** Runs the model's `count`. */
  count: (args: { where: TWhere }) => PromiseLike<number>;
  /** Text columns a search looks in. */
  searchFields: readonly (keyof TWhere & string)[];
  /** Limits the pages to the rows the model's list shows, e.g. `{ isDeleted: false }`. */
  where?: TWhere;
}

/**
 * Reusable PageRepository for any Prisma model. A search ignores case, and each of its
 * words must appear in at least one of the search fields, so "ada love" finds Ada Lovelace.
 */
export class PrismaPageRepository<TRow, TWhere> implements PageRepository<TRow> {
  constructor(private readonly options: PrismaPageOptions<TRow, TWhere>) {}

  async findPage({ search, skip, take }: PageQuery): Promise<PageResult<TRow>> {
    const where = this.matching(search);
    const [items, total] = await Promise.all([
      this.options.findMany({ where, skip, take }),
      this.options.count({ where }),
    ]);
    return { items, total };
  }

  private matching(search: string): TWhere {
    const { searchFields, where = {} } = this.options;
    const words = search.split(/\s+/).filter(Boolean);
    return {
      AND: [
        where,
        ...words.map((word) => ({
          OR: searchFields.map((field) => ({ [field]: { contains: literal(word), mode: "insensitive" } })),
        })),
      ],
    } as TWhere;
  }
}
