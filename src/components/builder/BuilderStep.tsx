import type { Dispatch, Ref } from 'react'
import { selectedCount } from '../../lib/bundle'
import { assetUrl } from '../../lib/format'
import type { Action } from '../../lib/reducer'
import type { BuilderState, Catalog, Step } from '../../types'
import { CaretIcon } from '../shared/Icons'
import { ProductCard } from './ProductCard'

interface Props {
  catalog: Catalog
  step: Step
  index: number
  state: BuilderState
  dispatch: Dispatch<Action>
  onNext: (stepId: string) => void
  toggleRef: Ref<HTMLButtonElement>
}

export function BuilderStep({
  catalog,
  step,
  index,
  state,
  dispatch,
  onNext,
  toggleRef,
}: Props) {
  const open = state.openStep === step.id
  const count = selectedCount(catalog, state, step.id)
  const next = catalog.steps[index + 1]

  return (
    <section className="step" data-open={open || undefined}>
      <p className="eyebrow">
        Step {index + 1} of {catalog.steps.length}
      </p>
      <div className="step__content">
        <h2 className="step__heading">
          <button
            ref={toggleRef}
            type="button"
            className="step__toggle"
            aria-expanded={open}
            aria-controls={`step-${step.id}`}
            onClick={() => dispatch({ type: 'toggleStep', stepId: step.id })}
          >
            <span className="step__icon">
              <img src={assetUrl(step.icon)} alt="" />
            </span>
            <span className="step__title">{step.title}</span>
            <span className="step__count">{count} selected</span>
            <CaretIcon />
          </button>
        </h2>
        <div id={`step-${step.id}`} className="step__panel" hidden={!open}>
          <div className="cards">
            {catalog.products
              .filter((product) => product.step === step.id)
              .map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  state={state}
                  currency={catalog.currency}
                  dispatch={dispatch}
                />
              ))}
          </div>
          {next && (
            <button type="button" className="next-button" onClick={() => onNext(next.id)}>
              Next: {next.title}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
