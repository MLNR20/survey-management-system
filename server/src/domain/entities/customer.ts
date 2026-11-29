import type { BaseEntity } from "./base-entity.js";

export interface Customer extends BaseEntity {
  firstName: string;
  lastName: string;
  zipCode: string;
  state: string;
}

export interface NewCustomer {
  firstName: string;
  lastName: string;
  zipCode: string;
  state: string;
}
