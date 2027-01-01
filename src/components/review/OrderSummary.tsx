import { useRef } from 'react'
import { hasDevice, monthlyPayment, totals, type ReviewLine } from '../../lib/bundle'
import { assetUrl, formatMoney } from '../../lib/format'
import type { BuilderState, Catalog } from '../../types'
import { CheckoutDialog } from './CheckoutDialog'
import { SaveLink } from './SaveLink'

interface Props {
  catalog: Catalog
  lines: ReviewLine[]
  state: BuilderState
}

export function OrderSummary({ catalog, lines, state }: Props) {
  const { currency, financing } = catalog
  const { total, compareAt, savings } = totals(lines)
  const canCheckout = hasDevice(lines)
  const showSavings = canCheckout && savings > 0
  const dialogRef = useRef<HTMLDialogElement>(null)

  return (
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
          {canCheckout && (
            <span className="financing">
              as low as {formatMoney(monthlyPayment(total, financing), currency)}/mo
            </span>
          )}
          <p className="total__row" role="status" aria-label="Bundle total">
            {showSavings && (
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
        {showSavings && (
          <p className="savings">
            Congrats! You’re saving {formatMoney(savings, currency)} on your security bundle!
          </p>
        )}
        {!canCheckout && (
          <p className="review__hint">Add a camera or sensor to your system to check out.</p>
        )}
        <button
          type="button"
          className="checkout"
          disabled={!canCheckout}
          onClick={() => dialogRef.current?.showModal()}
        >
          Checkout
        </button>
      </div>
      <SaveLink state={state} />
      <CheckoutDialog ref={dialogRef} total={formatMoney(total, currency)} />
    </div>
  )
}
