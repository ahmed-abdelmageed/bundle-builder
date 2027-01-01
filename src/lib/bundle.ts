import type { BuilderState, Catalog, Cents, Product, UnitPrice, Variant } from '../types'

export const DEFAULT_MAX_QUANTITY = 99

export const lineId = (productId: string, variantId?: string) =>
  variantId ? `${productId}:${variantId}` : productId

export const productLineIds = (product: Product) =>
  product.variants?.map((v) => lineId(product.id, v.id)) ?? [product.id]

export const activeVariant = (state: BuilderState, product: Product): Variant | undefined =>
  product.variants?.find((v) => v.id === state.activeVariants[product.id]) ?? product.variants?.[0]

export const lineQuantity = (state: BuilderState, id: string) => state.quantities[id] ?? 0

export const productQuantity = (state: BuilderState, product: Product) =>
  productLineIds(product).reduce((sum, id) => sum + lineQuantity(state, id), 0)

export const clampQuantity = (product: Product, quantity: number) =>
  product.requiredQuantity ??
  Math.min(Math.max(Math.trunc(quantity), 0), product.maxQuantity ?? DEFAULT_MAX_QUANTITY)

export const selectedCount = (catalog: Catalog, state: BuilderState, stepId: string) =>
  catalog.products.filter((p) => p.step === stepId && productQuantity(state, p) > 0).length

// all colors count toward the volume price
export function unitPriceAt(product: Product, totalQuantity: number): UnitPrice {
  const tier = (product.volumePricing ?? [])
    .filter((t) => totalQuantity >= t.minQuantity)
    .sort((a, b) => b.minQuantity - a.minQuantity)[0]
  return tier ?? product
}

export interface ReviewLine {
  id: string
  product: Product
  variant?: Variant
  variantLabel?: string
  quantity: number
  price: Cents
  compareAtPrice?: Cents
}

export function reviewLines(catalog: Catalog, state: BuilderState): ReviewLine[] {
  return catalog.products.flatMap((product) => {
    const unit = unitPriceAt(product, productQuantity(state, product))
    const options: (Variant | undefined)[] = product.variants ?? [undefined]
    const chosen = options.filter((v) => lineQuantity(state, lineId(product.id, v?.id)) > 0)

    return chosen.map((variant) => {
      const id = lineId(product.id, variant?.id)
      const quantity = lineQuantity(state, id)
      const isDefaultOnly = chosen.length === 1 && variant === options[0]
      return {
        id,
        product,
        variant,
        variantLabel: isDefaultOnly ? undefined : variant?.label,
        quantity,
        price: unit.price * quantity,
        compareAtPrice:
          unit.compareAtPrice === undefined ? undefined : unit.compareAtPrice * quantity,
      }
    })
  })
}

// plans, accessories and the required hub are no use on their own
export const hasDevice = (lines: ReviewLine[]) =>
  lines.some(({ product }) => product.kind === undefined && product.requiredQuantity === undefined)

export function totals(lines: ReviewLine[]) {
  const total = lines.reduce((sum, l) => sum + l.price, 0)
  const compareAt = lines.reduce((sum, l) => sum + (l.compareAtPrice ?? l.price), 0)
  return { total, compareAt, savings: compareAt - total }
}

// loan payment formula
export function monthlyPayment(total: Cents, { months, aprPercent }: Catalog['financing']): Cents {
  const rate = aprPercent / 100 / 12
  return Math.round(rate === 0 ? total / months : (total * rate) / (1 - (1 + rate) ** -months))
}
