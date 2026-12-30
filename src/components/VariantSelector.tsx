import { assetUrl } from '../lib/format'
import type { Product, Variant } from '../types'

interface Props {
  product: Product
  variants: Variant[]
  activeId?: string
  /** The design leaves chips neutral until the product is in play. */
  highlight: boolean
  onSelect: (variantId: string) => void
}

/** Native radios, so arrow keys and screen readers work without extra code. */
export function VariantSelector({ product, variants, activeId, highlight, onSelect }: Props) {
  return (
    <fieldset className="chips" data-highlight={highlight || undefined}>
      <legend className="visually-hidden">{product.name} color</legend>
      {variants.map((variant) => (
        <label key={variant.id} className="chip">
          <input
            type="radio"
            className="visually-hidden"
            name={`${product.id}-color`}
            checked={variant.id === activeId}
            onChange={() => onSelect(variant.id)}
          />
          <img src={assetUrl(variant.swatch)} alt="" width="24" height="24" />
          <span>{variant.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
