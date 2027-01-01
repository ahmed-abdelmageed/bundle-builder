// in cents
export type Cents = number

export interface Variant {
  id: string
  label: string
  swatch: string
  image?: string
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
  kind?: 'plan' | 'accessory'
  name: string
  // part of the name shown in purple
  nameAccent?: string
  reviewNote?: string
  description: string
  learnMoreUrl: string
  image: string
  thumbnailInset?: boolean
  compactMedia?: boolean
  badge?: string
  priceSuffix?: string
  volumePricing?: VolumeTier[]
  variants?: Variant[]
  maxQuantity?: number
  requiredQuantity?: number
}

export interface Step {
  id: string
  title: string
  icon: string
}

export interface BuilderState {
  openStep: string | null
  // "product" or "product:variant"
  quantities: Record<string, number>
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
