<script setup lang="ts">
import { onMounted, ref, toRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { toggleSimulator, useIsRunning } from '@/composables/dashboard/simulator.ts'
import BaseButton from '@/components/commons/base/BaseButton.vue'
import StatusDot from '@/components/commons/base/StatusDot.vue'

const props = defineProps<{ buildingId?: string }>()

const { t } = useI18n()
const { isSimRunning, refetch } = useIsRunning(toRef(props, 'buildingId'))
const toggleFailed = ref(false)

// The simulator reports its new state a moment after the toggle returns.
const SETTLE_MS = 500

const toggle = async () => {
  if (!props.buildingId) return
  toggleFailed.value = false
  try {
    await toggleSimulator(props.buildingId, isSimRunning.value ? 'stop' : 'start')
    isSimRunning.value = !isSimRunning.value
    setTimeout(refetch, SETTLE_MS)
  } catch (error) {
    console.error('Simulator toggle failed', error)
    toggleFailed.value = true
    refetch()
  }
}

onMounted(refetch)
</script>

<template>
  <BaseButton
    size="sm"
    :variant="isSimRunning ? 'tonal' : 'secondary'"
    :disabled="!buildingId"
    @click="toggle"
  >
    <StatusDot v-if="isSimRunning" pulse />
    {{
      isSimRunning ? t('dashboard.table.buttons.simStop') : t('dashboard.table.buttons.simStart')
    }}
  </BaseButton>
  <p v-if="toggleFailed" role="alert" class="text-body-sm text-error">
    {{ t('dashboard.charts.simulatorFailed') }}
  </p>
</template>
