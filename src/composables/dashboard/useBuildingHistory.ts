import { ref, watchEffect } from 'vue'
import { makeRequest } from '@/composables/commons/useApi.ts'

export interface ApiDataPoint {
  timestamp: number
  value: number
}

export function getBuildingHistory(
  buildingId: any,
  range: any,
  apiType: 'people_count' | 'temperature' | 'indoor_aqi',
  aggMode: any,
) {
  const data = ref<ApiDataPoint[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  watchEffect(async (onCleanup) => {
    if (!buildingId.value) return

    const request = new AbortController()
    onCleanup(() => request.abort())

    isLoading.value = true
    data.value = []
    error.value = null

    try {
      const response = await makeRequest(
        `/telemetry/${apiType}/dashboard?building=${buildingId.value}&timeRange=${range.value}&aggMode=${aggMode.value}`,
        'GET',
        { signal: request.signal },
      )

      if (!response.ok) {
        error.value = 'Fetch failed'
        return
      }

      const result = await response.json()

      data.value = result.data || []
    } catch (err: any) {
      if (request.signal.aborted) return
      error.value = err.message
      console.error(err)
    } finally {
      if (!request.signal.aborted) isLoading.value = false
    }
  })

  return { data, isLoading, error }
}
