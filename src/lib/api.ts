import type { Catalog } from '../types'

const TIMEOUT_MS = 3000

/**
 * Loads the catalog from the API. If the API is not running, the copy of the
 * same JSON that ships with the app is used, so the page always works.
 */
export async function loadCatalog(): Promise<Catalog> {
  try {
    const response = await fetch('/api/bundle', { signal: AbortSignal.timeout(TIMEOUT_MS) })
    if (!response.ok) throw new Error(`API answered ${response.status}`)
    const catalog = (await response.json()) as Catalog
    if (!Array.isArray(catalog?.products)) throw new Error('API answered without a catalog')
    return catalog
  } catch (error) {
    console.warn('Using the local catalog:', error)
    return (await import('../data/bundle.json')).default as Catalog
  }
}
