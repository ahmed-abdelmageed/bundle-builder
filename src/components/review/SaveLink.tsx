import { useEffect, useState } from 'react'
import { saveSystem } from '../../lib/storage'
import type { BuilderState } from '../../types'

const RESET_MS = 3000

const LABELS = {
  idle: 'Save my system for later',
  saved: 'Saved! It will be here when you return',
  failed: 'Couldn’t save in this browser',
}

export function SaveLink({ state }: { state: BuilderState }) {
  const [status, setStatus] = useState<keyof typeof LABELS>('idle')

  useEffect(() => {
    if (status === 'idle') return
    const timer = setTimeout(() => setStatus('idle'), RESET_MS)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <div className="save">
      <button type="button" onClick={() => setStatus(saveSystem(state) ? 'saved' : 'failed')}>
        {LABELS[status]}
      </button>
      <span className="visually-hidden" role="status" aria-label="Save status">
        {status === 'idle' ? '' : LABELS[status]}
      </span>
    </div>
  )
}
