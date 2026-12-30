import { describe, expect, it } from 'vitest'
import data from '../data/bundle.json'
import type { BuilderState, Catalog } from '../types'
import { productLineIds, reviewLines, totals } from './bundle'
import { loadSystem, STORAGE_KEY } from './storage'

const catalog = data as Catalog
const withQuantities = (quantities: BuilderState['quantities']): BuilderState => ({
  openStep: null,
  activeVariants: {},
  quantities,
})

describe('catalog data', () => {
  it('only refers to steps, groups and lines that exist', () => {
    const steps = catalog.steps.map((s) => s.id)
    const groups = catalog.reviewGroups.map((g) => g.id)
    for (const p of catalog.products) {
      expect(steps).toContain(p.step)
      expect(groups).toContain(p.reviewGroup)
    }
    const ids = catalog.products.flatMap(productLineIds)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of Object.keys(catalog.initialState.quantities)) expect(ids).toContain(id)
  })
})

describe('volume pricing', () => {
  it.each([
    [{ 'cam-pan-v3:white': 1 }, 3498],
    [{ 'cam-pan-v3:white': 2 }, 4798],
    [{ 'cam-pan-v3:white': 3 }, 7197],
    [{ 'cam-pan-v3:white': 1, 'cam-pan-v3:black': 1 }, 4798],
  ])('prices %o at %i cents', (quantities, expected) => {
    expect(totals(reviewLines(catalog, withQuantities(quantities))).total).toBe(expected)
  })
})

describe('loadSystem', () => {
  it('drops unknown products and clamps bad quantities', () => {
    const state = {
      openStep: 'gone',
      quantities: { retired: 4, 'duo-doorbell': -3, 'cam-unlimited': 9, 'motion-sensor': 'x' },
      activeVariants: { 'cam-v4': 'pink' },
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, state }))
    const loaded = loadSystem(catalog)!
    expect(loaded.openStep).toBeNull()
    expect(loaded.activeVariants).toEqual({})
    expect(loaded.quantities).not.toHaveProperty('retired')
    expect(loaded.quantities).toMatchObject({
      'duo-doorbell': 0,
      'cam-unlimited': 1,
      'motion-sensor': 0,
      'sense-hub': 1,
    })
  })
})
