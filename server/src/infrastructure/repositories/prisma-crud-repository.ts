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

/** The slices of a delegate whose model also has an `isActive` flag. */
export interface PrismaSoftDeleteDelegate<TEntity, TCreate, TUpdate>
  extends PrismaCreateDelegate<TEntity, TCreate> {
  findUnique(args: { where: { id: number; isActive: true } }): Promise<TEntity | null>;
  findMany(args: { where: { isActive: true }; orderBy?: { id: "asc" | "desc" } }): Promise<TEntity[]>;
  update(args: {
    where: { id: number; isActive: true };
    data: TUpdate | { isActive: false };
  }): Promise<TEntity>;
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

/**
 * Adapts a delegate so `delete` only clears `isActive`, and rows deleted that way
 * are invisible to every later read, update and delete.
 */
const softDeleting = <TEntity, TCreate, TUpdate>(
  delegate: PrismaSoftDeleteDelegate<TEntity, TCreate, TUpdate>,
): PrismaCrudDelegate<TEntity, TCreate, TUpdate> => ({
  create: (args) => delegate.create(args),
  findUnique: ({ where }) => delegate.findUnique({ where: { ...where, isActive: true } }),
  findMany: (args) => delegate.findMany({ ...args, where: { isActive: true } }),
  update: ({ where, data }) => delegate.update({ where: { ...where, isActive: true }, data }),
  delete: ({ where }) =>
    delegate.update({ where: { ...where, isActive: true }, data: { isActive: false } }),
});

/** CrudRepository that keeps deleted rows in the database, flagged `isActive: false`. */
export class PrismaSoftDeleteRepository<
  TEntity extends { id: number },
  TCreate,
  TUpdate = TCreate,
> extends PrismaCrudRepository<TEntity, TCreate, TUpdate> {
  constructor(delegate: PrismaSoftDeleteDelegate<TEntity, TCreate, TUpdate>) {
    super(softDeleting(delegate));
  }
}
