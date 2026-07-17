import {
  formatAxisNumber,
  formatCurrency,
  formatNumber,
} from '@/lib/utils/formatting'

export type UsageMetricKey = 'cost' | 'sandboxes' | 'vcpu' | 'ram'

export interface UsageMetricMeta {
  label: string
  /** Plain-language explanation of the metric, shown in help tooltips. */
  description: string
  color: string
  /** Full-precision value for tooltips and totals. */
  format: (value: number) => string
  /** Abbreviated value for chart axes. */
  axisFormat: (value: number) => string
}

export const USAGE_METRICS: Record<UsageMetricKey, UsageMetricMeta> = {
  cost: {
    label: 'Cost',
    description:
      'Your total compute cost (vCPU and RAM) for the selected time range.',
    color: 'var(--graph-3)',
    format: (value) => formatCurrency(value),
    axisFormat: (value) => `$${formatAxisNumber(value)}`,
  },
  sandboxes: {
    label: 'Sandboxes',
    description:
      'The number of sandboxes started and resumed during the selected time range.',
    color: 'var(--graph-6)',
    format: (value) => formatNumber(value),
    axisFormat: (value) => formatAxisNumber(value),
  },
  vcpu: {
    label: 'vCPU Hours',
    description:
      'Total vCPU hours consumed by your sandboxes during the selected time range.',
    color: 'var(--graph-2)',
    format: (value) => formatNumber(value, 'en-US', 2),
    axisFormat: (value) => formatAxisNumber(value),
  },
  ram: {
    label: 'RAM Hours',
    description:
      'Total RAM (GiB) hours consumed by your sandboxes during the selected time range.',
    color: 'var(--graph-4)',
    format: (value) => formatNumber(value, 'en-US', 2),
    axisFormat: (value) => formatAxisNumber(value),
  },
}
