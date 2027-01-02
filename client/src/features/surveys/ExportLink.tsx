import { useState } from 'react'
import { api } from '../../lib/resource.ts'

/** Downloads a survey's responses as a CSV file. */
export function ExportLink({ surveyId }: { surveyId: number }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')

  // A plain link would not carry the access token, so the file is fetched first.
  async function download() {
    setState('busy')
    try {
      const { data } = await api.get<Blob>(`/surveys/${surveyId}/export`, { responseType: 'blob' })
      const url = URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url
      link.download = `survey-${surveyId}-responses.csv`
      link.click()
      URL.revokeObjectURL(url)
      setState('idle')
    } catch {
      setState('failed')
    }
  }

  return (
    <button
      type="button"
      onClick={() => void download()}
      disabled={state === 'busy'}
      className="text-sm font-medium whitespace-nowrap text-indigo-600 hover:underline disabled:opacity-50"
    >
      {state === 'busy' ? 'Exporting…' : state === 'failed' ? 'Failed, retry' : 'Export CSV'}
    </button>
  )
}
