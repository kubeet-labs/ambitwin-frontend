export type Severity = 'info' | 'warning' | 'danger'

export interface Notification {
  id: string
  type: Severity
  title: string
  message: string
  timestamp: string
  domainName: string
  metric?: string
  icon?: string
  /** The same on every message of one breach. */
  breachId?: string
  /** When the breach began. Comes with breachId. */
  since?: string
}

export interface StoredAlerts {
  alerts: Notification[]
  seenUntil: string | null
}

export enum NotificationType {
  TEMPERATURE = 'temperature',
  PEOPLE_COUNT = 'people_count',
  CO2 = 'co2',
  INDOOR_AQI = 'indoor_aqi',
  HUMIDITY = 'humidity',
}

export interface ISubscriptionPreference {
  notificationType: NotificationType
  isSubscribed: boolean
}

export interface NotificationSubscription {
  accountName: string
  domainName: string
  preferences: ISubscriptionPreference[]
  createdAt: string
}
