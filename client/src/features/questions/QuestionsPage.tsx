import { CrudView } from '../../components/crud/CrudView.tsx'
import type { DataTableColumn } from '../../components/crud/DataTable.tsx'
import type { FieldConfig } from '../../components/crud/EntityForm.tsx'
import { createResource } from '../../lib/resource.ts'
import {
  CATEGORY_LABELS,
  QUESTION_CATEGORIES,
  questionSchema,
  type Question,
  type QuestionInput,
} from './question.ts'

// Module scope keeps these referentially stable, which TanStack Table requires.
const resource = createResource<Question, QuestionInput>('/questions')

const columns: DataTableColumn<Question>[] = [
  { accessorKey: 'title', header: 'Title' },
  { accessorKey: 'surveyId', header: 'Survey' },
  { accessorKey: 'position', header: 'Position' },
  {
    accessorKey: 'category',
    header: 'Category',
    cell: ({ row }) => CATEGORY_LABELS[row.original.category] ?? row.original.category,
  },
  {
    accessorKey: 'required',
    header: 'Required',
    cell: ({ row }) => (row.original.required ? 'Yes' : 'No'),
  },
]

const fields: FieldConfig<QuestionInput>[] = [
  { name: 'title', label: 'Title', type: 'textarea' },
  { name: 'surveyId', label: 'Survey ID', type: 'number' },
  {
    name: 'category',
    label: 'Category',
    type: 'select',
    options: QUESTION_CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] })),
  },
  { name: 'required', label: 'Required', type: 'checkbox' },
  { name: 'position', label: 'Position', type: 'number', placeholder: '0' },
]

export function QuestionsPage() {
  return (
    <CrudView
      title="Questions"
      noun="question"
      resource={resource}
      columns={columns}
      fields={fields}
      schema={questionSchema}
    />
  )
}
