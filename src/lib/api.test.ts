import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import local from '../data/bundle.json'
import { loadCatalog } from './api'

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('uses the catalog from the API', async () => {
  const remote = { ...local, currency: 'EUR' }
  const fetchMock = vi.fn(async (_url: string) => Response.json(remote))
  vi.stubGlobal('fetch', fetchMock)
  expect(await loadCatalog()).toEqual(remote)
  expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/bundle')
})

it.each([
  ['is unreachable', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['fails', async () => new Response('{}', { status: 500 })],
  ['answers with a web page', async () => new Response('<!doctype html>')],
  ['answers with something else', async () => Response.json({})],
  ['answers with half a catalog', async () => Response.json({ products: [] })],
])('falls back to the local catalog when the API %s', async (_case, respond) => {
  vi.stubGlobal('fetch', vi.fn(respond))
  expect(await loadCatalog()).toEqual(local)
})
