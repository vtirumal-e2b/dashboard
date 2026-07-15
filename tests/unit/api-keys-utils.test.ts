import { describe, expect, it } from 'vitest'
import type { TeamAPIKey } from '@/core/modules/keys/models'
import { formatMaskedApiKey } from '@/features/dashboard/settings/keys/api-keys-utils'

const createApiKey = (
  mask: Partial<TeamAPIKey['mask']> = {}
): TeamAPIKey => ({
  id: 'api-key-id',
  name: 'Key',
  createdAt: '2026-01-01T00:00:00Z',
  mask: {
    prefix: 'e2b_',
    valueLength: 16,
    maskedValuePrefix: '1f',
    maskedValueSuffix: '6ba3',
    ...mask,
  },
})

describe('formatMaskedApiKey', () => {
  it('joins prefix and masked ends with a bullet separator', () => {
    expect(formatMaskedApiKey(createApiKey())).toBe('e2b_1f••••6ba3')
  })

  it('lowercases the masked value', () => {
    const masked = formatMaskedApiKey(
      createApiKey({
        prefix: 'E2B_',
        maskedValuePrefix: 'AB',
        maskedValueSuffix: 'CD12',
      })
    )
    expect(masked).toBe('e2b_ab••••cd12')
  })

  it('handles empty masked ends', () => {
    expect(
      formatMaskedApiKey(
        createApiKey({ maskedValuePrefix: '', maskedValueSuffix: '' })
      )
    ).toBe('e2b_••••')
  })
})
