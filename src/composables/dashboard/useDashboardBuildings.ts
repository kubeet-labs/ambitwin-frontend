import { computed, onMounted, ref } from 'vue'
import { useBuildingsStore } from '@/stores/digital-twin/buildings.ts'
import { useDomainsStore } from '@/stores/domains/domain.ts'
import { roomsToRows } from '@/utils/dashboard/dashboard.ts'

/** The buildings the dashboard can show, the chosen one, and its rooms as table rows. */
export function useDashboardBuildings() {
  const domainsStore = useDomainsStore()
  const buildingsStore = useBuildingsStore()

  const selectedId = ref<string>()
  const isLoading = ref(true)
  const loadFailed = ref(false)

  const options = computed(() =>
    buildingsStore.all.map((building) => ({
      value: building.id,
      label: building.name?.trim() || building.id,
    })),
  )

  const rooms = computed(() => {
    const building = selectedId.value ? buildingsStore.getById(selectedId.value) : undefined
    return roomsToRows(building?.rooms ?? [])
  })

  const load = async () => {
    try {
      await domainsStore.fetchMemberships()
      await buildingsStore.fetch(domainsStore.memberships ?? [])
      loadFailed.value = false
    } catch (error) {
      loadFailed.value = true
      console.error('Error loading dashboard buildings:', error)
    } finally {
      selectedId.value ??= options.value[0]?.value
      isLoading.value = false
    }
  }
  onMounted(load)

  return { options, selectedId, rooms, isLoading, loadFailed, load }
}
