<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSensorEditor } from '@/composables/digital-twin/useSensorEditor.ts'
import { useDeviceKinds } from '@/composables/digital-twin/useDeviceKinds.ts'
import { ROUTER_TYPE, sensorIcon } from '@/utils/digital-twin/sensors.ts'
import { isAreaTaken } from '@/utils/digital-twin/sensorDraft.ts'
import type { SensorRow } from '@/utils/digital-twin/sensorDraft.ts'
import BaseIcon from '@/components/commons/base/BaseIcon.vue'
import IconButton from '@/components/commons/base/IconButton.vue'
import TextInput from '@/components/commons/forms/TextInput.vue'

const props = defineProps<{ row: SensorRow }>()

const { t } = useI18n()
const { rows, isEditing, rename, setArea, remove } = useSensorEditor()
const { labelOf } = useDeviceKinds()

const renaming = ref(false)
const newName = ref('')
const nameInput = ref<HTMLInputElement | null>(null)

const startRename = async () => {
  renaming.value = true
  newName.value = props.row.name
  await nextTick()
  nameInput.value?.select()
}

const commitRename = () => {
  const name = newName.value.trim()
  if (name && name !== props.row.name) rename(props.row.target, name)
  renaming.value = false
}

const newArea = ref('')
watch(
  () => props.row.area,
  (area) => (newArea.value = area ?? ''),
  { immediate: true },
)
const areaTaken = computed(() => isAreaTaken(rows.value, newArea.value, props.row.key))

/** A blank or taken area goes back to what it was. */
const commitArea = () => {
  const area = newArea.value.trim()
  if (area && !areaTaken.value && area !== props.row.area) setArea(props.row.target, area)
  newArea.value = props.row.area ?? ''
}
</script>

<template>
  <li
    class="space-y-1.5 rounded-lg bg-surface-container-low px-2 py-1.5"
    :class="{ 'outline-1 outline-dashed outline-primary/60': row.state !== 'saved' }"
  >
    <div class="flex items-center gap-2">
      <BaseIcon :name="sensorIcon(row.sensorType)" class="shrink-0 text-on-surface-variant" />

      <input
        v-if="renaming"
        ref="nameInput"
        v-model="newName"
        class="min-w-0 flex-1 rounded bg-surface-container-lowest px-1.5 py-0.5 text-sm ring-1 ring-outline-variant focus:outline-none focus:ring-primary"
        :aria-label="t('model.sensors.nameLabel')"
        @keydown.enter.prevent="commitRename"
        @keydown.esc.prevent="renaming = false"
        @blur="commitRename"
      />
      <span v-else class="min-w-0 flex-1">
        <span class="block truncate text-sm">{{ row.name }}</span>
        <span class="block truncate text-[0.7rem] text-on-surface-variant">
          {{ labelOf(row.sensorType) }}<template v-if="row.area"> · {{ row.area }}</template>
        </span>
      </span>

      <span
        v-if="row.state !== 'saved'"
        class="rounded-full bg-primary/10 px-1.5 text-[0.65rem] font-medium text-primary"
      >
        {{ row.state === 'new' ? t('model.sensors.newBadge') : t('model.sensors.editedBadge') }}
      </span>

      <template v-if="isEditing && !renaming">
        <IconButton
          icon="pencil-simple"
          size="sm"
          :label="t('model.sensors.rename')"
          @click="startRename"
        />
        <IconButton
          icon="trash"
          size="sm"
          variant="danger"
          :label="t('model.sensors.remove')"
          @click="remove(row.target)"
        />
      </template>
    </div>

    <template v-if="isEditing && row.sensorType === ROUTER_TYPE">
      <TextInput
        v-model="newArea"
        size="sm"
        :invalid="areaTaken"
        :aria-label="t('model.sensors.areaLabel')"
        :placeholder="t('model.sensors.areaPlaceholder')"
        @change="commitArea"
      />
      <p v-if="areaTaken" class="text-sm text-error">{{ t('model.sensors.areaTaken') }}</p>
    </template>

    <slot v-if="isEditing" />
  </li>
</template>
