import type { ApiDataPoint } from '@/composables/dashboard/useBuildingHistory.ts'

export type TimeRange = '1D' | '1W' | '1M'
export type Aggregation = 'sum' | 'avg' | 'min' | 'max'

export const TIME_RANGES: TimeRange[] = ['1D', '1W', '1M']
export const AGGREGATIONS: Aggregation[] = ['avg', 'sum', 'min', 'max']

const HOUR = 60 * 60 * 1000
const BUCKETS: Record<TimeRange, [count: number, step: number]> = {
  '1D': [24, HOUR],
  '1W': [7, 24 * HOUR],
  '1M': [30, 24 * HOUR],
}

/** The buckets history comes back in, cut in UTC: hourly for a day, daily otherwise, oldest first. */
export function timelineFor(range: TimeRange, now = new Date()): Date[] {
  const [count, step] = BUCKETS[range]
  const end = Math.floor(now.getTime() / step) * step
  return Array.from({ length: count }, (_, i) => new Date(end - (count - 1 - i) * step))
}

/** One value per bucket; a bucket with no point is null, which the chart draws as a gap. */
export function alignToTimeline(points: ApiDataPoint[], timeline: Date[]): (number | null)[] {
  const byTime = new Map(points.map((point) => [Number(point.timestamp), point.value]))
  return timeline.map((date) => byTime.get(date.getTime()) ?? null)
}

export function timelineLabel(date: Date, range: TimeRange, locale?: string): string {
  return range === '1D'
    ? date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' })
}
