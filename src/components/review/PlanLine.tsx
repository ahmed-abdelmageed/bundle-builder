import type { ReviewLine } from '../../lib/bundle'
import { assetUrl } from '../../lib/format'
import { Price } from '../shared/Price'

export function PlanLine({ line, currency }: { line: ReviewLine; currency: string }) {
  const { product } = line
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
