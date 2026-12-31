import type { MetricContract } from '@/types/dashboard/table.ts'

export type LimitEnd = 'min' | 'max'

/** Limit values by metric kind, then by end: `{ temperature: { min: 18, max: 27 } }`. */
export type ThresholdValues = Record<string, Partial<Record<LimitEnd, number>>>

/** A room's capacity is its people limit, so this end is set from capacity, not its own input. */
export const CAPACITY_LIMIT = { kind: 'people_count', end: 'max' } as const

export const LIMIT_ENDS: readonly LimitEnd[] = ['min', 'max']

/** The ends a metric's limit has, in min-then-max order. */
export const endsOf = (metric: MetricContract): LimitEnd[] =>
  LIMIT_ENDS.filter((end) => metric.limit?.[end] !== undefined)

/** The metrics that take a limit, in catalog order. */
export const limitedMetrics = (catalog: MetricContract[]): MetricContract[] =>
  catalog.filter((metric) => endsOf(metric).length > 0)

/** Building-wide starting values: every end the catalog gives a starting number. */
export const defaultBuildingThresholds = (catalog: MetricContract[]): ThresholdValues => {
  const thresholds: ThresholdValues = {}
  for (const metric of limitedMetrics(catalog)) {
    for (const end of endsOf(metric)) {
      const start = metric.limit?.[end]
      if (typeof start === 'number') (thresholds[metric.kind] ??= {})[end] = start
    }
  }
  return thresholds
}

/** The first limit whose min is above its max; `room` is null when it is the building's own. */
export const findInvertedLimit = (
  building: ThresholdValues,
  rooms: { name: string; thresholds: ThresholdValues }[],
): { room: string | null; kind: string } | null => {
  for (const { name, thresholds } of [{ name: null, thresholds: building }, ...rooms]) {
    for (const kind of Object.keys(thresholds)) {
      const { min, max } = { ...building[kind], ...thresholds[kind] }
      if (min !== undefined && max !== undefined && min > max) return { room: name, kind }
    }
  }
  return null
}

/** A copy of `values` with one end set, or removed when `value` is null. */
export const withLimitEnd = (
  values: ThresholdValues,
  kind: string,
  end: LimitEnd,
  value: number | null,
): ThresholdValues => {
  const { [end]: _removed, ...otherEnds } = values[kind] ?? {}
  const { [kind]: _metric, ...otherMetrics } = values
  const metricEnds = value === null ? otherEnds : { ...otherEnds, [end]: value }
  return Object.keys(metricEnds).length > 0 ? { ...otherMetrics, [kind]: metricEnds } : otherMetrics
}
