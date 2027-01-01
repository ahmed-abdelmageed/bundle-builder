import type { BuilderState, Catalog } from '../types'
import { clampQuantity, productLineIds } from './bundle'

export type Action =
  | { type: 'toggleStep'; stepId: string }
  | { type: 'openStep'; stepId: string }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'setQuantity'; productId: string; lineId: string; quantity: number }

export const createReducer =
  (catalog: Catalog) =>
  (state: BuilderState, action: Action): BuilderState => {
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
      case 'setQuantity': {
        const product = catalog.products.find((p) => p.id === action.productId)
        if (!product || !productLineIds(product).includes(action.lineId)) return state
        return {
          ...state,
          quantities: {
            ...state.quantities,
            [action.lineId]: clampQuantity(product, action.quantity),
          },
        }
      }
    }
  }
