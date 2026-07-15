'use client'

import { Loader } from '@/ui/primitives/loader'
import { useUsageCharts } from './usage-charts-context'

export function UsageLoadingOverlay() {
  const { isPending } = useUsageCharts()

  if (!isPending) {
    return null
  }

  return (
    <div
      role="status"
      aria-label="Loading usage data"
      className="bg-bg/60 absolute inset-0 z-10 flex items-center justify-center backdrop-blur-sm"
    >
      <Loader variant="slash" />
    </div>
  )
}
