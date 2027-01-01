import { useRef, type Dispatch } from 'react'
import { reviewLines } from '../../lib/bundle'
import { assetUrl } from '../../lib/format'
import type { Action } from '../../lib/reducer'
import type { BuilderState, Catalog } from '../../types'
import { Price } from '../shared/Price'
import { OrderSummary } from './OrderSummary'
import { PlanLine } from './PlanLine'
import { ProductLine } from './ProductLine'

interface Props {
  catalog: Catalog
  state: BuilderState
  dispatch: Dispatch<Action>
}

export function ReviewPanel({ catalog, state, dispatch }: Props) {
  const { currency, shipping } = catalog
  const lines = reviewLines(catalog, state)
  const titleRef = useRef<HTMLHeadingElement>(null)

  const setQuantity = (productId: string, lineId: string, quantity: number) => {
    dispatch({ type: 'setQuantity', productId, lineId, quantity })
    // the line is removed at 0, so move focus to the title
    if (quantity === 0) titleRef.current?.focus({ preventScroll: true })
  }

  return (
    <aside className="review" aria-labelledby="review-title">
      <p className="eyebrow">Review</p>
      <div className="review__inner">
        <div className="review__main">
          <header className="review__header">
            <h2 id="review-title" ref={titleRef} tabIndex={-1}>
              Your security system
            </h2>
            <p>
              Review your personalized protection system designed to keep what matters most safe.
            </p>
          </header>

          {catalog.reviewGroups.map((group) => {
            const groupLines = lines.filter((line) => line.product.reviewGroup === group.id)
            if (groupLines.length === 0) return null
            return (
              <section key={group.id} className="review__group" data-group={group.id}>
                <h3>{group.title}</h3>
                <ul>
                  {groupLines.map((line) =>
                    line.product.kind === 'plan' ? (
                      <PlanLine key={line.id} line={line} currency={currency} />
                    ) : (
                      <ProductLine
                        key={line.id}
                        line={line}
                        currency={currency}
                        onQuantityChange={(quantity) =>
                          setQuantity(line.product.id, line.id, quantity)
                        }
                      />
                    ),
                  )}
                </ul>
              </section>
            )
          })}

          <div className="review__group">
            <div className="line">
              <span className="line__thumb">
                <img src={assetUrl(shipping.icon)} alt="" />
              </span>
              <span className="line__name">{shipping.label}</span>
              <Price
                className="line__price"
                price={shipping.price}
                compareAtPrice={shipping.compareAtPrice}
                currency={currency}
              />
            </div>
          </div>
        </div>

        <OrderSummary catalog={catalog} lines={lines} state={state} />
      </div>
    </aside>
  )
}
