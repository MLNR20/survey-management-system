import { CrudView } from '../../components/crud/CrudView.tsx'
import type { DataTableColumn } from '../../components/crud/DataTable.tsx'
import type { FieldConfig } from '../../components/crud/EntityForm.tsx'
import { createResource } from '../../lib/resource.ts'
import { surveySchema, type Survey, type SurveyInput } from './survey.ts'

// Module scope keeps these referentially stable, which TanStack Table requires.
const resource = createResource<Survey, SurveyInput>('/surveys')

const columns: DataTableColumn<Survey>[] = [
  { accessorKey: 'title', header: 'Title' },
  {
    accessorKey: 'description',
    header: 'Description',
    cell: ({ row }) => row.original.description || '—',
  },
  {
    id: 'questions',
    header: 'Questions',
    accessorFn: (row) => row.questionCount ?? row.questions?.length ?? 0,
  },
  {
    accessorKey: 'isActive',
    header: 'Active',
    cell: ({ row }) => (row.original.isActive ? 'Yes' : 'No'),
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
  },
]

const fields: FieldConfig<SurveyInput>[] = [
  { name: 'title', label: 'Title' },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'isActive', label: 'Active', type: 'checkbox' },
]

const createDefaults: Partial<SurveyInput> = { isActive: true }

export function SurveysPage() {
  return (
    <CrudView
      title="Surveys"
      noun="survey"
      resource={resource}
      columns={columns}
      fields={fields}
      schema={surveySchema}
      createDefaults={createDefaults}
    />
  )
}
