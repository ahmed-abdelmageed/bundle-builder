import { useReducer, useState } from 'react'
import { BuilderStep } from './components/BuilderStep'
import { ReviewPanel } from './components/ReviewPanel'
import { reducer } from './lib/bundle'
import { loadSystem } from './lib/storage'
import type { Catalog } from './types'

export default function App({ catalog }: { catalog: Catalog }) {
  const [state, dispatch] = useReducer(
    reducer,
    catalog,
    (c) => loadSystem(c) ?? c.initialState,
  )
  const [focusStep, setFocusStep] = useState<string | null>(null)

  const goToStep = (stepId: string) => {
    setFocusStep(stepId)
    dispatch({ type: 'openStep', stepId })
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
            shouldFocus={focusStep === step.id}
          />
        ))}
      </div>
      <ReviewPanel catalog={catalog} state={state} dispatch={dispatch} />
    </main>
  )
}
