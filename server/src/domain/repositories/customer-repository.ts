import type { Customer, NewCustomer } from "../entities/customer.js";
import type { CrudRepository } from "./crud-repository.js";

export interface CustomerRepository extends CrudRepository<Customer, NewCustomer> {}
