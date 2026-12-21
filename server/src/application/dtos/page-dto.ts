export interface PageRequestDto {
  /** Starts at 1. */
  page: number;
  pageSize: number;
  search: string;
}

/** One page of any kind of record. */
export interface PageDto<T> {
  items: T[];
  page: number;
  pageSize: number;
  /** Matching records across every page. */
  total: number;
  /** 0 when nothing matches. */
  totalPages: number;
}
