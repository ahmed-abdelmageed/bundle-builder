import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import bundle from './data/bundle.json'
import { STORAGE_KEY } from './lib/storage'
import type { Catalog } from './types'

const catalog = bundle as Catalog

const card = (name: string) => within(screen.getByRole('article', { name }))
const review = () => within(screen.getByRole('complementary'))
const qty = (scope: ReturnType<typeof within>, label: string) =>
  scope.getByRole('group', { name: `Quantity of ${label}` }).querySelector('output')!.textContent
const step = (name: RegExp) => screen.getByRole('button', { name })
const total = () => screen.getByRole('status', { name: 'Bundle total' }).textContent

let user: ReturnType<typeof userEvent.setup>
beforeEach(() => {
  user = userEvent.setup()
})

describe('initial state', () => {
  it('loads with the totals and lines shown in the design', () => {
    render(<App catalog={catalog} />)
    expect(total()).toBe('Was $238.81$187.89')
    expect(screen.getByText(/saving \$50\.92/)).toBeInTheDocument()
    expect(screen.getByText('as low as $19.19/mo')).toBeInTheDocument()
    expect(qty(review(), 'Wyze Cam Pan v3, White')).toBe('2')
    expect(review().getByText('$47.98')).toBeInTheDocument()
    expect(step(/Choose your cameras/)).toHaveTextContent('2 selected')
  })

  it('locks the required hub', () => {
    render(<App catalog={catalog} />)
    expect(review().getByRole('button', { name: 'Remove one Wyze Sense Hub' })).toBeDisabled()
    expect(review().getByRole('button', { name: 'Add one Wyze Sense Hub' })).toBeDisabled()
  })
})

describe('variants', () => {
  it('tracks each colour separately and keeps every colour in the review', async () => {
    render(<App catalog={catalog} />)
    const v4 = card('Wyze Cam v4')
    await user.click(v4.getByRole('button', { name: 'Add one Wyze Cam v4, White' }))
    await user.click(v4.getByRole('radio', { name: 'Black' }))
    expect(qty(v4, 'Wyze Cam v4, Black')).toBe('0')
    expect(qty(review(), 'Wyze Cam v4, White')).toBe('2')

    await user.click(v4.getByRole('button', { name: 'Add one Wyze Cam v4, Black' }))
    expect(qty(review(), 'Wyze Cam v4, White')).toBe('2')
    expect(qty(review(), 'Wyze Cam v4, Black')).toBe('1')
    expect(step(/Choose your cameras/)).toHaveTextContent('2 selected')

    await user.click(v4.getByRole('radio', { name: 'White' }))
    expect(qty(v4, 'Wyze Cam v4, White')).toBe('2')
  })

  it('shows no selector for a product without colours', () => {
    render(<App catalog={catalog} />)
    expect(card('Wyze Duo Cam Doorbell').queryByRole('radio')).toBeNull()
  })
})

describe('quantities', () => {
  it('keeps card, review, counter and total in sync both ways', async () => {
    render(<App catalog={catalog} />)
    const doorbell = card('Wyze Duo Cam Doorbell')
    expect(doorbell.getByRole('button', { name: /Remove one/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    await user.click(doorbell.getByRole('button', { name: /Add one/ }))
    expect(total()).toContain('$257.87')
    expect(step(/Choose your cameras/)).toHaveTextContent('3 selected')

    await user.click(review().getByRole('button', { name: 'Remove one Wyze Duo Cam Doorbell' }))
    expect(qty(doorbell, 'Wyze Duo Cam Doorbell')).toBe('0')
    expect(total()).toContain('$187.89')
    expect(review().queryByText('Wyze Duo Cam Doorbell')).toBeNull()
  })

  it('removes the last unit from the card', async () => {
    render(<App catalog={catalog} />)
    const v4 = card('Wyze Cam v4')
    await user.click(v4.getByRole('button', { name: 'Remove one Wyze Cam v4, White' }))
    expect(qty(v4, 'Wyze Cam v4, White')).toBe('0')
    expect(step(/Choose your cameras/)).toHaveTextContent('1 selected')
  })
})

describe('empty system', () => {
  it.each([
    ['only the hub', { 'sense-hub': 1 }, '$0.00'],
    ['the hub and the plan', { 'sense-hub': 1, 'cam-unlimited': 1 }, '$9.99'],
    ['the hub and a memory card', { 'sense-hub': 1, 'microsd-256': 1 }, '$20.98'],
  ])('blocks checkout with %s until a device is added', async (_case, quantities, expected) => {
    render(<App catalog={{ ...catalog, initialState: { ...catalog.initialState, quantities } }} />)
    const checkout = screen.getByRole('button', { name: 'Checkout' })
    expect(total()).toBe(expected)
    expect(screen.queryByText(/You’re saving/)).toBeNull()
    expect(screen.queryByText(/as low as/)).toBeNull()
    expect(checkout).toBeDisabled()

    await user.click(card('Wyze Cam v4').getByRole('button', { name: /Add one/ }))
    expect(screen.getByText(/You’re saving/)).toBeInTheDocument()
    expect(checkout).toBeEnabled()
  })
})

describe('keyboard focus', () => {
  it('stays on the card button that reaches zero, which then does nothing', async () => {
    render(<App catalog={catalog} />)
    const v4 = card('Wyze Cam v4')
    const minus = v4.getByRole('button', { name: 'Remove one Wyze Cam v4, White' })
    minus.focus()
    await user.keyboard('{Enter}{Enter}')
    expect(qty(v4, 'Wyze Cam v4, White')).toBe('0')
    expect(minus).toHaveFocus()
  })

  it('moves to the review title when a line is removed there', async () => {
    render(<App catalog={catalog} />)
    review().getByRole('button', { name: 'Remove one Wyze Cam v4, White' }).focus()
    await user.keyboard('{Enter}')
    expect(review().queryByText('Wyze Cam v4')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Your security system' })).toHaveFocus()
  })
})

describe('accordion', () => {
  it('opens step 1 on load, advances with Next and collapses on click', async () => {
    render(<App catalog={catalog} />)
    expect(step(/Choose your cameras/)).toHaveAttribute('aria-expanded', 'true')
    await user.click(screen.getByRole('button', { name: 'Next: Choose your plan' }))
    expect(step(/Choose your cameras.*selected/)).toHaveAttribute('aria-expanded', 'false')
    const plan = step(/^Choose your plan/)
    expect(plan).toHaveAttribute('aria-expanded', 'true')
    expect(plan).toHaveFocus()
    await user.click(plan)
    expect(plan).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('saving', () => {
  it('restores quantities, chosen colours and the open step after a reload', async () => {
    const first = render(<App catalog={catalog} />)
    const v4 = card('Wyze Cam v4')
    await user.click(v4.getByRole('radio', { name: 'Grey' }))
    await user.click(v4.getByRole('button', { name: 'Add one Wyze Cam v4, Grey' }))
    await user.click(step(/Choose your sensors/))
    const savedTotal = total()
    await user.click(screen.getByRole('button', { name: 'Save my system for later' }))
    first.unmount()

    render(<App catalog={catalog} />)
    expect(total()).toBe(savedTotal)
    expect(step(/Choose your sensors/)).toHaveAttribute('aria-expanded', 'true')
    expect(qty(review(), 'Wyze Cam v4, Grey')).toBe('1')
    await user.click(step(/Choose your cameras/))
    expect(card('Wyze Cam v4').getByRole('radio', { name: 'Grey' })).toBeChecked()
  })

  it('does not keep changes that were never saved', async () => {
    const first = render(<App catalog={catalog} />)
    await user.click(card('Wyze Duo Cam Doorbell').getByRole('button', { name: /Add one/ }))
    first.unmount()
    render(<App catalog={catalog} />)
    expect(total()).toContain('$187.89')
  })

  it.each(['not json', '{"version":1,"state":{}}', 'null'])(
    'falls back to the default system when storage holds %s',
    (value) => {
      localStorage.setItem(STORAGE_KEY, value)
      render(<App catalog={catalog} />)
      expect(total()).toContain('$187.89')
    },
  )
})
