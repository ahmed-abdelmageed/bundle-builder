import { assetUrl } from '../../lib/format'
import type { Product, Variant } from '../../types'

interface Props {
  product: Product
  variants: Variant[]
  activeId?: string
  highlight: boolean
  onSelect: (variantId: string) => void
}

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
