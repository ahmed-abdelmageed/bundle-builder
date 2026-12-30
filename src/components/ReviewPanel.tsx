import { useEffect, useRef, useState, type Dispatch } from 'react'
import { monthlyPayment, reviewLines, totals, type Action, type ReviewLine } from '../lib/bundle'
import { assetUrl, formatMoney } from '../lib/format'
import { saveSystem } from '../lib/storage'
import type { BuilderState, Catalog } from '../types'
import { Price } from './Price'
import { QuantityStepper } from './QuantityStepper'

interface Props {
  catalog: Catalog
  state: BuilderState
  dispatch: Dispatch<Action>
}

export function ReviewPanel({ catalog, state, dispatch }: Props) {
  const { currency, shipping } = catalog
  const lines = reviewLines(catalog, state)
  const { total, compareAt, savings } = totals(lines)
  const dialogRef = useRef<HTMLDialogElement>(null)

  return (
    <aside className="review" aria-labelledby="review-title">
      <p className="eyebrow">Review</p>
      <div className="review__inner">
        <div className="review__main">
          <header className="review__header">
            <h2 id="review-title">Your security system</h2>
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
                  {groupLines.map((line) => (
                    <Line key={line.id} line={line} currency={currency} dispatch={dispatch} />
                  ))}
                </ul>
              </section>
            )
          })}

          <div className="review__group">
            <div className="line">
              <span className="line__thumb">
                <img className="line__icon" src={assetUrl(shipping.icon)} alt="" />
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

        <div className="review__summary">
          <div className="review__totals">
            <img
              className="guarantee"
              src={assetUrl('images/satisfaction-badge.png')}
              alt="100% Wyze satisfaction guarantee. Try worry-free for 30 days."
            />
            <div className="returns">
              <h3>30-day hassle-free returns</h3>
              <p>If you’re not totally in love with the product, we will refund you 100%.</p>
            </div>
            <div className="total">
              {total > 0 && (
                <span className="financing">
                  as low as {formatMoney(monthlyPayment(total, catalog.financing), currency)}/mo
                </span>
              )}
              <p className="total__row" role="status" aria-label="Bundle total">
                {savings > 0 && (
                  <s>
                    <span className="visually-hidden">Was </span>
                    {formatMoney(compareAt, currency)}
                  </s>
                )}
                <strong>{formatMoney(total, currency)}</strong>
              </p>
            </div>
          </div>
          <div className="review__actions">
            {savings > 0 && (
              <p className="savings">
                Congrats! You’re saving {formatMoney(savings, currency)} on your security bundle!
              </p>
            )}
            <button
              type="button"
              className="checkout"
              onClick={() => dialogRef.current?.showModal()}
            >
              Checkout
            </button>
          </div>
          <SaveLink state={state} />
        </div>
      </div>

      <dialog ref={dialogRef} className="dialog" aria-labelledby="checkout-title">
        <h2 id="checkout-title">Your system is ready</h2>
        <p>
          Your bundle comes to <strong>{formatMoney(total, currency)}</strong>. This is a prototype,
          so checkout stops here and nothing is charged.
        </p>
        <form method="dialog">
          <button className="checkout">Back to my system</button>
        </form>
      </dialog>
    </aside>
  )
}

function Line({
  line,
  currency,
  dispatch,
}: {
  line: ReviewLine
  currency: string
  dispatch: Dispatch<Action>
}) {
  const { product, variant, variantLabel } = line
  const isPlan = product.kind === 'plan'
  const price = (
    <Price
      className="line__price"
      price={line.price}
      compareAtPrice={line.compareAtPrice}
      suffix={product.priceSuffix}
      currency={currency}
    />
  )

  if (isPlan) {
    const accent = product.nameAccent ?? ''
    return (
      <li className="line line--plan">
        <span className="plan-name">
          <img src={assetUrl(product.image)} alt="" />
          <span>
            {product.name.slice(0, product.name.length - accent.length)}
            <em>{accent}</em>
          </span>
        </span>
        {price}
      </li>
    )
  }

  return (
    <li className="line">
      <span className="line__thumb">
        <img
          className={`line__image line__image--${product.id}`}
          src={assetUrl(variant?.thumbnail ?? product.image)}
          alt=""
        />
      </span>
      <span className="line__name">
        {product.name}
        {product.reviewNote && ` ${product.reviewNote}`}
        {variantLabel && <span className="line__variant"> {variantLabel}</span>}
      </span>
      <QuantityStepper
        product={product}
        label={variant ? `${product.name}, ${variant.label}` : product.name}
        tone="review"
        quantity={line.quantity}
        onChange={(quantity) =>
          dispatch({ type: 'setQuantity', product, lineId: line.id, quantity })
        }
      />
      {price}
    </li>
  )
}

const SAVE_LABELS = {
  idle: 'Save my system for later',
  saved: 'Saved! It will be here when you return',
  failed: 'Couldn’t save in this browser',
}

function SaveLink({ state }: { state: BuilderState }) {
  const [status, setStatus] = useState<keyof typeof SAVE_LABELS>('idle')

  useEffect(() => {
    if (status === 'idle') return
    const timer = setTimeout(() => setStatus('idle'), 3000)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <div className="save">
      <button type="button" onClick={() => setStatus(saveSystem(state) ? 'saved' : 'failed')}>
        {SAVE_LABELS[status]}
      </button>
      <span className="visually-hidden" role="status" aria-label="Save status">
        {status === 'idle' ? '' : SAVE_LABELS[status]}
      </span>
    </div>
  )
}
