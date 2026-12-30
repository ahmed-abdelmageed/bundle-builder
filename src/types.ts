/** All money values are integer cents, so totals never pick up float errors. */
export type Cents = number

export interface Variant {
  id: string
  label: string
  swatch: string
  /** Full-size card image. Falls back to the product image. */
  image?: string
  /** Review-panel image. Falls back to the product image. */
  thumbnail?: string
}

export interface UnitPrice {
  price: Cents
  compareAtPrice?: Cents
}

export interface VolumeTier extends UnitPrice {
  minQuantity: number
}

export interface Product extends UnitPrice {
  id: string
  step: string
  reviewGroup: string
  kind?: 'plan'
  name: string
  /** Trailing part of the name shown in the brand colour. */
  nameAccent?: string
  reviewNote?: string
  description: string
  learnMoreUrl: string
  image: string
  badge?: string
  priceSuffix?: string
  /** Lower unit prices that apply once enough units, of any colour, are in the bundle. */
  volumePricing?: VolumeTier[]
  variants?: Variant[]
  maxQuantity?: number
  /** Fixed quantity the shopper cannot change. */
  requiredQuantity?: number
}

export interface Step {
  id: string
  title: string
  icon: string
}

export interface BuilderState {
  openStep: string | null
  /** Keyed by line id: "product" or "product:variant". */
  quantities: Record<string, number>
  /** Colours the shopper picked explicitly, by product id. */
  activeVariants: Record<string, string>
}

export interface Catalog {
  currency: string
  steps: Step[]
  reviewGroups: { id: string; title: string }[]
  products: Product[]
  shipping: UnitPrice & { label: string; icon: string }
  financing: { months: number; aprPercent: number }
  initialState: BuilderState
}
