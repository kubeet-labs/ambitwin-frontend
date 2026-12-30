import { ref, computed, watch, type Ref } from 'vue'
import { makeRequest } from '@/composables/commons/useApi.ts'
import { fetchMetricCatalog } from '@/composables/dashboard/metricCatalog.ts'
import type { TableHeader } from '@/types/dashboard/table.ts'
import type { MetricContract } from '@/types/dashboard/table.ts'
import {
  headerId,
  headerFromMetric,
  enrichHeader,
  metricKeyToHeader,
} from '@/utils/dashboard/metrics.ts'

export function useColumnManager(
  headers: Ref<TableHeader[]>,
  selectedBuildingId: Ref<string | undefined>,
  onSaved: (headers: TableHeader[]) => void,
) {
  const localHeaders = ref<TableHeader[]>(headers.value.map(enrichHeader))

  watch(
    headers,
    (incoming) => {
      if (!isEditMode.value) localHeaders.value = incoming.map(enrichHeader)
    },
    { deep: true },
  )

  const isEditMode = ref(false)
  const isSavingPreferences = ref(false)
  const saveFailed = ref(false)
  const availableMetrics = ref<MetricContract[]>([])
  const isFetchingMetrics = ref(false)

  // A failed fetch and a genuinely empty catalog must not look the same: the panel
  // renders "every column is already shown" for an empty list, so a 2xx with an
  // unparseable body used to read as "nothing to add" with only a console error.
  const metricsFailed = ref(false)

  const fetchAvailableMetrics = async () => {
    if (availableMetrics.value.length > 0) return
    isFetchingMetrics.value = true
    metricsFailed.value = false
    try {
      availableMetrics.value = await fetchMetricCatalog()
    } catch (e) {
      metricsFailed.value = true
      console.error('[useColumnManager] Failed to fetch metrics catalog:', e)
    } finally {
      isFetchingMetrics.value = false
    }
  }

  watch(isEditMode, async (active) => {
    saveFailed.value = false
    if (active) await fetchAvailableMetrics()
    else closeAllPanels()
  })

  // Until the building's own columns are here, a save would write another building's to it.
  const columnsReady = ref(false)

  const loadColumns = async () => {
    const buildingId = selectedBuildingId.value
    let columns: string[] = []
    if (buildingId) {
      try {
        const res = await makeRequest(`/dashboard/preferences/${buildingId}`)
        if (res.ok) columns = (await res.json()).allowed_columns ?? []
      } catch (e) {
        console.error('[useColumnManager] Failed to fetch building preferences:', e)
      }
    }
    // the user may have switched building while this was in flight
    if (selectedBuildingId.value !== buildingId) return
    // Fallback: keep whatever the parent prop provides
    localHeaders.value =
      columns.length > 0 ? columns.map(metricKeyToHeader) : headers.value.map(enrichHeader)
    columnsReady.value = true
  }

  watch(
    selectedBuildingId,
    (buildingId) => {
      saveFailed.value = false
      isEditMode.value = false
      columnsReady.value = false
      if (buildingId) void loadColumns()
    },
    { immediate: true },
  )

  const activeHeaderKey = ref<string | null>(null)
  const dropdownPos = ref({ top: 0, left: 0 })
  const showAddPanel = ref(false)

  const closeAllPanels = () => {
    activeHeaderKey.value = null
    showAddPanel.value = false
  }

  const handleColumnClick = (header: TableHeader, event: MouseEvent) => {
    if (!isEditMode.value) return
    showAddPanel.value = false

    const id = headerId(header)
    if (activeHeaderKey.value === id) {
      activeHeaderKey.value = null
      return
    }

    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    dropdownPos.value = {
      top: rect.bottom + 4,
      left: Math.min(rect.left, window.innerWidth - 276),
    }
    activeHeaderKey.value = id
  }

  const handleDeleteColumn = (header: TableHeader) => {
    const id = headerId(header)
    localHeaders.value = localHeaders.value.filter((h) => headerId(h) !== id)
    if (activeHeaderKey.value === id) activeHeaderKey.value = null
  }

  const handleSwapColumn = (metric: MetricContract) => {
    if (!activeHeaderKey.value) return
    const alreadyUsed = localHeaders.value.some(
      (h) => headerId(h) === metric.kind && headerId(h) !== activeHeaderKey.value,
    )
    if (alreadyUsed) return
    const idx = localHeaders.value.findIndex((h) => headerId(h) === activeHeaderKey.value)
    if (idx !== -1) {
      localHeaders.value[idx] = headerFromMetric(metric, localHeaders.value[idx]?.cellClass)
    }
    activeHeaderKey.value = null
  }

  const handleAddColumn = (metric: MetricContract) => {
    if (localHeaders.value.some((h) => headerId(h) === metric.kind)) return
    localHeaders.value.push(headerFromMetric(metric))
    showAddPanel.value = false
  }

  const handleAddNew = () => {
    showAddPanel.value = !showAddPanel.value
    activeHeaderKey.value = null
  }

  const handleReorderColumns = (from: number, to: number) => {
    const reordered = [...localHeaders.value]
    const [moved] = reordered.splice(from, 1) as [TableHeader]
    reordered.splice(to, 0, moved)
    localHeaders.value = reordered
  }

  const savePreferences = async () => {
    isSavingPreferences.value = true
    saveFailed.value = false
    try {
      if (selectedBuildingId.value) {
        const allowedColumns = localHeaders.value.map((h) => h.metricKey ?? h.key)
        const response = await makeRequest(
          `/dashboard/preferences/${selectedBuildingId.value}`,
          'POST',
          { body: JSON.stringify({ allowed_columns: allowedColumns }) },
        )
        // a refused save must keep the editor open, not look saved
        if (!response.ok) throw new Error(`saving columns failed: ${response.status}`)
      }
      onSaved([...localHeaders.value])
      isEditMode.value = false
    } catch (e) {
      saveFailed.value = true
      console.error('[useColumnManager] Failed to save column preferences:', e)
    } finally {
      isSavingPreferences.value = false
    }
  }

  const cancelEdit = async () => {
    isEditMode.value = false
    await loadColumns()
  }

  const addableMetrics = computed(() =>
    availableMetrics.value.filter((m) => !localHeaders.value.some((h) => headerId(h) === m.kind)),
  )

  const swappableMetrics = computed(() => {
    const usedByOtherColumns = new Set(
      localHeaders.value
        .filter((h) => headerId(h) !== activeHeaderKey.value)
        .map((h) => headerId(h)),
    )
    return availableMetrics.value.filter(
      (m) => m.kind !== activeHeaderKey.value && !usedByOtherColumns.has(m.kind),
    )
  })

  const activeHeader = computed(
    () => localHeaders.value.find((h) => headerId(h) === activeHeaderKey.value) ?? null,
  )

  return {
    localHeaders,
    columnsReady,
    isEditMode,
    isSavingPreferences,
    saveFailed,
    availableMetrics,
    metricsFailed,
    isFetchingMetrics,
    activeHeaderKey,
    dropdownPos,
    showAddPanel,
    addableMetrics,
    retryMetrics: async () => {
      availableMetrics.value = []
      await fetchAvailableMetrics()
    },
    swappableMetrics,
    activeHeader,
    handleColumnClick,
    handleDeleteColumn,
    handleSwapColumn,
    handleAddColumn,
    handleAddNew,
    handleReorderColumns,
    closeAllPanels,
    savePreferences,
    cancelEdit,
  }
}
