import type {
  CreateRepository,
  CrudRepository,
  FindRepository,
} from "../../domain/repositories/crud-repository.js";

/**
 * The slices of a Prisma model delegate (e.g. `prisma.customer`) that the generic
 * repositories rely on. Any model with an integer `id` satisfies them.
 */
export interface PrismaCreateDelegate<TEntity, TCreate> {
  create(args: { data: TCreate }): Promise<TEntity>;
}

export interface PrismaFindDelegate<TEntity, TCreate>
  extends PrismaCreateDelegate<TEntity, TCreate> {
  findUnique(args: { where: { id: number } }): Promise<TEntity | null>;
}

export interface PrismaCrudDelegate<TEntity, TCreate, TUpdate, TListItem = TEntity>
  extends PrismaFindDelegate<TEntity, TCreate> {
  findMany(args?: { orderBy?: { id: "asc" | "desc" } }): Promise<TListItem[]>;
  update(args: { where: { id: number }; data: TUpdate }): Promise<TListItem>;
  delete(args: { where: { id: number } }): Promise<unknown>;
}

/** Reusable Prisma implementation of CreateRepository. */
export class PrismaCreateRepository<
  TEntity extends { id: number },
  TCreate,
  TDelegate extends PrismaCreateDelegate<TEntity, TCreate> = PrismaCreateDelegate<TEntity, TCreate>,
> implements CreateRepository<TEntity, TCreate>
{
  constructor(protected readonly delegate: TDelegate) {}

  create(data: TCreate): Promise<TEntity> {
    return this.delegate.create({ data });
  }
}

/** Reusable Prisma implementation of FindRepository. */
export class PrismaFindRepository<
    TEntity extends { id: number },
    TCreate,
    TDelegate extends PrismaFindDelegate<TEntity, TCreate> = PrismaFindDelegate<TEntity, TCreate>,
  >
  extends PrismaCreateRepository<TEntity, TCreate, TDelegate>
  implements FindRepository<TEntity, TCreate>
{
  findById(id: number): Promise<TEntity | null> {
    return this.delegate.findUnique({ where: { id } });
  }
}

/** Reusable Prisma implementation of CrudRepository; extend it for entity-specific queries. */
export class PrismaCrudRepository<
    TEntity extends { id: number },
    TCreate,
    TUpdate = TCreate,
    TListItem = TEntity,
  >
  extends PrismaFindRepository<
    TEntity,
    TCreate,
    PrismaCrudDelegate<TEntity, TCreate, TUpdate, TListItem>
  >
  implements CrudRepository<TEntity, TCreate, TUpdate, TListItem>
{
  findAll(): Promise<TListItem[]> {
    return this.delegate.findMany({ orderBy: { id: "asc" } });
  }

  update(id: number, data: TUpdate): Promise<TListItem> {
    return this.delegate.update({ where: { id }, data });
  }

  async delete(id: number): Promise<void> {
    await this.delegate.delete({ where: { id } });
  }
}
