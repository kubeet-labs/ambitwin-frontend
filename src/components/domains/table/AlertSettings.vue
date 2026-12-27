<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NotificationType } from '@/types/commons/notification.ts'
import { METRIC_DISPLAY } from '@/utils/dashboard/metricDisplay.ts'
import { useAuthStore } from '@/stores/authentication/authentication.ts'
import { useNotificationStore } from '@/stores/commons/notification.ts'
import FormMessage from '@/components/commons/forms/FormMessage.vue'
import BaseModal from '@/components/commons/overlays/BaseModal.vue'
import IconButton from '@/components/commons/base/IconButton.vue'
import BaseIcon from '@/components/commons/base/BaseIcon.vue'
import ToggleSwitch from '@/components/commons/base/ToggleSwitch.vue'

const props = defineProps<{ domainName: string }>()

const METRICS = Object.values(NotificationType)

const { t } = useI18n()
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const open = ref(false)
const changeFailed = ref(false)

const isOn = (metric: NotificationType) => notificationStore.isSubscribed(props.domainName, metric)
const onCount = computed(() => METRICS.filter(isOn).length)

const openSettings = () => {
  changeFailed.value = false
  open.value = true
}

const toggle = async (metric: NotificationType) => {
  changeFailed.value = false
  try {
    await notificationStore.handleNotificationSubscription(
      authStore.accountName ?? '',
      props.domainName,
      metric,
    )
  } catch (error) {
    console.error(error)
    changeFailed.value = true
  }
}
</script>

<template>
  <IconButton
    :icon="onCount > 0 ? 'bell-ringing' : 'bell-slash'"
    :label="t('domains.administration.alerts.bell', { on: onCount, total: METRICS.length })"
    @click="openSettings"
  />
  <BaseModal
    :open="open"
    size="sm"
    icon="bell-ringing"
    :title="t('domains.administration.alerts.title', { domain: domainName })"
    @close="open = false"
  >
    <label
      v-for="metric in METRICS"
      :key="metric"
      class="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 hover:bg-surface-container-low"
    >
      <span
        class="flex size-7 items-center justify-center rounded-md"
        :class="isOn(metric) ? 'bg-primary/10 text-primary' : 'bg-surface-container text-outline'"
      >
        <BaseIcon :name="METRIC_DISPLAY[metric]?.icon ?? 'bell'" />
      </span>
      <span class="flex-1 text-body-sm font-medium">
        {{ t(`domains.administration.alerts.names.${metric}`) }}
      </span>
      <ToggleSwitch
        size="sm"
        :model-value="isOn(metric)"
        :label="t(`domains.administration.alerts.${metric}`)"
        @update:model-value="toggle(metric)"
      />
    </label>
    <FormMessage v-if="changeFailed" class="mt-3">
      {{ t('domains.administration.alerts.changeFailed') }}
    </FormMessage>
  </BaseModal>
</template>
