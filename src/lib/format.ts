import type { Cents } from '../types'

const formatters = new Map<string, Intl.NumberFormat>()

export function formatMoney(cents: Cents, currency = 'USD') {
  let formatter = formatters.get(currency)
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency })
    formatters.set(currency, formatter)
  }
  return formatter.format(cents / 100)
}

/** Resolves a path from the JSON against wherever the app is hosted. */
export const assetUrl = (path: string) => import.meta.env.BASE_URL + path
