/**
 * Port: generic CRUD contract for any entity keyed by a numeric id.
 * TEntity = persisted shape, TCreate = payload to create, TUpdate = payload to replace.
 */
export interface CrudRepository<TEntity extends { id: number }, TCreate, TUpdate = TCreate> {
  findAll(): Promise<TEntity[]>;
  findById(id: number): Promise<TEntity | null>;
  create(data: TCreate): Promise<TEntity>;
  update(id: number, data: TUpdate): Promise<TEntity>;
  delete(id: number): Promise<void>;
}
