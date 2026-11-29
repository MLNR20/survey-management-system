import type { Customer, NewCustomer } from "../../domain/entities/customer.js";
import type { CustomerRepository } from "../../domain/repositories/customer-repository.js";
import { CrudServiceImpl, type CrudService } from "./crud-service.js";

export type CustomerService = CrudService<Customer, NewCustomer>;

export class CustomerServiceImpl extends CrudServiceImpl<Customer, NewCustomer> implements CustomerService {
  constructor(customers: CustomerRepository) {
    super(customers, "Customer");
  }
}
