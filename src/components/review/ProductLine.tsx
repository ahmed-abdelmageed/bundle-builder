import type { ReviewLine } from '../../lib/bundle'
import { assetUrl } from '../../lib/format'
import { Price } from '../shared/Price'
import { QuantityStepper } from '../shared/QuantityStepper'

interface Props {
  line: ReviewLine
  currency: string
  onQuantityChange: (quantity: number) => void
}

export function ProductLine({ line, currency, onQuantityChange }: Props) {
  const { product, variant, variantLabel } = line

  return (
    <li className="line">
      <span className="line__thumb">
        <img
          className={product.thumbnailInset ? 'line__image line__image--inset' : 'line__image'}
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
        onChange={onQuantityChange}
      />
      <Price
        className="line__price"
        price={line.price}
        compareAtPrice={line.compareAtPrice}
        suffix={product.priceSuffix}
        currency={currency}
      />
    </li>
  )
}
