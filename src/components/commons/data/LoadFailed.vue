<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import BaseButton from '@/components/commons/base/BaseButton.vue'
import FormMessage from '@/components/commons/forms/FormMessage.vue'

defineProps<{ message: string }>()

defineEmits<{ retry: [] }>()

const { t } = useI18n()
</script>

<template>
  <FormMessage>
    <div class="flex flex-wrap items-center justify-between gap-2">
      {{ message }}
      <BaseButton size="sm" @click="$emit('retry')">{{ t('commons.retry') }}</BaseButton>
    </div>
  </FormMessage>
</template>
