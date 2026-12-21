import { NotFoundError } from "../../domain/errors.js";
import type { PageRepository } from "../../domain/repositories/page-repository.js";
import type { PageDto, PageRequestDto } from "../dtos/page-dto.js";

export interface PaginationService {
  paginate(model: string, request: PageRequestDto): Promise<PageDto<unknown>>;
}

/** Makes a repository answer with DTOs instead of the records it reads. */
export const mapPage = <T, TDto>(
  repository: PageRepository<T>,
  toDto: (item: T) => TDto,
): PageRepository<TDto> => ({
  async findPage(query) {
    const { items, total } = await repository.findPage(query);
    return { items: items.map(toDto), total };
  },
});

/** Pages and searches any registered model by name, e.g. "customers". */
export class PaginationServiceImpl implements PaginationService {
  private readonly repositories: ReadonlyMap<string, PageRepository<unknown>>;

  constructor(repositories: Record<string, PageRepository<unknown>>) {
    // A Map, so that names like "constructor" are not found on a prototype.
    this.repositories = new Map(Object.entries(repositories));
  }

  async paginate(model: string, request: PageRequestDto): Promise<PageDto<unknown>> {
    const { page, pageSize, search, sort, order } = request;
    const repository = this.repositories.get(model);
    if (!repository) throw new NotFoundError(`Nothing to list for "${model}"`);

    const { items, total } = await repository.findPage({
      search,
      sort,
      order,
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { items, page, pageSize, total, totalPages: Math.ceil(total / pageSize) };
  }
}
