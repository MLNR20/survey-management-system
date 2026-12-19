import { createResource } from '../../lib/resource.ts'
import type { Customer, CustomerInput } from './customer.ts'

export const customerResource = createResource<Customer, CustomerInput>('/customers')
