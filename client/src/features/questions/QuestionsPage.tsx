import { CrudView } from '../../components/crud/CrudView.tsx'
import type { DataTableColumn } from '../../components/crud/DataTable.tsx'
import type { FieldConfig } from '../../components/crud/EntityForm.tsx'
import { createResource } from '../../lib/resource.ts'
import {
  CATEGORY_LABELS,
  MAX_CHOICES,
  MIN_CHOICES,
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
    id: 'options',
    header: 'Choices',
    // A string accessor keeps the choices searchable and sortable.
    accessorFn: (question) => question.options.join(', '),
    cell: ({ row }) =>
      row.original.options.length === 0 ? (
        '—'
      ) : (
        <ol className="list-inside list-decimal">
          {row.original.options.map((option) => (
            <li key={option}>{option}</li>
          ))}
        </ol>
      ),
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
  {
    name: 'options',
    label: 'Choices',
    type: 'list',
    itemLabel: 'choice',
    minItems: MIN_CHOICES,
    maxItems: MAX_CHOICES,
    visibleWhen: (values) => values.category === 'MULTIPLE_CHOICE',
  },
  { name: 'required', label: 'Required', type: 'checkbox' },
  { name: 'position', label: 'Position', type: 'number', placeholder: '0' },
]

export function QuestionsPage() {
  return (
    <CrudView
      title="Questions"
      subheader="Manage the questions in your surveys."
      noun="question"
      resource={resource}
      columns={columns}
      fields={fields}
      schema={questionSchema}
      // Saving a question soft deletes the survey's previous one, so refetch the list.
      reloadOnSave
    />
  )
}
