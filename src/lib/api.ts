import type { Catalog } from '../types'
import { isRecord } from './guards'

// leaves room for the API container to wake up
const TIMEOUT_MS = 8000

const isCatalog = (value: unknown): value is Catalog =>
  isRecord(value) &&
  [value.steps, value.reviewGroups, value.products].every(Array.isArray) &&
  [value.shipping, value.financing].every(isRecord) &&
  isRecord(value.initialState) &&
  isRecord(value.initialState.quantities) &&
  isRecord(value.initialState.activeVariants)

// falls back to the local JSON if the API is down
export async function loadCatalog(): Promise<Catalog> {
  try {
    const response = await fetch('/api/bundle', { signal: AbortSignal.timeout(TIMEOUT_MS) })
    if (!response.ok) throw new Error(`API answered ${response.status}`)
    const catalog: unknown = await response.json()
    if (!isCatalog(catalog)) throw new Error('API answered without a catalog')
    return catalog
  } catch (error) {
    console.warn('Using the local catalog:', error)
    return (await import('../data/bundle.json')).default as Catalog
  }
}
