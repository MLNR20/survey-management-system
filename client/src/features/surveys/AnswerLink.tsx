import { useState } from 'react'
import type { Survey } from './survey.ts'

const action = 'text-sm font-medium text-indigo-600 hover:underline'

/** Opens or copies the link that lets anyone answer an active survey. */
export function AnswerLink({ survey }: { survey: Survey }) {
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null)

  if (!survey.isActive) return <span className="text-slate-400">Closed</span>

  const path = `/?survey=${survey.publicId}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`)
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
  }

  return (
    <span className="flex gap-3 whitespace-nowrap">
      <a href={path} target="_blank" rel="noreferrer" className={action}>
        Open
      </a>
      <button type="button" onClick={() => void copy()} className={action}>
        {copied === 'yes' ? 'Copied' : copied === 'failed' ? 'Copy failed' : 'Copy link'}
      </button>
    </span>
  )
}
