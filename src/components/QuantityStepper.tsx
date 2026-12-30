import { DEFAULT_MAX_QUANTITY } from '../lib/bundle'
import type { Product } from '../types'
import { MinusIcon, PlusIcon } from './Icons'

interface Props {
  product: Product
  /** Read out by screen readers, e.g. "Wyze Cam v4, White". */
  label: string
  quantity: number
  onChange: (quantity: number) => void
  tone: 'card' | 'review'
}

export function QuantityStepper({ product, label, quantity, onChange, tone }: Props) {
  const locked = product.requiredQuantity !== undefined
  const max = product.maxQuantity ?? DEFAULT_MAX_QUANTITY

  return (
    <div
      className={`stepper stepper--${tone}`}
      role="group"
      aria-label={`Quantity of ${label}`}
      data-locked={locked || undefined}
      data-low={quantity <= 1 || undefined}
    >
      <button
        type="button"
        className="stepper__button stepper__button--minus"
        aria-label={`Remove one ${label}`}
        disabled={locked || quantity <= 0}
        onClick={() => onChange(quantity - 1)}
      >
        <MinusIcon />
      </button>
      <output className="stepper__value">{quantity}</output>
      <button
        type="button"
        className="stepper__button"
        aria-label={`Add one ${label}`}
        disabled={locked || quantity >= max}
        onClick={() => onChange(quantity + 1)}
      >
        <PlusIcon />
      </button>
    </div>
  )
}
