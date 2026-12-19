import { useMemo, useState, type ReactNode } from 'react'
import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from '@tanstack/react-table'

// Features must be created once at module scope (TanStack Table v9).
const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
})

export type DataTableColumn<T extends RowData> = ColumnDef<typeof features, T>

interface DataTableProps<T extends RowData & { id: number }> {
  data: T[]
  columns: DataTableColumn<T>[]
  loading?: boolean
  /** Shown instead of the rows when `data` is empty. */
  emptyMessage?: string
  /** Show the search box. Defaults to true. */
  searchable?: boolean
  searchPlaceholder?: string
  pageSize?: number
  /** Adds an Actions column when any handler is given. */
  onView?: (row: T) => void
  onEdit?: (row: T) => void
  onSoftDelete?: (row: T) => void
  onDelete?: (row: T) => void
  /** Extra controls rendered beside the search box, e.g. an "Add" button. */
  toolbar?: ReactNode
}

const PAGE_SIZES = [5, 10, 25, 50]

const buttonClass =
  'rounded-md border border-slate-300 px-3 py-1 text-sm transition-colors hover:bg-slate-100 ' +
  'disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800'

export function DataTable<T extends RowData & { id: number }>({
  data,
  columns,
  loading = false,
  emptyMessage = 'No records found.',
  searchable = true,
  searchPlaceholder = 'Search…',
  pageSize = 10,
  onView,
  onEdit,
  onSoftDelete,
  onDelete,
  toolbar,
}: DataTableProps<T>) {
  const [globalFilter, setGlobalFilter] = useState('')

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
    globalFilterFn: 'includesString',
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    initialState: { pagination: { pageIndex: 0, pageSize } },
  })

  const rows = table.getRowModel().rows
  const { pageIndex, pageSize: currentPageSize } = table.state.pagination
  const total = table.getFilteredRowModel().rows.length
  const from = total === 0 ? 0 : pageIndex * currentPageSize + 1
  const to = Math.min((pageIndex + 1) * currentPageSize, total)

  return (
    <div className="flex flex-col gap-3">
      {(searchable || toolbar) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {searchable ? (
            <input
              type="search"
              value={globalFilter}
              onChange={(e) => {
                setGlobalFilter(e.target.value)
                table.setPageIndex(0)
              }}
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
              value={currentPageSize}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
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
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </button>
          <span>
            Page {pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
          </span>
          <button
            type="button"
            className={buttonClass}
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
