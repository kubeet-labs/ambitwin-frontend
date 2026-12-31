import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { MetricContract } from '@/types/dashboard/table.ts'
import {
  type ThresholdValues,
  defaultBuildingThresholds,
  findInvertedLimit,
  withLimitEnd,
} from './thresholds.ts'

const fixture = join(__dirname, '../../../contracts/metric-contract.json')
const catalog = (JSON.parse(readFileSync(fixture, 'utf8')) as { metrics: MetricContract[] }).metrics

describe('defaultBuildingThresholds', () => {
  it('starts every end the catalog gives a number, and skips ends with none', () => {
    expect(defaultBuildingThresholds(catalog)).toEqual({
      temperature: { min: 18, max: 27 },
      co2: { max: 1000 },
      indoor_aqi: { max: 75 },
      humidity: { min: 30, max: 60 },
    })
  })
})

describe('findInvertedLimit', () => {
  const building = { temperature: { min: 18, max: 27 } }
  const lobby = (thresholds: ThresholdValues) => [{ name: 'Lobby', thresholds }]

  it('finds a min above the max of the building or of a room', () => {
    const upsideDown = { temperature: { min: 30, max: 10 } }
    expect(findInvertedLimit(upsideDown, [])).toEqual({ room: null, kind: 'temperature' })
    expect(findInvertedLimit(building, lobby(upsideDown))).toEqual({
      room: 'Lobby',
      kind: 'temperature',
    })
  })

  it('takes the end a room leaves empty from the building', () => {
    const inverted = { room: 'Lobby', kind: 'temperature' }
    expect(findInvertedLimit(building, lobby({ temperature: { max: 15 } }))).toEqual(inverted)
    expect(findInvertedLimit(building, lobby({ temperature: { max: 20 } }))).toBeNull()
  })

  it('accepts equal ends and a limit with one end', () => {
    expect(findInvertedLimit({ temperature: { min: 20, max: 20 }, co2: { max: 0 } }, [])).toBeNull()
  })
})

describe('withLimitEnd', () => {
  it('sets an end, and clearing the last end of a metric drops the metric', () => {
    expect(withLimitEnd({ temperature: { max: 24 } }, 'temperature', 'min', 18)).toEqual({
      temperature: { max: 24, min: 18 },
    })
    expect(withLimitEnd({ temperature: { max: 24 } }, 'temperature', 'max', null)).toEqual({})
  })
})
