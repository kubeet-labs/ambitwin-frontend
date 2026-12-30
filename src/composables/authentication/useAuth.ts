import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authentication/authentication.ts'
import { useSessionExpiry } from '@/composables/authentication/sessionExpiry.ts'
import { stopWebPush } from '@/composables/commons/useWebPushNotifications.ts'

export function useAuth() {
  const authStore = useAuthStore()
  const router = useRouter()
  const { sessionNotice } = useSessionExpiry()

  const handleLogout = async () => {
    void stopWebPush()
    if (!(await authStore.logout())) sessionNotice.value = 'logoutFailed'
    await router.push('/')
  }

  return {
    isLoggedIn: computed(() => authStore.isAuthenticated),
    handleLogout,
  }
}
