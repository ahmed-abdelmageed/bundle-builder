import type { BuilderState, Catalog, Cents, Product, UnitPrice, Variant } from '../types'

export const DEFAULT_MAX_QUANTITY = 99

export const lineId = (productId: string, variantId?: string) =>
  variantId ? `${productId}:${variantId}` : productId

/** Every line a product can occupy: one per variant, or a single one without variants. */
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

/** The best volume tier reached, counting every colour of the product together. */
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
  /** Colour to print next to the name, when the name alone would be ambiguous. */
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

export function totals(lines: ReviewLine[]) {
  const total = lines.reduce((sum, l) => sum + l.price, 0)
  const compareAt = lines.reduce((sum, l) => sum + (l.compareAtPrice ?? l.price), 0)
  return { total, compareAt, savings: compareAt - total }
}

/** Standard amortised monthly payment. */
export function monthlyPayment(total: Cents, { months, aprPercent }: Catalog['financing']): Cents {
  const rate = aprPercent / 100 / 12
  return Math.round(rate === 0 ? total / months : (total * rate) / (1 - (1 + rate) ** -months))
}

export type Action =
  | { type: 'toggleStep'; stepId: string }
  | { type: 'openStep'; stepId: string }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'setQuantity'; product: Product; lineId: string; quantity: number }

export function reducer(state: BuilderState, action: Action): BuilderState {
  switch (action.type) {
    case 'toggleStep':
      return { ...state, openStep: state.openStep === action.stepId ? null : action.stepId }
    case 'openStep':
      return { ...state, openStep: action.stepId }
    case 'selectVariant':
      return {
        ...state,
        activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
      }
    case 'setQuantity':
      return {
        ...state,
        quantities: {
          ...state.quantities,
          [action.lineId]: clampQuantity(action.product, action.quantity),
        },
      }
  }
}
