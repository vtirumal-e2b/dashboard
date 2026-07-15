import { describe, expect, it } from 'vitest'
import type { TeamItems } from '@/core/modules/billing/models'
import {
  ADDON_500_SANDBOXES_ID,
  TIER_BASE_ID,
  TIER_PRO_ID,
} from '@/features/dashboard/billing/constants'
import {
  extractAddonData,
  extractTierData,
  formatAddonQuantity,
} from '@/features/dashboard/billing/utils'

describe('formatAddonQuantity', () => {
  it('returns one priced line item per unit of quantity', () => {
    const result = formatAddonQuantity(3, 15000)

    expect(result).toEqual([
      { label: '+500 Concurrent Sandboxes', price_cents: 15000 },
      { label: '+500 Concurrent Sandboxes', price_cents: 15000 },
      { label: '+500 Concurrent Sandboxes', price_cents: 15000 },
    ])
  })

  it('returns an empty list when quantity is zero', () => {
    expect(formatAddonQuantity(0, 15000)).toEqual([])
  })

  it('carries the per-unit price through unchanged', () => {
    const result = formatAddonQuantity(2, 0)

    expect(result.map((item) => item.price_cents)).toEqual([0, 0])
  })
})

const buildItems = (overrides: Partial<TeamItems> = {}): TeamItems => ({
  tiers: {
    current: TIER_PRO_ID,
    available: [
      { id: TIER_BASE_ID, name: 'Base', price_cents: 0 },
      { id: TIER_PRO_ID, name: 'Pro', price_cents: 15000 },
    ],
  },
  addons: {
    current: [],
    available: [
      {
        id: ADDON_500_SANDBOXES_ID,
        name: '+500 Concurrent Sandboxes',
        price_cents: 15000,
      },
    ],
  },
  ...overrides,
})

describe('extractTierData', () => {
  it('resolves base, pro, and the currently selected tier', () => {
    const { base, pro, selected } = extractTierData(buildItems())

    expect(base?.id).toBe(TIER_BASE_ID)
    expect(pro?.id).toBe(TIER_PRO_ID)
    expect(selected?.id).toBe(TIER_PRO_ID)
  })

  it('leaves selected undefined when the current tier is unknown', () => {
    const items = buildItems({
      tiers: { current: 'missing', available: [] },
    })

    expect(extractTierData(items).selected).toBeUndefined()
  })
})

describe('extractAddonData', () => {
  it('allows purchasing the addon on the pro tier when available', () => {
    const result = extractAddonData(buildItems(), TIER_PRO_ID)

    expect(result.available?.id).toBe(ADDON_500_SANDBOXES_ID)
    expect(result.canPurchase).toBe(true)
  })

  it('blocks purchasing when not on the pro tier', () => {
    const result = extractAddonData(buildItems(), TIER_BASE_ID)

    expect(result.canPurchase).toBe(false)
  })

  it('blocks purchasing when the addon is unavailable', () => {
    const items = buildItems({ addons: { current: [], available: [] } })

    expect(extractAddonData(items, TIER_PRO_ID).canPurchase).toBe(false)
  })
})
