import { formatMoney } from '../../lib/format'
import type { Cents } from '../../types'

interface Props {
  className: string
  price: Cents
  compareAtPrice?: Cents
  suffix?: string
  currency: string
}

export function Price({ className, price, compareAtPrice, suffix = '', currency }: Props) {
  const discounted = compareAtPrice !== undefined && compareAtPrice > price
  return (
    <div className={className}>
      {discounted && (
        <s>
          <span className="visually-hidden">Was </span>
          {formatMoney(compareAtPrice, currency)}
          {suffix}
        </s>
      )}
      <span className="price__active">
        {discounted && <span className="visually-hidden">Now </span>}
        {price === 0 ? 'FREE' : formatMoney(price, currency) + suffix}
      </span>
    </div>
  )
}
