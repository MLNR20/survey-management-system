import type { CrudRepository } from "../../domain/repositories/crud-repository.js";

/**
 * The slice of a Prisma model delegate (e.g. `prisma.customer`) that the generic
 * repository relies on. Any model with an integer `id` satisfies it.
 */
export interface PrismaCrudDelegate<TEntity, TCreate, TUpdate> {
  findMany(args?: { orderBy?: { id: "asc" | "desc" } }): Promise<TEntity[]>;
  findUnique(args: { where: { id: number } }): Promise<TEntity | null>;
  create(args: { data: TCreate }): Promise<TEntity>;
  update(args: { where: { id: number }; data: TUpdate }): Promise<TEntity>;
  delete(args: { where: { id: number } }): Promise<unknown>;
}

/** Reusable Prisma implementation of CrudRepository; extend it for entity-specific queries. */
export class PrismaCrudRepository<TEntity extends { id: number }, TCreate, TUpdate = TCreate>
  implements CrudRepository<TEntity, TCreate, TUpdate>
{
  constructor(protected readonly delegate: PrismaCrudDelegate<TEntity, TCreate, TUpdate>) {}

  findAll(): Promise<TEntity[]> {
    return this.delegate.findMany({ orderBy: { id: "asc" } });
  }

  findById(id: number): Promise<TEntity | null> {
    return this.delegate.findUnique({ where: { id } });
  }

  create(data: TCreate): Promise<TEntity> {
    return this.delegate.create({ data });
  }

  update(id: number, data: TUpdate): Promise<TEntity> {
    return this.delegate.update({ where: { id }, data });
  }

  async delete(id: number): Promise<void> {
    await this.delegate.delete({ where: { id } });
  }
}
