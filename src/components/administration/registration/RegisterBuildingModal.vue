<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { PlanError, type ExtractionResult } from '@/utils/administration/floorplan/draft.ts'
import { extractPlans, type PlanUpload } from '@/utils/administration/floorplan/index.ts'
import { useBuildingDraft } from '@/composables/administration/useBuildingDraft.ts'
import { findInvertedLimit } from '@/utils/administration/thresholds.ts'
import { METRIC_I18N_KEY } from '@/utils/dashboard/metrics.ts'
import BaseModal from '@/components/commons/overlays/BaseModal.vue'
import BaseButton from '@/components/commons/base/BaseButton.vue'
import BaseIcon from '@/components/commons/base/BaseIcon.vue'
import FormMessage from '@/components/commons/forms/FormMessage.vue'
import SourcePicker from '@/components/administration/registration/SourcePicker.vue'
import PlanCalibration from '@/components/administration/registration/PlanCalibration.vue'
import BuildingThresholds from '@/components/administration/registration/BuildingThresholds.vue'
import DraftRoomCard from '@/components/administration/registration/DraftRoomCard.vue'
import PlanUploadModal from '@/components/administration/registration/PlanUploadModal.vue'
import BuildingPreviewModal from '@/components/administration/registration/BuildingPreviewModal.vue'

const props = defineProps<{ open: boolean; domainName: string }>()

const emit = defineEmits<{ close: [] }>()

const { t } = useI18n()
const {
  draft,
  metricsWithLimits,
  hasData,
  isSubmitting,
  loadFromJson,
  updateBuilding,
  updateRoom,
  clear,
  submit,
} = useBuildingDraft()

const error = ref<string | null>(null)
const isStillPreparing = ref(false)
// The drawings are kept, so a new scale re-extracts without a second upload.
const planUploads = ref<PlanUpload[]>([])
const unitsPerMetre = ref(1)
const planWarnings = ref<ExtractionResult['warnings']>([])
const dialog = ref<'plans' | 'preview' | null>(null)

const limitError = computed(() => {
  const inverted = draft.value && findInvertedLimit(draft.value.thresholds, draft.value.rooms)
  if (!inverted) return null
  return t('model.register.limitInverted', {
    place: inverted.room ?? t('model.register.wholeBuilding'),
    metric: t(METRIC_I18N_KEY[inverted.kind] ?? inverted.kind),
  })
})
const canSave = computed(() => hasData.value && !isSubmitting.value && !limitError.value)

const reset = () => {
  error.value = null
  isStillPreparing.value = false
  planWarnings.value = []
  planUploads.value = []
  clear()
}

const loadModel = async (building: unknown) => {
  try {
    await loadFromJson(building)
  } catch (cause) {
    console.error(cause)
    error.value = t('model.register.catalogFailed')
  }
}

// Room ids come from labels and floor, not order, so edited room settings survive a re-extraction.
const applyPlans = async () => {
  if (planUploads.value.length === 0) return
  error.value = null
  let extraction: ExtractionResult
  try {
    extraction = await extractPlans(planUploads.value, {
      name: draft.value?.name?.trim() || planUploads.value[0]!.name.replace(/\.[^.]+$/, ''),
      unitsPerMetre: unitsPerMetre.value,
    })
  } catch (cause) {
    console.error(cause)
    planWarnings.value = []
    error.value =
      cause instanceof PlanError
        ? t(`model.register.plan.errors.${cause.code}`, cause.values)
        : t('model.register.plan.invalid')
    return
  }
  planWarnings.value = extraction.warnings
  await loadModel(extraction.building)
}

watch(unitsPerMetre, (scale) => {
  if (scale > 0) applyPlans()
})

const onPlans = async (uploads: PlanUpload[], scale: number) => {
  dialog.value = null
  reset()
  planUploads.value = uploads
  unitsPerMetre.value = scale
  await applyPlans()
}

const onJson = async (file: File) => {
  reset()
  let building: unknown
  try {
    building = JSON.parse(await file.text())
  } catch {
    error.value = t('model.register.invalidJson')
    return
  }
  await loadModel(building)
}

const close = () => {
  reset()
  emit('close')
}

const save = async () => {
  if (!canSave.value) return
  try {
    if (await submit(props.domainName)) return close()
    // The server goes on alone: an empty form is what stops a second building.
    reset()
    isStillPreparing.value = true
  } catch (cause) {
    console.error(cause)
    error.value = t('model.register.saveFailed')
  }
}
</script>

<template>
  <BaseModal
    :open="open"
    size="xl"
    icon="buildings"
    :title="t('model.register.title')"
    :subtitle="domainName"
    @close="close"
  >
    <div class="space-y-6">
      <SourcePicker :disabled="isSubmitting" @json="onJson" @plans="dialog = 'plans'" />

      <FormMessage v-if="error">{{ error }}</FormMessage>
      <FormMessage v-if="isStillPreparing" tone="info">
        {{ t('model.register.stillPreparing') }}
      </FormMessage>

      <PlanCalibration
        v-if="planUploads.length"
        v-model:scale="unitsPerMetre"
        :count="planUploads.length"
        :warnings="planWarnings"
        @change="dialog = 'plans'"
      />

      <template v-if="hasData && draft">
        <div
          class="flex flex-col items-start justify-between gap-3 rounded-2xl bg-primary/8 p-4 sm:flex-row sm:items-center"
        >
          <p class="flex items-center gap-2 text-body-sm text-on-surface">
            <BaseIcon name="info" class="shrink-0 text-primary" />
            {{ t('model.register.preview.explain') }}
          </p>
          <BaseButton size="sm" icon="eye" @click="dialog = 'preview'">
            {{ t('model.register.preview.button') }}
          </BaseButton>
        </div>

        <BuildingThresholds :draft="draft" :metrics="metricsWithLimits" @update="updateBuilding" />

        <section class="space-y-3">
          <h3 class="flex items-center gap-2 text-label-header uppercase text-on-surface-variant">
            <BaseIcon name="door" />
            {{ t('model.register.rooms') }}
            <span class="rounded-full bg-surface-container px-1.5">{{ draft.rooms.length }}</span>
          </h3>
          <DraftRoomCard
            v-for="room in draft.rooms"
            :key="room.id"
            :room="room"
            :metrics="metricsWithLimits"
            :building-thresholds="draft.thresholds"
            @update="updateRoom(room.id, $event)"
          />
        </section>
      </template>
    </div>

    <template #footer>
      <FormMessage v-if="limitError" class="mr-auto">{{ limitError }}</FormMessage>
      <BaseButton variant="ghost" @click="close">{{ t('commons.cancel') }}</BaseButton>
      <BaseButton
        variant="primary"
        icon="check"
        :disabled="!canSave"
        :loading="isSubmitting"
        @click="save"
      >
        {{ isSubmitting ? t('model.register.saving') : t('commons.save') }}
      </BaseButton>
    </template>
  </BaseModal>

  <PlanUploadModal :open="dialog === 'plans'" @close="dialog = null" @confirm="onPlans" />
  <BuildingPreviewModal
    :open="dialog === 'preview'"
    :rooms="draft?.rooms ?? []"
    @close="dialog = null"
  />
</template>
