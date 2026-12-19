import { useEffect, useState } from 'react'
import { DetailList } from '../../components/DetailList'
import { PageLayout } from '../../components/PageLayout'
import { getErrorMessage } from '../../lib/resource.ts'
import { US_STATES } from '../../lib/us-states.ts'
import type { Customer } from './customer.ts'
import { customerResource } from './customer-resource.ts'

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; customer: Customer }

const formatDate = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })

const stateLabel = (code: string) => {
  const name = US_STATES.find((s) => s.value === code)?.label
  return name ? `${name} (${code})` : code
}

/** Read-only view of one customer, loaded by id. Render it with `key={id}` so each id starts fresh. */
export function CustomerDetailsPage({ id, onBack }: { id: number; onBack: () => void }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    customerResource
      .get(id)
      .then((customer) => {
        if (!cancelled) setState({ status: 'ready', customer })
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ status: 'error', message: getErrorMessage(e) })
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const customer = state.status === 'ready' ? state.customer : null

  return (
    <PageLayout
      title="Customer details"
      subheader={customer ? `${customer.firstName} ${customer.lastName}` : 'Everything we know about this customer.'}
    >
      <div>
        <button
          type="button"
          onClick={onBack}
          className="rounded-md border border-slate-300 px-3 py-1 text-sm transition-colors hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          ← Back to customers
        </button>
      </div>

      {state.status === 'loading' && <p className="text-sm text-slate-500">Loading…</p>}

      {state.status === 'error' && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {state.message}
        </p>
      )}

      {customer && (
        <DetailList
          items={[
            { label: 'First name', value: customer.firstName },
            { label: 'Last name', value: customer.lastName },
            { label: 'ZIP code', value: customer.zipCode },
            { label: 'State', value: stateLabel(customer.state) },
            { label: 'Status', value: customer.isActive ? 'Active' : 'Inactive' },
            { label: 'Customer ID', value: customer.id },
            { label: 'Date created', value: formatDate(customer.createdAt) },
            { label: 'Date updated', value: formatDate(customer.updatedAt) },
          ]}
        />
      )}
    </PageLayout>
  )
}
