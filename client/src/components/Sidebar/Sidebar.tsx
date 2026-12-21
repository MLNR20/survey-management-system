import { useState, type ReactNode } from 'react'

export interface SidebarItem {
  /** Unique key for the item. */
  id: string
  label: string
  /** Any node, e.g. an inline SVG or an icon-library component. Shown when collapsed. */
  icon?: ReactNode
  /** Heading the item is listed under. Neighbouring items with the same one share it. */
  section?: string
  /** Renders the item as a link. Without it the item renders as a button. */
  href?: string
  onClick?: () => void
  /** Marks the current page (sets aria-current and highlight). */
  active?: boolean
  disabled?: boolean
}

export interface SidebarProps {
  items: SidebarItem[]
  /** Content above the nav, e.g. a logo. Receives the collapsed state. */
  header?: ReactNode | ((collapsed: boolean) => ReactNode)
  /** Content below the nav, e.g. a user menu. Receives the collapsed state. */
  footer?: ReactNode | ((collapsed: boolean) => ReactNode)
  /** Controlled collapsed state. Omit to let the sidebar manage it. */
  collapsed?: boolean
  /** Initial state when uncontrolled. */
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /** Accessible name for the nav landmark. */
  ariaLabel?: string
  className?: string
}

function ChevronIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-5 w-5 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`}
      aria-hidden="true"
    >
      <path d="M12 5l-5 5 5 5" />
    </svg>
  )
}

const itemBase =
  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'

function SidebarEntry({ item, collapsed }: { item: SidebarItem; collapsed: boolean }) {
  const state = item.active
    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
  const disabled = item.disabled ? 'pointer-events-none opacity-50' : ''
  const className = `${itemBase} ${state} ${disabled} ${collapsed ? 'justify-center' : ''}`

  const content = (
    <>
      {item.icon && <span className="grid h-5 w-5 shrink-0 place-items-center">{item.icon}</span>}
      <span className={collapsed ? 'sr-only' : 'truncate'}>{item.label}</span>
    </>
  )

  // `title` doubles as a tooltip while the labels are hidden.
  const title = collapsed ? item.label : undefined

  return item.href ? (
    <a
      href={item.href}
      title={title}
      aria-current={item.active ? 'page' : undefined}
      aria-disabled={item.disabled || undefined}
      tabIndex={item.disabled ? -1 : undefined}
      onClick={item.onClick}
      className={className}
    >
      {content}
    </a>
  ) : (
    <button
      type="button"
      title={title}
      aria-current={item.active ? 'page' : undefined}
      disabled={item.disabled}
      onClick={item.onClick}
      className={className}
    >
      {content}
    </button>
  )
}

/** Splits the items into runs that share a section, keeping their order. */
function groupBySection(items: SidebarItem[]) {
  const groups: { section?: string; items: SidebarItem[] }[] = []
  for (const item of items) {
    const last = groups[groups.length - 1]
    if (last && last.section === item.section) last.items.push(item)
    else groups.push({ section: item.section, items: [item] })
  }
  return groups
}

export function Sidebar({
  items,
  header,
  footer,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  ariaLabel = 'Main navigation',
  className = '',
}: SidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed)
  const isControlled = collapsedProp !== undefined
  const collapsed = isControlled ? collapsedProp : internalCollapsed

  const toggle = () => {
    const next = !collapsed
    if (!isControlled) setInternalCollapsed(next)
    onCollapsedChange?.(next)
  }

  const slot = (content: SidebarProps['header']) =>
    typeof content === 'function' ? content(collapsed) : content

  return (
    <aside
      className={
        'flex h-full flex-col border-r border-slate-200 bg-white transition-[width] duration-300 ' +
        'dark:border-slate-800 dark:bg-slate-900 ' +
        `${collapsed ? 'w-16' : 'w-64'} ${className}`
      }
    >
      <div className={`flex h-14 items-center gap-2 px-3 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && <div className="min-w-0 flex-1 truncate">{slot(header)}</div>}
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <ChevronIcon collapsed={collapsed} />
        </button>
      </div>

      <nav aria-label={ariaLabel} className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-2">
        {groupBySection(items).map(({ section, items: sectionItems }, index) => (
          <div key={sectionItems[0].id} className={index > 0 ? 'mt-4' : ''}>
            {/* The list carries the name, so the visible heading is hidden from screen readers. */}
            {section &&
              (collapsed ? (
                <div aria-hidden="true" className="mx-2 mb-4 border-t border-slate-200 dark:border-slate-800" />
              ) : (
                <div
                  aria-hidden="true"
                  className="truncate px-3 pb-1 text-left text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500"
                >
                  {section}
                </div>
              ))}
            <ul aria-label={section} className="flex flex-col gap-1">
              {sectionItems.map((item) => (
                <li key={item.id}>
                  <SidebarEntry item={item} collapsed={collapsed} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {footer && (
        <div className="overflow-hidden border-t border-slate-200 p-3 dark:border-slate-800">
          {slot(footer)}
        </div>
      )}
    </aside>
  )
}

export default Sidebar
