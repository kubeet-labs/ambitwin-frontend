import { defineStore } from 'pinia'
import { makeRequest } from '@/composables/commons/useApi.ts'
import { useAuthStore } from '../authentication/authentication'
import type { DomainMembersPage, DomainMembership, Domain } from '@/types/domains/domain'
import type { DomainRow, DomainToAddWithVisibilityPayload } from '@/types/domains/domain'
import {
  createDomainRequest,
  joinRequest,
  memberCountsOf,
  toMemberships,
} from '@/utils/domains/domains.ts'

async function deleteMembership(domainName: string, accountId: string) {
  const response = await makeRequest(
    `/tenancy/domains/${encodeURIComponent(domainName)}/members/${encodeURIComponent(accountId)}`,
    'DELETE',
  )
  if (response.ok) return

  const error: Error & { code?: string } = new Error(
    `Failed to remove a member from ${domainName}: ${response.status}`,
  )
  // 409 = tenancy blocked removing the domain's last admin.
  if (response.status === 409) error.code = 'LAST_ADMIN'
  if (response.status === 403) error.code = 'FORBIDDEN'
  throw error
}

export const useDomainsStore = defineStore('domains', {
  state: () => ({
    memberships: null as DomainMembership[] | null,
    allDomains: null as Domain[] | null,
    memberCounts: {} as Record<string, number>,
    buildingCounts: {} as Record<string, number>,
    loading: false,
    loadingAll: false,
    _membershipsPromise: null as Promise<void> | null,
    _allDomainsPromise: null as Promise<void> | null,
    _authStore: useAuthStore(),
  }),

  getters: {
    // Public domains plus the private domains the user belongs to, with role and
    // counts overlaid. A joined public domain appears once (not duplicated).
    unifiedDomains(state): DomainRow[] {
      const publicDomains = state.allDomains ?? []
      const memberships = state.memberships ?? []
      const roleByName = new Map(memberships.map((m) => [m.domainName, m.role]))
      const publicNames = new Set(publicDomains.map((d) => d.name))

      const withCounts = (row: Omit<DomainRow, 'memberCount' | 'buildingCount'>): DomainRow => ({
        ...row,
        memberCount: state.memberCounts[row.name],
        buildingCount: state.buildingCounts[row.name],
      })

      const publicRows: DomainRow[] = publicDomains.map((d) =>
        withCounts({
          name: d.name,
          isPrivate: false,
          role: roleByName.get(d.name),
          isSubscribed: roleByName.has(d.name),
        }),
      )

      const privateRows: DomainRow[] = memberships
        .filter((m) => !publicNames.has(m.domainName))
        .map((m) =>
          withCounts({
            name: m.domainName,
            isPrivate: true,
            role: m.role,
            isSubscribed: true,
          }),
        )

      return [...publicRows, ...privateRows]
    },
  },

  actions: {
    async fetchMemberships(forceRefresh = false) {
      if (!forceRefresh && this.memberships !== null) return Promise.resolve()
      if (!forceRefresh && this._membershipsPromise) return this._membershipsPromise

      this.loading = true
      this._membershipsPromise = (async () => {
        try {
          const res = await makeRequest('/tenancy/me/memberships')
          if (!res.ok) throw new Error(`Failed to load the memberships: ${res.status}`)
          this.memberships = toMemberships(await res.json())
        } finally {
          this.loading = false
          this._membershipsPromise = null
        }
      })()

      return this._membershipsPromise
    },

    async fetchAll(forceRefresh = false) {
      if (!forceRefresh && this.allDomains !== null) return Promise.resolve()
      if (!forceRefresh && this._allDomainsPromise) return this._allDomainsPromise

      this.loadingAll = true
      this._allDomainsPromise = (async () => {
        try {
          const res = await makeRequest('/tenancy/domains')
          if (!res.ok) throw new Error(`Failed to load the domains: ${res.status}`)
          const data: Domain[] = await res.json()
          this.allDomains = Array.isArray(data) ? data : []
        } finally {
          this.loadingAll = false
          this._allDomainsPromise = null
        }
      })()

      return this._allDomainsPromise
    },

    // No network call: tenancy's GET /domains already embeds each
    // domain's live member count, so fetchAll has everything this needs.
    async fetchMemberCounts() {
      this.memberCounts = memberCountsOf(this.allDomains ?? [])
    },

    async fetchBuildingCounts(domainNames: string[]) {
      if (domainNames.length === 0) {
        this.buildingCounts = {}
        return
      }
      try {
        const res = await makeRequest('/twin/buildings/counts', 'POST', {
          body: JSON.stringify({ domains: domainNames }),
        })
        const data = await res.json()
        this.buildingCounts = res.ok ? (data.counts ?? {}) : {}
      } catch {
        this.buildingCounts = {}
      }
    },

    async createNewDomain(payload: DomainToAddWithVisibilityPayload) {
      const masterDomain = payload.masterDomain?.trim().toLowerCase()
      const endpoint = masterDomain
        ? `/tenancy/domains/${encodeURIComponent(masterDomain)}/subdomains`
        : '/tenancy/domains'

      const normalizedName = payload.name.trim().toLowerCase()
      const domainName =
        masterDomain && !normalizedName.endsWith(`.${masterDomain}`)
          ? `${normalizedName}.${masterDomain}`
          : normalizedName

      const response = await makeRequest(endpoint, 'POST', {
        body: JSON.stringify(createDomainRequest(domainName, payload.isVisibleFromOutside)),
      })

      if (!response.ok) {
        // tenancy's error body is plain text (http.Error), not JSON.
        const message = await response.text().catch(() => '')
        const error = new Error(message || 'Failed to create domain')
        if (response.status === 409) (error as Error & { code?: string }).code = 'NAME_TAKEN'
        throw error
      }

      // Creating a domain makes the caller its business_admin in tenancy, but that only
      // reaches the mesh once re-minted into the session JWT — otherwise /twin/buildings/<newDomain> 403s.
      // The domain exists by now: a lost refresh must not read as a failed creation.
      await this._authStore.refreshSession().catch(console.error)
    },

    // Self-service join for a domain whose join_policy allows it (open-via-idp); Keycloak is
    // the sole IdP, so this doesn't touch per-domain OIDC.
    async subscribeToDomain(domain: { name: string }) {
      const response = await makeRequest(
        `/tenancy/domains/${encodeURIComponent(domain.name)}/join`,
        'POST',
        { body: JSON.stringify(joinRequest('standard_customer')) },
      )

      if (!response.ok) throw new Error(`Failed to subscribe to ${domain.name}`)

      // Joined by now: a lost refresh must not read as a failed join.
      await this._authStore.refreshSession().catch(console.error)
    },

    async unsubscribeFromDomain(domainName: string) {
      const accountId = this._authStore.accountId
      if (!accountId) throw new Error('Missing account id in auth store')

      await deleteMembership(domainName, accountId)
    },

    async removeMember(domainName: string, accountId: string) {
      await deleteMembership(domainName, accountId)
      // The list of domains carries the member counts.
      this.allDomains = null
    },

    async fetchMembers(domainName: string, offset: number): Promise<DomainMembersPage> {
      const response = await makeRequest(
        `/gateway/domains/${encodeURIComponent(domainName)}/members?offset=${offset}`,
      )
      if (!response.ok) throw new Error(`Failed to load the members: ${response.status}`)
      return await response.json()
    },

    /** Makes a one-use code that lets its holder join `domainName` as `role`. */
    async createInviteCode(domainName: string, role: string): Promise<string> {
      const response = await makeRequest(
        `/tenancy/domains/${encodeURIComponent(domainName)}/invite-codes`,
        'POST',
        { body: JSON.stringify({ role }) },
      )
      if (!response.ok) {
        const error = new Error('Failed to create the invite code')
        if (response.status === 403) (error as Error & { code?: string }).code = 'FORBIDDEN'
        throw error
      }
      return (await response.json()).code
    },

    // The joining-side counterpart to createInviteCode: redeems a code minted by a business_admin
    // ("paste the code you were given").
    async redeemInviteCode(code: string) {
      const response = await makeRequest(
        `/tenancy/invite-codes/${encodeURIComponent(code.trim())}/redeem`,
        'POST',
      )

      if (!response.ok) {
        const message = await response.text().catch(() => '')
        throw new Error(message || 'Failed to redeem invite code')
      }

      await this._authStore.refreshSession()
    },

    invalidate() {
      this.memberships = null
      this.allDomains = null
      this.memberCounts = {}
      this.buildingCounts = {}
      this._membershipsPromise = null
      this._allDomainsPromise = null
    },
  },
})

export const useSubdomainsStore = defineStore('subdomains', {
  state: () => ({
    byDomain: {} as Record<string, string[]>,
    loading: false,
    _fetchPromise: null as Promise<void> | null,
  }),

  actions: {
    /** Rejects if any domain failed: the others are stored, and the next call asks again for it. */
    async fetch(memberships: DomainMembership[]): Promise<void> {
      if (this._fetchPromise) {
        await this._fetchPromise
        return await this.fetch(memberships)
      }

      const missing = memberships.filter((m) => !(m.domainName in this.byDomain))
      if (missing.length === 0) return Promise.resolve()

      this.loading = true

      this._fetchPromise = (async () => {
        try {
          const results = await Promise.allSettled(
            missing.map(async (m) => {
              const res = await makeRequest(
                `/tenancy/domains/${encodeURIComponent(m.domainName)}/subdomains`,
              )
              if (!res.ok) throw new Error(`Failed to load the subdomains: ${res.status}`)
              const data: { name: string }[] = await res.json()
              this.byDomain[m.domainName] = Array.isArray(data) ? data.map((d) => d.name) : []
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

    invalidate() {
      this.byDomain = {}
      this._fetchPromise = null
    },
  },
})
