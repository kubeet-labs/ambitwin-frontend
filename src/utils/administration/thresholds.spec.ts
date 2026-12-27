import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { MetricContract } from '@/types/dashboard/table.ts'
import { defaultBuildingThresholds, withLimitEnd } from './thresholds.ts'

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

describe('withLimitEnd', () => {
  it('sets an end, and clearing the last end of a metric drops the metric', () => {
    expect(withLimitEnd({ temperature: { max: 24 } }, 'temperature', 'min', 18)).toEqual({
      temperature: { max: 24, min: 18 },
    })
    expect(withLimitEnd({ temperature: { max: 24 } }, 'temperature', 'max', null)).toEqual({})
  })
})
