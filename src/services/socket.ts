import { io, type Socket } from 'socket.io-client'
import { reactive } from 'vue'
import { useAuthStore } from '@/stores/authentication/authentication'
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/commons/socket.ts'
import { useNotificationStore } from '@/stores/commons/notification.ts'

export const socketState = reactive({
  connected: false,
})

const URL = import.meta.env.VITE_SERVER_URL || ''

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(URL, {
  autoConnect: false,
  transports: ['websocket'],
  withCredentials: true,
})

socket.on('connect', () => {
  socketState.connected = true
  // at every connection, so alerts sent while it was down are not lost
  void useNotificationStore().loadAlerts()
})

const RECONNECT_DELAY_MS = 3000
let retryTimer: ReturnType<typeof setTimeout> | undefined

const scheduleReconnect = () => {
  clearTimeout(retryTimer)
  retryTimer = setTimeout(() => {
    const authStore = useAuthStore()
    // someone who logged out meanwhile must not be signed back in by a cookie that survived
    if (!authStore.isAuthenticated) return
    void authStore.hydrate(true).then(() => {
      if (authStore.isAuthenticated) socket.connect()
    })
  }, RECONNECT_DELAY_MS)
}

socket.on('disconnect', (reason) => {
  socketState.connected = false
  if (reason === 'io server disconnect') scheduleReconnect()
})

socket.on('connect_error', (error) => {
  console.error('[socket] connect_error', error)
  scheduleReconnect()
})

socket.on('notification', (data) => {
  useNotificationStore().receiveAlert(data)
})
