<script setup lang="ts">
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { question } from '@/composables/commons/confirmation.ts'
import BaseButton from '@/components/commons/base/BaseButton.vue'
import BaseModal from '@/components/commons/overlays/BaseModal.vue'

const { t } = useI18n()
const route = useRoute()

// The question belongs to the page that asked it.
watch(
  () => route.fullPath,
  () => question.value?.answer(false),
)
</script>

<template>
  <!-- Mounted per question: a dialog already open would otherwise cover it. -->
  <BaseModal
    v-if="question"
    open
    size="sm"
    :icon="question.icon"
    :title="question.title"
    @close="question?.answer(false)"
  >
    <p v-if="question.text" class="text-body-md text-on-surface-variant">{{ question.text }}</p>
    <template #footer>
      <BaseButton variant="ghost" @click="question?.answer(false)">
        {{ t('commons.cancel') }}
      </BaseButton>
      <BaseButton variant="danger" :icon="question?.icon" @click="question?.answer(true)">
        {{ question?.action }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
