import { describe, expect, it } from 'vitest'
import { alignToTimeline, timelineFor, timelineLabel } from './charts.ts'

const now = new Date('2026-09-16T10:44:43Z')

describe('the time axis of a history chart', () => {
  it('has one point per hour for a day, ending on the current hour', () => {
    const timeline = timelineFor('1D', now)
    expect(timeline).toHaveLength(24)
    expect(timeline.at(-1)).toEqual(new Date('2026-09-16T10:00:00Z'))
    expect(timeline[0]).toEqual(new Date('2026-09-15T11:00:00Z'))
  })

  it('has one point per day for a week, cut and labelled in UTC like the history', () => {
    const timeline = timelineFor('1W', now)
    expect(timeline).toHaveLength(7)
    expect(timeline.at(-1)).toEqual(new Date('2026-09-16T00:00:00Z'))
    expect(timelineLabel(timeline.at(-1)!, '1W', 'en')).toBe('Sep 16')
  })

  it('has thirty points for a month', () => {
    expect(timelineFor('1M', now)).toHaveLength(30)
  })
})

describe('placing history points on the axis', () => {
  it('leaves a gap where there is no point and keeps a real zero', () => {
    const timeline = timelineFor('1D', now).slice(-3)
    const points = [
      { timestamp: timeline[1]!.getTime(), value: 0 },
      { timestamp: timeline[2]!.getTime(), value: 4 },
    ]
    expect(alignToTimeline(points, timeline)).toEqual([null, 0, 4])
  })
})
