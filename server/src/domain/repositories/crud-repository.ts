/**
 * Ports: generic contracts for any entity keyed by a numeric id, layered so a
 * repository only exposes the operations it needs.
 *
 *   CreateRepository -> FindRepository -> CrudRepository
 *
 * TEntity = persisted shape, TCreate = payload to create, TUpdate = payload to replace,
 * TListItem = shape returned by findAll and update (when it differs from TEntity).
 */
export interface CreateRepository<TEntity extends { id: number }, TCreate> {
  create(data: TCreate): Promise<TEntity>;
}

export interface FindRepository<TEntity extends { id: number }, TCreate>
  extends CreateRepository<TEntity, TCreate> {
  findById(id: number): Promise<TEntity | null>;
}

export interface CrudRepository<
  TEntity extends { id: number },
  TCreate,
  TUpdate = TCreate,
  TListItem = TEntity,
> extends FindRepository<TEntity, TCreate> {
  findAll(): Promise<TListItem[]>;
  update(id: number, data: TUpdate): Promise<TListItem>;
  delete(id: number): Promise<void>;
}
