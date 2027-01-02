import { defineStore } from 'pinia'
import { makeRequest, readErrorMessage } from '@/composables/commons/useApi.ts'
import { useAuthStore } from '@/stores/authentication/authentication.ts'
import type { Notification, NotificationType, StoredAlerts } from '@/types/commons/notification.ts'
import { countUnread, isVisible, mergeAlerts } from '@/utils/commons/notification.ts'
import { preferenceRequest, toPreferenceMap } from '@/utils/commons/notificationPreferences.ts'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    notificationPreferences: {} as Record<string, Record<string, boolean>>,
    alerts: [] as Notification[],
    seenUntil: null as string | null,
  }),

  getters: {
    isSubscribed: (state) => (domainName: string, type: NotificationType) =>
      state.notificationPreferences[domainName]?.[type] ?? false,
    unreadCount: (state) => countUnread(state.alerts, state.seenUntil),
  },

  actions: {
    receiveAlert(alert: Notification) {
      if (isVisible(alert, this.notificationPreferences)) {
        this.alerts = mergeAlerts(this.alerts, [alert])
      }
    },

    // A failure is only logged: live alerts do not need the stored ones.
    async loadAlerts() {
      const authStore = useAuthStore()
      const accountId = authStore.accountId
      try {
        const response = await makeRequest('/notification/alerts')
        if (!response.ok) throw new Error(await readErrorMessage(response))
        const stored = (await response.json()) as StoredAlerts
        // the answer may arrive after a logout, when the bell belongs to someone else
        if (authStore.accountId !== accountId) return
        this.alerts = mergeAlerts(this.alerts, stored.alerts)
        this.seenUntil = stored.seenUntil
      } catch (error) {
        console.error('Failed to load the alerts', error)
      }
    },

    async markAlertsSeen() {
      // the newest row's own time, because this device's clock may be wrong
      this.seenUntil = this.alerts[0]?.timestamp ?? this.seenUntil
      try {
        const response = await makeRequest('/notification/alerts/seen', 'POST')
        if (!response.ok) throw new Error(await readErrorMessage(response))
      } catch (error) {
        console.error('Failed to mark the alerts as seen', error)
      }
    },

    async fetchAccountNotificationPreference() {
      const response = await makeRequest('/notification/preferences')

      if (!response.ok) {
        console.error(`Failed to fetch preferences: ${await readErrorMessage(response)}`)
        return
      }

      const data = await response.json()
      this.notificationPreferences = toPreferenceMap(data.accountPreferences)
    },

    async handleNotificationSubscription(
      accountName: string,
      domainName: string,
      type: NotificationType,
    ) {
      const currentValue = this.isSubscribed(domainName, type)

      const response = await makeRequest('/notification/preferences', 'POST', {
        body: JSON.stringify(preferenceRequest(accountName, domainName, type, !currentValue)),
      })

      if (!response.ok) {
        throw new Error(`Failed to update preference: ${await readErrorMessage(response)}`)
      }

      // Optimistically update the UI store
      if (!this.notificationPreferences[domainName]) {
        this.notificationPreferences[domainName] = {}
      }
      this.notificationPreferences[domainName][type] = !currentValue
    },
  },
})
