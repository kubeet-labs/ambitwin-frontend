import { defineStore } from 'pinia'
import { makeRequest } from '@/composables/commons/useApi.ts'
import type { Building } from '@/types/digital-twin/building'
import type { DomainMembership } from '@/types/domains/domain'
import {
  buildingTemperaturePatch,
  roomTemperaturePatch,
  type ThresholdPatch,
} from '@/utils/digital-twin/thresholds.ts'

async function patchThreshold({ path, body }: ThresholdPatch): Promise<void> {
  const res = await makeRequest(path, 'PATCH', { body: JSON.stringify(body) })
  if (!res.ok) throw new Error(`Failed to update threshold: ${res.status}`)
}

const PROVISIONING_POLL_MS = 500
const PROVISIONING_TIMEOUT_MS = 30_000

// Whether an accepted upload became a twin while we waited. `ready` also means its thresholds
// are stored. Only `failed` throws: any other trouble leaves the server working on it.
async function awaitProvisioned(buildingId: string): Promise<boolean> {
  const deadline = Date.now() + PROVISIONING_TIMEOUT_MS

  while (Date.now() < deadline) {
    const status = await makeRequest(`/twin/building/${buildingId}/status`)
      .then(async (res) => (res.ok ? (await res.json()).status : null))
      .catch(() => null)

    if (status === 'ready') return true
    if (status === 'failed') throw new Error('Failed to build the twin model')
    await new Promise((resolve) => setTimeout(resolve, PROVISIONING_POLL_MS))
  }
  return false
}

export const useBuildingsStore = defineStore('buildings', {
  state: () => ({
    byDomain: {} as Record<string, Building[]>,
    loading: false,
    _fetchPromise: null as Promise<void> | null,
  }),

  getters: {
    // Flat deduplicated list across all domains
    all(state): Building[] {
      const seen = new Set<string>()
      return Object.values(state.byDomain)
        .flat()
        .filter((b) => {
          if (seen.has(b.id)) return false
          seen.add(b.id)
          return true
        })
    },
    getById(): (id: string) => Building | undefined {
      return (id: string) => {
        return this.all.find((building) => building.id === id)
      }
    },
  },

  actions: {
    /** Rejects if any domain failed: the others are stored, and the next call asks again for it. */
    async fetch(memberships: DomainMembership[]): Promise<void> {
      if (this._fetchPromise) {
        return this._fetchPromise.then(() => this.fetch(memberships))
      }
      // Only fetch domains not yet in cache
      const missing = memberships.filter((m) => !(m.domainName in this.byDomain))
      if (missing.length === 0) return Promise.resolve()

      this.loading = true
      this._fetchPromise = (async () => {
        try {
          const results = await Promise.allSettled(
            missing.map(async (m) => {
              const res = await makeRequest(`/twin/buildings/${m.domainName}`)
              if (!res.ok) throw new Error(`Failed to load the buildings: ${res.status}`)
              this.byDomain[m.domainName] = await res.json()
            }),
          )
          const failure = results.find((result) => result.status === 'rejected')
          if (failure) throw failure.reason
        } finally {
          this.loading = false
          this._fetchPromise = null
        }
      })()

      return this._fetchPromise
    },

    /** Resolves true once the building is ready, false when it is still being prepared. */
    async register(payload: any, targetUploadDomain: string): Promise<boolean> {
      // Already normalized in loadFromJson (room name fallback), so no need to repeat it here.

      if (targetUploadDomain && targetUploadDomain !== '') {
        payload.domains = [targetUploadDomain]
      }

      const response = await makeRequest(`/twin/register`, 'POST', {
        body: JSON.stringify(payload),
      })

      // A malformed description is refused here, synchronously. Anything else
      // comes back as 202: accepted for provisioning, not yet built.
      if (!response.ok) {
        throw new Error('Failed to register twin model')
      }

      const { buildingId } = await response.json()
      return awaitProvisioned(buildingId)
    },

    // A room's shape, name and capacity come from the uploaded model and are
    // read-only afterwards; its alert threshold is telemetry's, not the twin's,
    // so it stays writable.
    async updateRoomThreshold(buildingId: string, roomId: string, maxTemperature: number) {
      await patchThreshold(roomTemperaturePatch(buildingId, roomId, maxTemperature))

      for (const domain in this.byDomain) {
        const room = this.byDomain[domain]
          ?.find((b) => b.id === buildingId)
          ?.rooms?.find((r) => r.id === roomId)
        if (room) room.maxTemperature = maxTemperature
      }
    },

    // The name is the twin's; the alert bound is telemetry's, and only telemetry raises alerts.
    async updateBuildingConfig(buildingId: string, updates: Partial<Building>) {
      const { maxTemperature, ...twinUpdates } = updates
      const res = await makeRequest(`/twin/building/${buildingId}`, 'PATCH', {
        body: JSON.stringify(twinUpdates),
      })

      if (!res.ok) {
        throw new Error('Failed to update building geometry')
      }
      if (typeof maxTemperature === 'number') {
        try {
          await patchThreshold(buildingTemperaturePatch(buildingId, maxTemperature))
        } catch (cause) {
          throw Object.assign(new Error('Failed to update threshold', { cause }), {
            code: 'THRESHOLD_NOT_SAVED',
          })
        }
      }

      // Automatically sync the store state with the new updates
      for (const domain in this.byDomain) {
        const building = this.byDomain[domain]?.find((b) => b.id === buildingId)
        if (building) {
          Object.assign(building, updates)
        }
      }
    },

    invalidate() {
      this.byDomain = {}
      this._fetchPromise = null
    },
  },
})
