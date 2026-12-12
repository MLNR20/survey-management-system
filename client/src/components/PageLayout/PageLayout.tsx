import type { ReactNode } from 'react'
import { PageHeader } from '../PageHeader'

export interface PageLayoutProps {
  title: string
  subheader?: string
  children: ReactNode
  className?: string
}

/** Frame shared by every page beside the sidebar: a white card with the heading and content. */
export function PageLayout({ title, subheader, children, className = '' }: PageLayoutProps) {
  return (
    <section
      className={`flex flex-col gap-6 rounded-xl border border-slate-200 bg-white p-6 text-start shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      <PageHeader title={title} subheader={subheader} />
      {children}
    </section>
  )
}

export default PageLayout
