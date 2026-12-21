import type { SortOrder } from "../../domain/repositories/page-repository.js";

export interface PageRequestDto {
  /** Starts at 1. */
  page: number;
  pageSize: number;
  search: string;
  /** Blank for the model's own order. */
  sort: string;
  order: SortOrder;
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
