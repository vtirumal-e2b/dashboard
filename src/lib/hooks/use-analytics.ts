'use client'

import { usePostHog } from 'posthog-js/react'
import { useCallback } from 'react'

// Emits a single normalized PostHog event for all sandbox inspect interactions
// so downstream analytics can filter by `action` instead of many event names.
export const useSandboxInspectAnalytics = () => {
  const posthog = usePostHog()

  const handler = useCallback(
    (action: string, properties: Record<string, unknown> = {}) => {
      posthog.capture('sandbox inspect interacted', {
        action,
        ...properties,
      })
    },
    [posthog]
  )

  return { trackInteraction: handler }
}
