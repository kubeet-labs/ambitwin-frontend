<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useManagedDomains } from '@/composables/administration/useManagedDomains.ts'
import { useWideScreen } from '@/composables/commons/useWideScreen.ts'
import SurfaceCard from '@/components/commons/base/SurfaceCard.vue'
import AppLayout from '@/components/commons/layout/AppLayout.vue'
import PageHeader from '@/components/commons/layout/PageHeader.vue'
import LoadFailed from '@/components/commons/data/LoadFailed.vue'
import BaseModal from '@/components/commons/overlays/BaseModal.vue'
import ManagedDomainsCard from '@/components/administration/domains/ManagedDomainsCard.vue'
import DomainMembers from '@/components/administration/domains/DomainMembers.vue'
import InviteQrCard from '@/components/administration/invites/InviteQrCard.vue'
import RegisterBuildingModal from '@/components/administration/registration/RegisterBuildingModal.vue'
import CreateDomainModal from '@/components/domains/modals/CreateDomainModal.vue'

const { t } = useI18n()
const { groups, isLoading, loadFailed, refresh, invalidate } = useManagedDomains()
const isWide = useWideScreen()

const selectedDomain = ref<string | null>(null)
const isCreateOpen = ref(false)
const uploadTarget = ref<string | null>(null)
const membersDomain = ref<string | null>(null)

const hasMembersAccess = computed(() =>
  groups.value
    .flatMap((group) => [group, ...group.subdomains])
    .some((domain) => domain.name === selectedDomain.value && domain.hasMembersAccess),
)
const parentChoices = computed(() => groups.value.map((group) => group.name))

const created = async (isSubdomain: boolean) => {
  isCreateOpen.value = false
  invalidate(isSubdomain)
  await refresh()
}
</script>

<template>
  <AppLayout>
    <PageHeader
      icon="shield-check"
      :title="t('commons.adminPanel')"
      :subtitle="t('administration.subtitle')"
    />

    <LoadFailed v-if="loadFailed" :message="t('domains.errors.loadFailed')" @retry="refresh" />

    <div class="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <ManagedDomainsCard
        v-if="!loadFailed || groups.length"
        :groups="groups"
        :loading="isLoading"
        :selected="selectedDomain"
        @select="selectedDomain = $event"
        @upload="uploadTarget = $event"
        @members="membersDomain = $event"
        @create="isCreateOpen = true"
      />
      <div class="space-y-6 xl:sticky xl:top-24">
        <InviteQrCard :domain="selectedDomain" />
        <SurfaceCard
          v-if="isWide && selectedDomain && hasMembersAccess"
          icon="users"
          :title="t('administration.members.title')"
          :description="selectedDomain"
          :aria-label="t('administration.members.open', { domain: selectedDomain })"
        >
          <div class="-mx-2 max-h-92 overflow-y-auto px-2 [scrollbar-width:none]">
            <DomainMembers :key="selectedDomain" :domain="selectedDomain" />
          </div>
        </SurfaceCard>
      </div>
    </div>

    <BaseModal
      v-if="membersDomain && !isWide"
      open
      size="lg"
      icon="users"
      :title="t('administration.members.title')"
      :subtitle="membersDomain"
      @close="membersDomain = null"
    >
      <DomainMembers :domain="membersDomain" />
    </BaseModal>
    <CreateDomainModal
      :open="isCreateOpen"
      :parent-choices="parentChoices"
      @close="isCreateOpen = false"
      @created="created"
    />
    <RegisterBuildingModal
      :open="!!uploadTarget"
      :domain-name="uploadTarget ?? ''"
      @close="uploadTarget = null"
    />
  </AppLayout>
</template>
