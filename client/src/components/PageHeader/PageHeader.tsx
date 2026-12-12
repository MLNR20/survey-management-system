export interface PageHeaderProps {
  title: string
  /** Supporting text under the title. */
  subheader?: string
  className?: string
}

/** Page heading: a bold title with an optional line of text under it. */
export function PageHeader({ title, subheader, className = '' }: PageHeaderProps) {
  return (
    <header className={`flex flex-col gap-3 text-start ${className}`}>
      {/* `!` beats the unlayered h1 rules in index.css. */}
      <h1 className="!m-0 !text-2xl !font-bold !tracking-normal">{title}</h1>
      {subheader && <p className="text-base text-slate-500 dark:text-slate-400">{subheader}</p>}
    </header>
  )
}

export default PageHeader
