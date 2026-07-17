import { describe, expect, it } from 'vitest'
import type { TeamAPIKey } from '@/core/modules/keys/models'
import {
  formatMaskedApiKey,
  getMaskedIdSearchString,
} from '@/features/dashboard/settings/keys/api-keys-utils'

const createApiKey = ({
  prefix,
  maskedValuePrefix,
  maskedValueSuffix,
}: {
  prefix: string
  maskedValuePrefix: string
  maskedValueSuffix: string
}): TeamAPIKey => ({
  id: 'key-id',
  name: 'My key',
  createdAt: '2026-04-08T00:00:00.000Z',
  mask: {
    prefix,
    valueLength: 40,
    maskedValuePrefix,
    maskedValueSuffix,
  },
})

describe('api key masking', () => {
  it('renders the visual masked key with bullets and lowercases it', () => {
    const apiKey = createApiKey({
      prefix: 'e2b_',
      maskedValuePrefix: '1F',
      maskedValueSuffix: '6BA3',
    })

    expect(formatMaskedApiKey(apiKey)).toBe('e2b_1f••••6ba3')
  })

  it('builds the masked id search string with an ellipsis and lowercases it', () => {
    const apiKey = createApiKey({
      prefix: 'e2b_',
      maskedValuePrefix: 'A1',
      maskedValueSuffix: 'B2C3',
    })

    expect(getMaskedIdSearchString(apiKey)).toBe('e2b_a1...b2c3')
  })
})
