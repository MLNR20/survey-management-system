import type { CountRepository } from "../../domain/repositories/count-repository.js";

/** The slice of a Prisma model delegate (e.g. `prisma.customer`) needed to count its rows. */
export interface PrismaCountDelegate<TWhere> {
  count(args: { where?: TWhere }): PromiseLike<number>;
}

/**
 * Reusable CountRepository for any Prisma model. `where` limits the count to the rows the
 * model's list shows, e.g. `{ isDeleted: false }`.
 */
export class PrismaCountRepository<TWhere> implements CountRepository {
  constructor(
    private readonly delegate: PrismaCountDelegate<TWhere>,
    private readonly where?: TWhere,
  ) {}

  async count(): Promise<number> {
    return this.delegate.count({ where: this.where });
  }
}
