import type { Customer, NewCustomer } from "../entities/customer.js";
import type { CrudRepository } from "./crud-repository.js";

/** `delete` is a soft delete: the customer is kept, but no longer returned. */
export interface CustomerRepository extends CrudRepository<Customer, NewCustomer> {}
