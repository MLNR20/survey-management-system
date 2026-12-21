export type SortOrder = "asc" | "desc";

export interface PageQuery {
  /** Words to look for; blank matches everything. */
  search: string;
  /** Field to sort by; blank keeps the model's own order. */
  sort: string;
  order: SortOrder;
  skip: number;
  take: number;
}

export interface PageResult<T> {
  items: T[];
  /** How many records match, across every page. */
  total: number;
}

/** Port: reads one page of the records of one model, whichever model that is. */
export interface PageRepository<T> {
  findPage(query: PageQuery): Promise<PageResult<T>>;
}
