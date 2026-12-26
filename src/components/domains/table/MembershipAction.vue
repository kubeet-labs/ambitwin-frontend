<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import BaseButton from '@/components/commons/base/BaseButton.vue'

defineProps<{ isMember: boolean; busy: boolean }>()

defineEmits<{ join: []; leave: [] }>()

const { t } = useI18n()
</script>

<template>
  <BaseButton
    v-if="isMember"
    size="sm"
    variant="ghost"
    icon="user-minus"
    :loading="busy"
    @click="$emit('leave')"
  >
    {{ t('domains.actions.leave') }}
  </BaseButton>
  <BaseButton
    v-else
    size="sm"
    variant="tonal"
    icon="user-plus"
    :loading="busy"
    @click="$emit('join')"
  >
    {{ t('domains.actions.join') }}
  </BaseButton>
</template>
