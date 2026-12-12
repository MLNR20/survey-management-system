import type { ReactNode } from 'react'
import { PageHeader } from '../PageHeader'

export interface PageLayoutProps {
  title: string
  subheader?: string
  children: ReactNode
  className?: string
}

/** Frame shared by every page beside the sidebar: padding, spacing and the heading. */
export function PageLayout({ title, subheader, children, className = '' }: PageLayoutProps) {
  return (
    <section className={`flex flex-col gap-6 p-6 text-start ${className}`}>
      <PageHeader title={title} subheader={subheader} />
      {children}
    </section>
  )
}

export default PageLayout
