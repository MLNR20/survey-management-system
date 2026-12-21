import { ValidationError } from "../../domain/errors.js";
import type { PageQuery, PageRepository, PageResult } from "../../domain/repositories/page-repository.js";

/** Prisma passes `contains` to ILIKE as is, so escape what ILIKE would read as a wildcard. */
const literal = (word: string) => word.replace(/[\\%_]/g, "\\$&");

export interface PrismaPageOptions<TRow, TWhere, TOrder> {
  /** Runs the model's `findMany`; add any relations here. */
  findMany: (args: { where: TWhere; orderBy: TOrder[]; skip: number; take: number }) => PromiseLike<TRow[]>;
  /** Runs the model's `count`. */
  count: (args: { where: TWhere }) => PromiseLike<number>;
  /** Text columns a search looks in. */
  searchFields: readonly (keyof TWhere & string)[];
  /** Columns a page can be sorted by. */
  sortFields: readonly (keyof TOrder & string)[];
  /**
   * The order without a chosen column, and the tie-breaker with one. End it with a unique
   * column, so that a row never shows up on two pages.
   */
  defaultOrder: TOrder[];
  /** Limits the pages to the rows the model's list shows, e.g. `{ isDeleted: false }`. */
  where?: TWhere;
}

/**
 * Reusable PageRepository for any Prisma model. A search ignores case, and each of its
 * words must appear in at least one of the search fields, so "ada love" finds Ada Lovelace.
 */
export class PrismaPageRepository<TRow, TWhere, TOrder> implements PageRepository<TRow> {
  constructor(private readonly options: PrismaPageOptions<TRow, TWhere, TOrder>) {}

  async findPage({ search, sort, order, skip, take }: PageQuery): Promise<PageResult<TRow>> {
    const where = this.matching(search);
    const orderBy = this.ordering(sort, order);
    const [items, total] = await Promise.all([
      this.options.findMany({ where, orderBy, skip, take }),
      this.options.count({ where }),
    ]);
    return { items, total };
  }

  private ordering(sort: string, order: PageQuery["order"]): TOrder[] {
    const { sortFields, defaultOrder } = this.options;
    if (!sort) return defaultOrder;
    if (!(sortFields as readonly string[]).includes(sort)) {
      throw new ValidationError(`Cannot sort by "${sort}"`);
    }
    return [{ [sort]: order } as TOrder, ...defaultOrder];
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
