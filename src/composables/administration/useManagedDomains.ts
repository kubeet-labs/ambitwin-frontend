import { onMounted, ref } from 'vue'
import type { UnifiedDomainGroup } from '@/types/domains/domain.ts'
import { canManageDomain } from '@/utils/domains/roles.ts'
import { managedDomainGroups } from '@/utils/domains/domains.ts'
import { useDomainsStore, useSubdomainsStore } from '@/stores/domains/domain.ts'

/** The domains the administration panel manages, with their subdomains. */
export function useManagedDomains() {
  const domainsStore = useDomainsStore()
  const subdomainsStore = useSubdomainsStore()

  const groups = ref<UnifiedDomainGroup[]>([])
  const isLoading = ref(true)
  const loadFailed = ref(false)

  const managed = () => (domainsStore.memberships ?? []).filter((m) => canManageDomain(m.role))

  const refresh = async () => {
    isLoading.value = true
    try {
      await domainsStore.fetchMemberships()
      await subdomainsStore.fetch(managed())
      loadFailed.value = false
    } catch (error) {
      loadFailed.value = true
      console.error('Error loading the managed domains:', error)
    } finally {
      groups.value = managedDomainGroups(managed(), subdomainsStore.byDomain)
      isLoading.value = false
    }
  }

  // A new subdomain lives in the subdomain cache, a new top-level domain in the memberships.
  const invalidate = (isSubdomain: boolean) =>
    isSubdomain ? subdomainsStore.invalidate() : domainsStore.invalidate()

  onMounted(refresh)

  return { groups, isLoading, loadFailed, refresh, invalidate }
}
