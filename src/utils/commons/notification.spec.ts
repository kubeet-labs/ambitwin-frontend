import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type {
  Notification,
  NotificationSubscription,
  StoredAlerts,
} from '@/types/commons/notification.ts'
import { SEVERITY_TONE, alertTime, countUnread, isVisible, mergeAlerts } from './notification.ts'
import { toPreferenceMap } from './notificationPreferences.ts'

const fixtures = join(__dirname, '../../../contracts')
const wire = JSON.parse(readFileSync(join(fixtures, 'notification.json'), 'utf8')) as {
  cases: { name: string; body: Notification }[]
}
const stored = JSON.parse(
  readFileSync(join(fixtures, 'notification-preferences.json'), 'utf8'),
) as { response: { accountPreferences: NotificationSubscription[] } }

const { response: history } = JSON.parse(
  readFileSync(join(fixtures, 'notification-alerts.json'), 'utf8'),
) as { response: StoredAlerts }

const preferences = toPreferenceMap(stored.response.accountPreferences)
const wireCase = (name: string) => wire.cases.find((c) => c.name === name)!.body
const breach = wireCase('temperature breach, scoped to its domain')
const repeated = wireCase('the same breach five minutes later')
const manual = wireCase('warning')

describe('the notification the server sends', () => {
  it.each(wire.cases)('$name has a colour for its severity', ({ body }) => {
    expect(SEVERITY_TONE[body.type]).toBeDefined()
  })
})

describe('which notifications the bell shows', () => {
  it('shows a breach whose metric the account switched on for its domain', () => {
    expect(isVisible(breach, preferences)).toBe(true)
  })

  it('hides a breach whose metric the account switched off', () => {
    expect(isVisible(breach, { eng: { temperature: false } })).toBe(false)
  })

  it('hides a breach the account never chose, since every switch is off by default', () => {
    expect(isVisible({ ...breach, metric: 'co2' }, preferences)).toBe(false)
    expect(isVisible(breach, {})).toBe(false)
  })

  it('always shows a manual alert, which carries no metric', () => {
    expect(isVisible(wireCase('warning'), {})).toBe(true)
  })
})

describe('the rows of the bell', () => {
  it('keeps one row for a breach that goes on, with its latest message', () => {
    expect(mergeAlerts([breach], [repeated])).toEqual([repeated])
  })

  it('keeps the live message when the stored list answers with an older one', () => {
    expect(mergeAlerts([repeated], [breach])).toEqual([repeated])
  })

  it('moves a breach that alerts again to the top', () => {
    expect(mergeAlerts([manual, breach], [repeated])).toEqual([repeated, manual])
  })

  it('gives every message without a breachId its own row', () => {
    const unkept = { ...breach, breachId: undefined, since: undefined }
    const next = { ...repeated, breachId: undefined, since: undefined }

    expect(mergeAlerts([unkept], [next])).toEqual([next, unkept])
  })

  it('keeps the 100 newest', () => {
    const many = Array.from({ length: 101 }, (_, minute) => ({
      ...manual,
      id: `manual-${minute}`,
      timestamp: new Date(Date.UTC(2025, 8, 7, 0, minute)).toISOString(),
    }))

    const rows = mergeAlerts([], many)

    expect(rows).toHaveLength(100)
    expect(rows[0]!.id).toBe('manual-100')
  })
})

describe('the unread counter', () => {
  it('leaves out a breach that began before the person last looked, even if it goes on', () => {
    expect(countUnread(history.alerts, history.seenUntil)).toBe(0)
  })

  it('counts a breach that began after', () => {
    expect(countUnread(history.alerts, '2025-09-07T13:19:59.999Z')).toBe(1)
  })

  it('counts everything for a person who never looked', () => {
    expect(countUnread([repeated, manual], null)).toBe(2)
  })

  it('judges a message without a start by when it was sent', () => {
    expect(countUnread([manual], '2025-09-07T13:20:00.000Z')).toBe(1)
    expect(countUnread([manual], '2025-09-07T13:22:00.000Z')).toBe(0)
  })
})

describe('the time on a row', () => {
  const now = new Date(2026, 0, 2, 8, 0)
  const at = (day: number, hour: number) => new Date(2026, 0, day, hour, 5).toISOString()

  it('is only the hour today', () => {
    expect(alertTime(at(2, 3), 'it', now)).toBe('03:05')
  })

  it('names the day when it is not today', () => {
    expect(alertTime(at(1, 23), 'it', now)).toBe('1 gen, 23:05')
  })
})
