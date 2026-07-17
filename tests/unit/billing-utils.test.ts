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
  formatHours,
  formatMibToGb,
  formatTierDisplayName,
  MIB_TO_GB,
} from '@/features/dashboard/billing/utils'

describe('formatAddonQuantity', () => {
  it('creates one line item per unit of quantity, each priced at priceCents', () => {
    expect(formatAddonQuantity(3, 5000)).toEqual([
      { label: '+500 Concurrent Sandboxes', price_cents: 5000 },
      { label: '+500 Concurrent Sandboxes', price_cents: 5000 },
      { label: '+500 Concurrent Sandboxes', price_cents: 5000 },
    ])
  })

  it('returns an empty list when quantity is zero', () => {
    expect(formatAddonQuantity(0, 5000)).toEqual([])
  })
})

describe('formatMibToGb', () => {
  it('rounds mebibytes to the nearest whole gibibyte', () => {
    expect(formatMibToGb(MIB_TO_GB)).toBe('1GB')
    expect(formatMibToGb(2 * MIB_TO_GB)).toBe('2GB')
    expect(formatMibToGb(MIB_TO_GB + MIB_TO_GB / 2)).toBe('2GB')
  })
})

describe('formatHours', () => {
  it('suffixes the hour count with "h"', () => {
    expect(formatHours(24)).toBe('24h')
  })
})

describe('formatTierDisplayName', () => {
  it('maps internal tier names to their public labels', () => {
    expect(formatTierDisplayName('Base')).toBe('Hobby')
    expect(formatTierDisplayName('Pro')).toBe('Professional')
  })

  it('passes through unknown tier names unchanged', () => {
    expect(formatTierDisplayName('Enterprise')).toBe('Enterprise')
  })
})

function makeItems(currentTierId: string, addonCurrent = false): TeamItems {
  return {
    tiers: {
      current: currentTierId,
      available: [
        { id: TIER_BASE_ID, name: 'Base', price_cents: 0 },
        { id: TIER_PRO_ID, name: 'Pro', price_cents: 15000 },
      ],
    },
    addons: {
      current: addonCurrent
        ? [{ id: ADDON_500_SANDBOXES_ID, name: '+500', price_cents: 5000 }]
        : [],
      available: [
        { id: ADDON_500_SANDBOXES_ID, name: '+500', price_cents: 5000 },
      ],
    },
  }
}

describe('extractTierData', () => {
  it('resolves base, pro, and the currently selected tier', () => {
    const { base, pro, selected } = extractTierData(makeItems(TIER_PRO_ID))

    expect(base?.id).toBe(TIER_BASE_ID)
    expect(pro?.id).toBe(TIER_PRO_ID)
    expect(selected?.id).toBe(TIER_PRO_ID)
  })
})

describe('extractAddonData', () => {
  it('allows purchasing the addon only on the pro tier', () => {
    expect(
      extractAddonData(makeItems(TIER_PRO_ID), TIER_PRO_ID).canPurchase
    ).toBe(true)
    expect(
      extractAddonData(makeItems(TIER_BASE_ID), TIER_BASE_ID).canPurchase
    ).toBe(false)
  })

  it('surfaces the currently active addon when present', () => {
    const data = extractAddonData(makeItems(TIER_PRO_ID, true), TIER_PRO_ID)

    expect(data.current?.id).toBe(ADDON_500_SANDBOXES_ID)
    expect(data.available?.id).toBe(ADDON_500_SANDBOXES_ID)
  })
})
