import { DEFAULT_MAX_QUANTITY } from '../../lib/bundle'
import type { Product } from '../../types'
import { MinusIcon, PlusIcon } from './Icons'

interface Props {
  product: Product
  label: string
  quantity: number
  onChange: (quantity: number) => void
  tone: 'card' | 'review'
}

// aria-disabled keeps keyboard focus on the button, disabled would lose it
export function QuantityStepper({ product, label, quantity, onChange, tone }: Props) {
  const locked = product.requiredQuantity !== undefined
  const atMin = quantity <= 0
  const atMax = quantity >= (product.maxQuantity ?? DEFAULT_MAX_QUANTITY)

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
        disabled={locked}
        aria-disabled={atMin || undefined}
        onClick={() => !atMin && onChange(quantity - 1)}
      >
        <MinusIcon />
      </button>
      <output className="stepper__value">{quantity}</output>
      <button
        type="button"
        className="stepper__button"
        aria-label={`Add one ${label}`}
        disabled={locked}
        aria-disabled={atMax || undefined}
        onClick={() => !atMax && onChange(quantity + 1)}
      >
        <PlusIcon />
      </button>
    </div>
  )
}
