import type { Customer, NewCustomer } from "../../domain/entities/customer.js";
import type { CustomerRepository } from "../../domain/repositories/customer-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import { PrismaCrudRepository } from "./prisma-crud-repository.js";

export class PrismaCustomerRepository
  extends PrismaCrudRepository<Customer, NewCustomer>
  implements CustomerRepository
{
  constructor(db: PrismaClient) {
    super(db.customer);
  }
}
