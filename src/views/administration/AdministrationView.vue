<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useManagedDomains } from '@/composables/administration/useManagedDomains.ts'
import AppLayout from '@/components/commons/layout/AppLayout.vue'
import PageHeader from '@/components/commons/layout/PageHeader.vue'
import LoadFailed from '@/components/commons/data/LoadFailed.vue'
import ManagedDomainsCard from '@/components/administration/domains/ManagedDomainsCard.vue'
import InviteQrCard from '@/components/administration/invites/InviteQrCard.vue'
import RegisterBuildingModal from '@/components/administration/registration/RegisterBuildingModal.vue'
import CreateDomainModal from '@/components/domains/modals/CreateDomainModal.vue'

const { t } = useI18n()
const { groups, isLoading, loadFailed, refresh, invalidate } = useManagedDomains()

const selectedDomain = ref<string | null>(null)
const isCreateOpen = ref(false)
const uploadTarget = ref<string | null>(null)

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
        @create="isCreateOpen = true"
      />
      <InviteQrCard class="xl:sticky xl:top-24" :domain="selectedDomain" />
    </div>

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
