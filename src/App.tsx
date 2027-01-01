import { useMemo, useReducer, useRef } from 'react'
import { flushSync } from 'react-dom'
import { BuilderStep } from './components/builder/BuilderStep'
import { ReviewPanel } from './components/review/ReviewPanel'
import { createReducer } from './lib/reducer'
import { loadSystem } from './lib/storage'
import type { Catalog } from './types'

export default function App({ catalog }: { catalog: Catalog }) {
  const reducer = useMemo(() => createReducer(catalog), [catalog])
  const [state, dispatch] = useReducer(reducer, catalog, (c) => loadSystem(c) ?? c.initialState)
  const toggles = useRef(new Map<string, HTMLButtonElement | null>())

  const goToStep = (stepId: string) => {
    // open the step before scrolling to it
    flushSync(() => dispatch({ type: 'openStep', stepId }))
    const toggle = toggles.current.get(stepId)
    toggle?.focus({ preventScroll: true })
    toggle?.closest('section')?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <main className="layout">
      <h1 className="page-title">Let’s get started!</h1>
      <div className="builder">
        {catalog.steps.map((step, index) => (
          <BuilderStep
            key={step.id}
            catalog={catalog}
            step={step}
            index={index}
            state={state}
            dispatch={dispatch}
            onNext={goToStep}
            toggleRef={(element) => {
              toggles.current.set(step.id, element)
            }}
          />
        ))}
      </div>
      <ReviewPanel catalog={catalog} state={state} dispatch={dispatch} />
    </main>
  )
}
