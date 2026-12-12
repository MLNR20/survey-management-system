import { NotFoundError } from "../../domain/errors.js";
import type { CountRepository } from "../../domain/repositories/count-repository.js";

export interface CountService {
  count(model: string): Promise<number>;
}

/** Counts any registered model by name, e.g. "customers". */
export class CountServiceImpl implements CountService {
  private readonly repositories: ReadonlyMap<string, CountRepository>;

  constructor(repositories: Record<string, CountRepository>) {
    // A Map, so that names like "constructor" are not found on a prototype.
    this.repositories = new Map(Object.entries(repositories));
  }

  async count(model: string): Promise<number> {
    const repository = this.repositories.get(model);
    if (!repository) throw new NotFoundError(`Nothing to count for "${model}"`);
    return repository.count();
  }
}
