import type { BaseEntity } from "./base-entity.js";

export interface Role extends BaseEntity {
  name: string;
  description: string | null;
  /** True once soft-deleted. */
  isDeleted: boolean;
}

export interface RoleInput {
  name: string;
  description?: string | null;
}
