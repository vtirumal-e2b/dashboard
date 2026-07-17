import { describe, expect, it } from 'vitest'
import type { TeamAPIKey } from '@/core/modules/keys/models'
import {
  getApiKeyLabel,
  matchesApiKeyDeleteConfirmation,
} from '@/features/dashboard/settings/keys/api-keys-utils'

const makeApiKey = (name: string): TeamAPIKey => ({
  id: 'api-key-id',
  name,
  mask: {
    prefix: 'e2b',
    valueLength: 16,
    maskedValuePrefix: 'abc',
    maskedValueSuffix: 'xyz',
  },
  createdAt: '2026-01-01T00:00:00Z',
})

describe('getApiKeyLabel', () => {
  it('returns the trimmed name', () => {
    expect(getApiKeyLabel(makeApiKey('  Production  '))).toBe('Production')
  })

  it('falls back to "Untitled" for blank names', () => {
    expect(getApiKeyLabel(makeApiKey(''))).toBe('Untitled')
    expect(getApiKeyLabel(makeApiKey('   '))).toBe('Untitled')
  })
})

describe('matchesApiKeyDeleteConfirmation', () => {
  it('matches the exact key name', () => {
    expect(
      matchesApiKeyDeleteConfirmation('Production', makeApiKey('Production'))
    ).toBe(true)
  })

  it('ignores surrounding whitespace in the input', () => {
    expect(
      matchesApiKeyDeleteConfirmation(
        '  Production  ',
        makeApiKey('Production')
      )
    ).toBe(true)
  })

  it('rejects a non-matching input', () => {
    expect(
      matchesApiKeyDeleteConfirmation('production', makeApiKey('Production'))
    ).toBe(false)
    expect(matchesApiKeyDeleteConfirmation('', makeApiKey('Production'))).toBe(
      false
    )
  })

  it('requires typing "Untitled" for a blank key name', () => {
    expect(matchesApiKeyDeleteConfirmation('', makeApiKey(''))).toBe(false)
    expect(matchesApiKeyDeleteConfirmation('Untitled', makeApiKey(''))).toBe(
      true
    )
  })
})
