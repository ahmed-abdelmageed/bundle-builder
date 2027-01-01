import { expect, it } from 'vitest'
import data from '../data/bundle.json'
import type { Catalog } from '../types'
import { createReducer } from './reducer'

const catalog = data as Catalog
const reducer = createReducer(catalog)
const state = catalog.initialState

it.each([
  ['a negative quantity', 'cam-v4', 'cam-v4:white', -1, 0],
  ['more than the plan allows', 'cam-unlimited', 'cam-unlimited', 5, 1],
  ['removing the required hub', 'sense-hub', 'sense-hub', 0, 1],
])('limits %s', (_case, productId, lineId, quantity, expected) => {
  const next = reducer(state, { type: 'setQuantity', productId, lineId, quantity })
  expect(next.quantities[lineId]).toBe(expected)
})

it('ignores lines the catalog does not have', () => {
  const pink = { productId: 'cam-v4', lineId: 'cam-v4:pink', quantity: 1 }
  expect(reducer(state, { type: 'setQuantity', ...pink })).toBe(state)
})

it('changes the shown colour without touching quantities', () => {
  const next = reducer(state, { type: 'selectVariant', productId: 'cam-v4', variantId: 'black' })
  expect(next.quantities).toBe(state.quantities)
  expect(next.activeVariants).toEqual({ 'cam-v4': 'black' })
})
