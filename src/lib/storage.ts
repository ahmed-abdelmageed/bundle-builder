import type { BuilderState, Catalog } from '../types'
import { clampQuantity, productLineIds } from './bundle'

export const STORAGE_KEY = 'bundle-builder:saved-system'
const VERSION = 1

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Returns false when the browser refuses the write (private mode, full quota). */
export function saveSystem(state: BuilderState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, state }))
    return true
  } catch {
    return false
  }
}

/**
 * Reads the saved system and checks it against the current catalog, so a
 * corrupt entry or a discontinued product can never break the page.
 */
export function loadSystem(catalog: Catalog): BuilderState | null {
  let saved: unknown
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    return null
  }
  if (!isRecord(saved) || saved.version !== VERSION || !isRecord(saved.state)) return null

  const { openStep, quantities, activeVariants } = saved.state
  if (!isRecord(quantities) || !isRecord(activeVariants)) return null

  const state: BuilderState = {
    openStep: catalog.steps.find((s) => s.id === openStep)?.id ?? null,
    quantities: {},
    activeVariants: {},
  }
  for (const product of catalog.products) {
    for (const id of productLineIds(product)) {
      const quantity = Number(quantities[id] ?? 0)
      state.quantities[id] = clampQuantity(product, Number.isFinite(quantity) ? quantity : 0)
    }
    const variant = product.variants?.find((v) => v.id === activeVariants[product.id])
    if (variant) state.activeVariants[product.id] = variant.id
  }
  return state
}
