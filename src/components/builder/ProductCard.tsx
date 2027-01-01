import type { Dispatch } from 'react'
import { activeVariant, lineId, lineQuantity, productQuantity } from '../../lib/bundle'
import { assetUrl } from '../../lib/format'
import type { Action } from '../../lib/reducer'
import type { BuilderState, Product } from '../../types'
import { Price } from '../shared/Price'
import { QuantityStepper } from '../shared/QuantityStepper'
import { VariantSelector } from './VariantSelector'

interface Props {
  product: Product
  state: BuilderState
  currency: string
  dispatch: Dispatch<Action>
}

export function ProductCard({ product, state, currency, dispatch }: Props) {
  const variant = activeVariant(state, product)
  const id = lineId(product.id, variant?.id)
  const selected = productQuantity(state, product) > 0
  const label = variant ? `${product.name}, ${variant.label}` : product.name

  return (
    <article className="card" aria-label={product.name} data-selected={selected || undefined}>
      <div className="card__media" data-compact={product.compactMedia}>
        <img src={assetUrl(variant?.image ?? product.image)} alt="" loading="lazy" />
        {product.badge && <span className="badge">{product.badge}</span>}
      </div>
      <div className="card__body">
        <h3 className="card__title">{product.name}</h3>
        <p className="card__description">
          {product.description}{' '}
          <a href={product.learnMoreUrl} target="_blank" rel="noreferrer">
            Learn More<span className="visually-hidden"> about {product.name}</span>
          </a>
        </p>
        {product.variants && (
          <VariantSelector
            product={product}
            variants={product.variants}
            activeId={variant?.id}
            highlight={selected || product.id in state.activeVariants}
            onSelect={(variantId) =>
              dispatch({ type: 'selectVariant', productId: product.id, variantId })
            }
          />
        )}
        <div className="card__footer">
          <QuantityStepper
            product={product}
            label={label}
            tone="card"
            quantity={lineQuantity(state, id)}
            onChange={(quantity) =>
              dispatch({ type: 'setQuantity', productId: product.id, lineId: id, quantity })
            }
          />
          <Price
            className="card__price"
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            suffix={product.priceSuffix}
            currency={currency}
          />
        </div>
      </div>
    </article>
  )
}
