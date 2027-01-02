import type { Notification, Severity } from '@/types/commons/notification.ts'
import type { Tone } from '@/utils/commons/tone.ts'
import type { PreferenceMap } from '@/utils/commons/notificationPreferences.ts'

export const SEVERITY_TONE: Record<Severity, Tone> = {
  info: 'tertiary',
  warning: 'warning',
  danger: 'danger',
}

/** Whether the bell shows it: a breach only if the account switched its metric on for that domain. */
export const isVisible = (notification: Notification, preferences: PreferenceMap): boolean =>
  // No metric means a manual alert: there is no switch to consult.
  !notification.metric || preferences[notification.domainName]?.[notification.metric] === true

const MAX_ROWS = 100

/** One row per breach, the newest message of each, newest first. */
export const mergeAlerts = (rows: Notification[], incoming: Notification[]): Notification[] => {
  const newest = new Map<string, Notification>()
  for (const alert of [...rows, ...incoming]) {
    const key = alert.breachId ?? alert.id
    const known = newest.get(key)
    if (!known || alert.timestamp > known.timestamp) newest.set(key, alert)
  }
  return [...newest.values()]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, MAX_ROWS)
}

/** A breach already seen does not count again while it goes on, so its start decides. */
export const countUnread = (rows: Notification[], seenUntil: string | null): number =>
  rows.filter((row) => !seenUntil || (row.since ?? row.timestamp) > seenUntil).length

/** The hour, with the day when it is not today. */
export const alertTime = (timestamp: string, locale: string, now = new Date()): string => {
  const date = new Date(timestamp)
  const isToday = date.toDateString() === now.toDateString()
  return date.toLocaleString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    ...(!isToday && { day: 'numeric', month: 'short' }),
  })
}
