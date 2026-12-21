import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
  type SortingState,
  type Updater,
} from '@tanstack/react-table'
import type { PageQuery } from '../../lib/resource.ts'

// Features must be created once at module scope (TanStack Table v9).
// The server searches, sorts and pages; the table only keeps track of the sorted column.
const features = tableFeatures({ rowSortingFeature })

export type DataTableColumn<T extends RowData> = ColumnDef<typeof features, T>

interface DataTableProps<T extends RowData & { id: number }> {
  /** The rows of the current page only. */
  data: T[]
  query: PageQuery
  /** Matching rows across every page. */
  total: number
  totalPages: number
  /** Keep this referentially stable. A change without a `page` goes back to the first one. */
  onQueryChange: (changes: Partial<PageQuery>) => void
  columns: DataTableColumn<T>[]
  loading?: boolean
  /** Shown instead of the rows when `data` is empty. */
  emptyMessage?: string
  /** Show the search box. Defaults to true. */
  searchable?: boolean
  searchPlaceholder?: string
  /** Adds an Actions column when any handler is given. */
  onView?: (row: T) => void
  onEdit?: (row: T) => void
  onSoftDelete?: (row: T) => void
  onDelete?: (row: T) => void
  /** Extra controls rendered beside the search box, e.g. an "Add" button. */
  toolbar?: ReactNode
}

const PAGE_SIZES = [5, 10, 25, 50]
/** How long to wait after the last keystroke before searching. */
const SEARCH_DELAY_MS = 300

const buttonClass =
  'rounded-md border border-slate-300 px-3 py-1 text-sm transition-colors hover:bg-slate-100 ' +
  'disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800'

export function DataTable<T extends RowData & { id: number }>({
  data,
  query,
  total,
  totalPages,
  onQueryChange,
  columns,
  loading = false,
  emptyMessage = 'No records found.',
  searchable = true,
  searchPlaceholder = 'Search…',
  onView,
  onEdit,
  onSoftDelete,
  onDelete,
  toolbar,
}: DataTableProps<T>) {
  const { page, pageSize, search, sort, order } = query
  const [searchText, setSearchText] = useState(search)

  useEffect(() => {
    if (searchText === search) return
    const timer = setTimeout(() => onQueryChange({ search: searchText }), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [searchText, search, onQueryChange])

  const sorting: SortingState = sort ? [{ id: sort, desc: order === 'desc' }] : []
  const changeSorting = (updater: Updater<SortingState>) => {
    const next = typeof updater === 'function' ? updater(sorting) : updater
    const column = next[0]
    onQueryChange({ sort: column?.id, order: column ? (column.desc ? 'desc' : 'asc') : undefined })
  }

  const allColumns = useMemo<DataTableColumn<T>[]>(() => {
    if (!onView && !onEdit && !onSoftDelete && !onDelete) return columns
    const actions: DataTableColumn<T> = {
      id: 'actions',
      header: 'Actions',
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex gap-2">
          {onView && (
            <button type="button" className={buttonClass} onClick={() => onView(row.original)}>
              View
            </button>
          )}
          {onEdit && (
            <button type="button" className={buttonClass} onClick={() => onEdit(row.original)}>
              Edit
            </button>
          )}
          {onSoftDelete && (
            <button
              type="button"
              className={`${buttonClass} whitespace-nowrap text-amber-700 dark:text-amber-400`}
              onClick={() => onSoftDelete(row.original)}
            >
              Soft delete
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className={`${buttonClass} text-red-600 dark:text-red-400`}
              onClick={() => onDelete(row.original)}
            >
              Delete
            </button>
          )}
        </div>
      ),
    }
    return [...columns, actions]
  }, [columns, onView, onEdit, onSoftDelete, onDelete])

  const table = useTable({
    features,
    columns: allColumns,
    data,
    getRowId: (row) => String(row.id),
    manualSorting: true,
    enableMultiSort: false,
    state: { sorting },
    onSortingChange: changeSorting,
  })

  const rows = table.getRowModel().rows
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-col gap-3">
      {(searchable || toolbar) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {searchable ? (
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              maxLength={100}
              placeholder={searchPlaceholder}
              aria-label="Search"
              className="w-full max-w-xs rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
          ) : (
            <span />
          )}
          {toolbar}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted()
                  const canSort = header.column.getCanSort()
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined
                      }
                      className="px-4 py-3 text-left font-semibold"
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 font-semibold hover:text-indigo-600"
                        >
                          <table.FlexRender header={header} />
                          <span aria-hidden="true" className="w-3 text-xs">
                            {sorted === 'asc' ? '▲' : sorted === 'desc' ? '▼' : ''}
                          </span>
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={allColumns.length} className="px-4 py-8 text-center text-slate-500">
                  Loading…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={allColumns.length} className="px-4 py-8 text-center text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  {row.getAllCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
        <span>
          {from}–{to} of {total}
        </span>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2">
            Rows
            <select
              value={pageSize}
              onChange={(e) => onQueryChange({ pageSize: Number(e.target.value) })}
              className="rounded-md border border-slate-300 bg-transparent px-2 py-1 dark:border-slate-700"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className={buttonClass}
            onClick={() => onQueryChange({ page: page - 1 })}
            disabled={page <= 1}
          >
            Previous
          </button>
          <span>
            Page {page} of {Math.max(totalPages, 1)}
          </span>
          <button
            type="button"
            className={buttonClass}
            onClick={() => onQueryChange({ page: page + 1 })}
            disabled={page >= totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
