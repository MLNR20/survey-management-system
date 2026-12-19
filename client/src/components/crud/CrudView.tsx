import { useMemo, useState } from 'react'
import type { RowData } from '@tanstack/react-table'
import type { ZodType } from 'zod'
import { useCrud } from '../../hooks/useCrud.ts'
import { getErrorMessage, type Entity, type Resource } from '../../lib/resource.ts'
import { PageLayout } from '../PageLayout'
import { DataTable, type DataTableColumn } from './DataTable.tsx'
import { EntityForm, type FieldConfig } from './EntityForm.tsx'
import { Modal } from './Modal.tsx'

interface CrudViewProps<T extends Entity & RowData, TInput extends object> {
  /** Page heading, e.g. "Customers". */
  title: string
  /** Text under the heading. */
  subheader?: string
  /** Singular name used in buttons and dialogs, e.g. "customer". */
  noun: string
  resource: Resource<T, TInput>
  columns: DataTableColumn<T>[]
  fields: FieldConfig<TInput>[]
  schema: ZodType<TInput>
  /** Starting values for the "Add" form, e.g. `{ isActive: true }`. */
  createDefaults?: Partial<TInput>
  /** Refetch the list after create/edit, for resources where saving one row changes others. */
  reloadOnSave?: boolean
  /**
   * Adds a "Soft delete" action that hides a row but keeps it on the server.
   * "Delete" still calls `resource.remove`.
   */
  softRemove?: (id: number) => Promise<void>
  /** Adds a "View" action. Keep the function referentially stable (e.g. `useCallback`). */
  onView?: (item: T) => void
}

type Mode =
  | { kind: 'closed' }
  | { kind: 'create' }
  | { kind: 'edit'; item: Entity }
  | { kind: 'delete'; item: Entity }
  | { kind: 'softDelete'; item: Entity }

/**
 * List + create + edit + delete for one resource. Pass a resource client,
 * table columns, form fields and a zod schema; everything else is wired here.
 */
export function CrudView<T extends Entity & RowData, TInput extends object>({
  title,
  subheader,
  noun,
  resource,
  columns,
  fields,
  schema,
  createDefaults,
  reloadOnSave,
  softRemove: softRemoveRequest,
  onView,
}: CrudViewProps<T, TInput>) {
  const { items, loading, error, reload, create, update, remove, softRemove } = useCrud(resource)
  const [mode, setMode] = useState<Mode>({ kind: 'closed' })
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const close = () => {
    setMode({ kind: 'closed' })
    setDeleteError(null)
  }

  const editing = mode.kind === 'edit' ? (items.find((i) => i.id === mode.item.id) ?? null) : null

  const handlers = useMemo(
    () => ({
      onEdit: (row: T) => setMode({ kind: 'edit', item: row }),
      onDelete: (row: T) => setMode({ kind: 'delete', item: row }),
      onSoftDelete: (row: T) => setMode({ kind: 'softDelete', item: row }),
    }),
    [],
  )

  const confirmDelete = async () => {
    if (mode.kind !== 'delete' && mode.kind !== 'softDelete') return
    setDeleting(true)
    setDeleteError(null)
    try {
      if (mode.kind === 'softDelete' && softRemoveRequest) await softRemove(mode.item.id, softRemoveRequest)
      else await remove(mode.item.id)
      close()
    } catch (e) {
      setDeleteError(getErrorMessage(e))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <PageLayout title={title} subheader={subheader}>

      {error && (
        <div role="alert" className="flex items-center justify-between rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          <span>{error}</span>
          <button type="button" onClick={reload} className="font-medium underline">
            Retry
          </button>
        </div>
      )}

      <DataTable
        data={items}
        columns={columns}
        loading={loading}
        emptyMessage={`No ${noun}s yet.`}
        searchPlaceholder={`Search ${noun}s…`}
        onView={onView}
        onEdit={handlers.onEdit}
        onSoftDelete={softRemoveRequest ? handlers.onSoftDelete : undefined}
        onDelete={handlers.onDelete}
        toolbar={
          <button
            type="button"
            onClick={() => setMode({ kind: 'create' })}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Add {noun}
          </button>
        }
      />

      <Modal open={mode.kind === 'create'} title={`Add ${noun}`} onClose={close}>
        <EntityForm
          fields={fields}
          schema={schema}
          initialValues={createDefaults}
          submitLabel="Create"
          onCancel={close}
          onSubmit={async (values) => {
            await create(values)
            if (reloadOnSave) reload()
            close()
          }}
        />
      </Modal>

      <Modal open={mode.kind === 'edit'} title={`Edit ${noun}`} onClose={close}>
        {editing && (
          <EntityForm
            key={editing.id}
            fields={fields}
            schema={schema}
            initialValues={editing as unknown as Partial<TInput>}
            submitLabel="Save changes"
            onCancel={close}
            onSubmit={async (values) => {
              await update(editing.id, values)
              if (reloadOnSave) reload()
              close()
            }}
          />
        )}
      </Modal>

      <Modal
        open={mode.kind === 'delete' || mode.kind === 'softDelete'}
        title={mode.kind === 'softDelete' ? `Soft delete ${noun}?` : `Delete ${noun}?`}
        onClose={close}
      >
        <p className="mb-4 text-sm">
          {mode.kind === 'softDelete'
            ? `The ${noun} is removed from the list but kept in the database.`
            : "This can't be undone."}
        </p>
        {deleteError && (
          <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {deleteError}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={close}
            disabled={deleting}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void confirmDelete()}
            disabled={deleting}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? 'Deleting…' : mode.kind === 'softDelete' ? 'Soft delete' : 'Delete'}
          </button>
        </div>
      </Modal>
    </PageLayout>
  )
}
