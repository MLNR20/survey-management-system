import { NotFoundError } from "../../domain/errors.js";
import type { CrudRepository } from "../../domain/repositories/crud-repository.js";

/** Application-level contract the presentation layer depends on. */
export interface CrudService<TEntity extends { id: number }, TCreate, TUpdate = TCreate> {
  list(): Promise<TEntity[]>;
  get(id: number): Promise<TEntity>;
  create(input: TCreate): Promise<TEntity>;
  update(id: number, input: TUpdate): Promise<TEntity>;
  remove(id: number): Promise<void>;
}

/** Generic implementation: delegates to a repository and maps missing ids to NotFoundError. */
export class CrudServiceImpl<TEntity extends { id: number }, TCreate, TUpdate = TCreate>
  implements CrudService<TEntity, TCreate, TUpdate>
{
  constructor(
    protected readonly repository: CrudRepository<TEntity, TCreate, TUpdate>,
    private readonly entityName: string,
  ) {}

  list(): Promise<TEntity[]> {
    return this.repository.findAll();
  }

  async get(id: number): Promise<TEntity> {
    const entity = await this.repository.findById(id);
    if (!entity) throw new NotFoundError(`${this.entityName} ${id} not found`);
    return entity;
  }

  create(input: TCreate): Promise<TEntity> {
    return this.repository.create(input);
  }

  async update(id: number, input: TUpdate): Promise<TEntity> {
    await this.get(id);
    return this.repository.update(id, input);
  }

  async remove(id: number): Promise<void> {
    await this.get(id);
    await this.repository.delete(id);
  }
}
