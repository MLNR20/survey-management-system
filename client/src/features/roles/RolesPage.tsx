import { CrudView } from '../../components/crud/CrudView.tsx'
import type { DataTableColumn } from '../../components/crud/DataTable.tsx'
import type { FieldConfig } from '../../components/crud/EntityForm.tsx'
import { api, createResource } from '../../lib/resource.ts'
import { roleSchema, type Role, type RoleInput } from './role.ts'

// Module scope keeps these referentially stable, which TanStack Table requires.
// The API's DELETE /:id is a soft delete; permanent deletion has its own path.
const softDeleting = createResource<Role, RoleInput>('/roles')
const resource = {
  ...softDeleting,
  remove: async (id: number) => {
    await api.delete(`/roles/${id}/permanent`)
  },
}

const formatDate = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

const columns: DataTableColumn<Role>[] = [
  { accessorKey: 'name', header: 'Name' },
  { id: 'description', header: 'Description', accessorFn: (role) => role.description ?? '—' },
  // The accessors stay ISO strings, which sort in date order; only the cells are formatted.
  { accessorKey: 'updatedAt', header: 'Date updated', sortFn: 'basic', cell: ({ row }) => formatDate(row.original.updatedAt) },
  { accessorKey: 'createdAt', header: 'Date created', sortFn: 'basic', cell: ({ row }) => formatDate(row.original.createdAt) },
]

const fields: FieldConfig<RoleInput>[] = [
  { name: 'name', label: 'Name', placeholder: 'e.g. Administrator' },
  { name: 'description', label: 'Description', type: 'textarea' },
]

export function RolesPage() {
  return (
    <CrudView
      title="Roles"
      subheader="Create and manage roles."
      noun="role"
      resource={resource}
      columns={columns}
      fields={fields}
      schema={roleSchema}
      softRemove={softDeleting.remove}
    />
  )
}
