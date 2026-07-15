import { describe, expect, it } from 'vitest'
import { buildOryStartURL } from '@/core/server/auth/ory/build-start-url'

describe('buildOryStartURL', () => {
  it('builds the OAuth start URL with the intent and encoded return path', () => {
    expect(buildOryStartURL('signup', '/dashboard/acme?tab=sandboxes')).toBe(
      '/api/auth/oauth/start?intent=signup&returnTo=%2Fdashboard%2Facme%3Ftab%3Dsandboxes'
    )
  })
})
