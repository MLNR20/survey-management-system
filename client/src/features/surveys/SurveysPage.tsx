import { CrudView } from '../../components/crud/CrudView.tsx'
import type { DataTableColumn } from '../../components/crud/DataTable.tsx'
import type { FieldConfig } from '../../components/crud/EntityForm.tsx'
import { createResource } from '../../lib/resource.ts'
import { AnswerLink } from './AnswerLink.tsx'
import { ExportLink } from './ExportLink.tsx'
import { surveySchema, type Survey, type SurveyInput } from './survey.ts'

// Module scope keeps these referentially stable, which TanStack Table requires.
const resource = createResource<Survey, SurveyInput>('/surveys')

const columns: DataTableColumn<Survey>[] = [
  { accessorKey: 'title', header: 'Title' },
  {
    accessorKey: 'subheader',
    header: 'Subheader',
    cell: ({ row }) => row.original.subheader || '—',
  },
  {
    id: 'questions',
    header: 'Questions',
    accessorFn: (row) => row.questionCount ?? 0,
    // The server cannot order by a count that leaves out soft-deleted questions.
    enableSorting: false,
  },
  {
    accessorKey: 'isActive',
    header: 'Active',
    cell: ({ row }) => (row.original.isActive ? 'Yes' : 'No'),
  },
  {
    id: 'link',
    header: 'Answer link',
    cell: ({ row }) => <AnswerLink survey={row.original} />,
    enableSorting: false,
  },
  {
    id: 'export',
    header: 'Responses',
    cell: ({ row }) => <ExportLink surveyId={row.original.id} />,
    enableSorting: false,
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
  },
]

const fields: FieldConfig<SurveyInput>[] = [
  { name: 'title', label: 'Title' },
  { name: 'subheader', label: 'Subheader', type: 'textarea' },
  { name: 'isActive', label: 'Active', type: 'checkbox' },
]

const createDefaults: Partial<SurveyInput> = { isActive: true }

export function SurveysPage() {
  return (
    <CrudView
      title="Surveys"
      subheader="Create and manage your surveys."
      noun="survey"
      resource={resource}
      columns={columns}
      fields={fields}
      schema={surveySchema}
      createDefaults={createDefaults}
    />
  )
}
