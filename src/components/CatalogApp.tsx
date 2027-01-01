import { use } from 'react'
import App from '../App'
import type { Catalog } from '../types'

export function CatalogApp({ catalog }: { catalog: Promise<Catalog> }) {
  return <App catalog={use(catalog)} />
}
