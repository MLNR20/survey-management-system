import { useCallback, useState } from 'react'
import { CrudView } from '../../components/crud/CrudView.tsx'
import type { DataTableColumn } from '../../components/crud/DataTable.tsx'
import type { FieldConfig } from '../../components/crud/EntityForm.tsx'
import { US_STATES } from '../../lib/us-states.ts'
import { customerSchema, type Customer, type CustomerInput } from './customer.ts'
import { CustomerDetailsPage } from './CustomerDetailsPage.tsx'
import { customerResource as resource } from './customer-resource.ts'

// Module scope keeps these referentially stable, which TanStack Table requires.
const columns: DataTableColumn<Customer>[] = [
  { accessorKey: 'firstName', header: 'First name' },
  { accessorKey: 'lastName', header: 'Last name' },
  { accessorKey: 'zipCode', header: 'ZIP code' },
  { accessorKey: 'state', header: 'State' },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
  },
]

const fields: FieldConfig<CustomerInput>[] = [
  { name: 'firstName', label: 'First name' },
  { name: 'lastName', label: 'Last name' },
  { name: 'zipCode', label: 'ZIP code', placeholder: '12345' },
  { name: 'state', label: 'State', type: 'select', options: US_STATES },
]

export function CustomersPage() {
  const [viewingId, setViewingId] = useState<number | null>(null)
  const viewCustomer = useCallback((customer: Customer) => setViewingId(customer.id), [])

  if (viewingId !== null) {
    return <CustomerDetailsPage key={viewingId} id={viewingId} onBack={() => setViewingId(null)} />
  }

  return (
    <CrudView
      title="Customers"
      subheader="Manage your customers."
      noun="customer"
      resource={resource}
      columns={columns}
      fields={fields}
      schema={customerSchema}
      onView={viewCustomer}
    />
  )
}
