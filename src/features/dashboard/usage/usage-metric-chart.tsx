'use client'

import { DialogTitle } from '@radix-ui/react-dialog'
import { useState } from 'react'
import { AnimatedMetricDisplay } from '@/features/dashboard/sandboxes/monitoring/charts/animated-metric-display'
import { cn } from '@/lib/utils'
import HelpTooltip from '@/ui/help-tooltip'
import {
  Card,
  CardContent,
  CardHeader,
  cardVariants,
} from '@/ui/primitives/card'
import { Dialog, DialogContent } from '@/ui/primitives/dialog'
import { IconButton } from '@/ui/primitives/icon-button'
import { UnpackIcon } from '@/ui/primitives/icons'
import ComputeUsageChart from './compute-usage-chart'
import { useUsageCharts } from './usage-charts-context'
import { UsageTimeRangeControls } from './usage-time-range-controls'

type UsageMetricType = 'sandboxes' | 'cost' | 'vcpu' | 'ram'

interface MetricConfig {
  title: string
  description: string
}

const METRIC_CONFIGS: Record<UsageMetricType, MetricConfig> = {
  sandboxes: {
    title: 'Started & Resumed Sandboxes',
    description:
      'The number of sandboxes started and resumed during the selected time range.',
  },
  cost: {
    title: 'Usage Cost',
    description:
      'Your total compute cost (vCPU and RAM) for the selected time range.',
  },
  vcpu: {
    title: 'vCPU Hours',
    description:
      'Total vCPU hours consumed by your sandboxes during the selected time range.',
  },
  ram: {
    title: 'RAM Hours',
    description:
      'Total RAM (GiB) hours consumed by your sandboxes during the selected time range.',
  },
}

interface UsageMetricChartContentProps {
  metric: UsageMetricType
  timeRangeControlsClassName?: string
  isFullscreen?: boolean
}

function UsageMetricChartContent({
  metric,
  timeRangeControlsClassName,
  isFullscreen,
}: UsageMetricChartContentProps) {
  const {
    displayedData,
    setHoveredIndex,
    timeframe,
    setTimeframe,
    displayValues,
    samplingMode,
    onBrushEnd,
    setFullscreenMetric,
  } = useUsageCharts()

  const [isChartHovered, setIsChartHovered] = useState(false)

  const config = METRIC_CONFIGS[metric]
  const { displayValue, label, timestamp } = displayValues[metric]
  const data = displayedData[metric]

  return (
    <>
      <CardHeader className="space-y-2">
        <div className="flex flex-col gap-2 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <span className="prose-label-highlight flex items-center gap-1.5 uppercase max-md:text-sm">
              {config.title}
              <HelpTooltip>{config.description}</HelpTooltip>
            </span>
            <AnimatedMetricDisplay
              value={displayValue}
              label={label}
              timestamp={timestamp}
            />
          </div>
          <UsageTimeRangeControls
            timeframe={timeframe}
            onTimeRangeChange={setTimeframe}
            className={cn('max-xl:self-start', {
              [timeRangeControlsClassName ?? '']: !isFullscreen,
              'mr-8': isFullscreen,
            })}
          />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 flex-1 min-h-0">
        <div
          className="flex-1 min-h-0 relative"
          onMouseEnter={() => setIsChartHovered(true)}
          onMouseLeave={() => setIsChartHovered(false)}
        >
          <ComputeUsageChart
            type={metric}
            data={data}
            samplingMode={samplingMode}
            onHover={setHoveredIndex}
            onHoverEnd={() => setHoveredIndex(null)}
            onBrushEnd={onBrushEnd}
          />
          {isChartHovered && !isFullscreen && (
            <IconButton
              onClick={() => setFullscreenMetric(metric)}
              variant="secondary"
              className={cn(
                cardVariants({ variant: 'layer' }),
                'hidden lg:flex absolute top-4 right-4 opacity-70 hover:opacity-100 animate-fade-slide-in'
              )}
              aria-label="Expand chart to fullscreen"
            >
              <UnpackIcon />
            </IconButton>
          )}
        </div>
      </CardContent>
    </>
  )
}

interface UsageMetricChartProps {
  metric: UsageMetricType
  timeRangeControlsClassName?: string
  className?: string
}

export function UsageMetricChart({
  metric,
  className,
  timeRangeControlsClassName,
}: UsageMetricChartProps) {
  const { fullscreenMetric, setFullscreenMetric } = useUsageCharts()

  const isFullscreen = fullscreenMetric === metric

  return (
    <>
      <Card className={cn('h-full flex flex-col', className)}>
        <UsageMetricChartContent
          metric={metric}
          timeRangeControlsClassName={timeRangeControlsClassName}
          isFullscreen={false}
        />
      </Card>

      <Dialog
        open={isFullscreen}
        onOpenChange={(open) => !open && setFullscreenMetric(null)}
      >
        <DialogContent className="sm:max-w-[min(90svw,2200px)] w-full max-h-[min(70svh,1200px)] h-full p-0">
          {/* title just here to avoid accessibility dev error from radix */}
          <DialogTitle className="sr-only">
            {METRIC_CONFIGS[metric].title}
          </DialogTitle>
          <Card className="h-full flex flex-col border-0">
            <UsageMetricChartContent
              metric={metric}
              timeRangeControlsClassName={timeRangeControlsClassName}
              isFullscreen={true}
            />
          </Card>
        </DialogContent>
      </Dialog>
    </>
  )
}
