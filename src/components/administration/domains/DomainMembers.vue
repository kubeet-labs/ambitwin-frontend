<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { DomainMember } from '@/types/domains/domain.ts'
import { askConfirmation } from '@/composables/commons/confirmation.ts'
import { useAuthStore } from '@/stores/authentication/authentication'
import { useDomainsStore } from '@/stores/domains/domain.ts'
import BaseButton from '@/components/commons/base/BaseButton.vue'
import EmptyState from '@/components/commons/base/EmptyState.vue'
import IconButton from '@/components/commons/base/IconButton.vue'
import LoadFailed from '@/components/commons/data/LoadFailed.vue'
import FormMessage from '@/components/commons/forms/FormMessage.vue'
import RoleBadge from '@/components/domains/badges/RoleBadge.vue'

const props = defineProps<{ domain: string }>()

const { t, locale } = useI18n()
const authStore = useAuthStore()
const domainsStore = useDomainsStore()

const members = ref<DomainMember[]>([])
const hasMore = ref(false)
const isLoading = ref(false)
const loadFailed = ref(false)
const isRemoving = ref(false)
const removedName = ref<string | null>(null)
const removeError = ref<string | null>(null)
const list = ref<HTMLUListElement | null>(null)

const nameOf = (member: DomainMember) =>
  member.name || member.email || t('administration.members.deletedAccount')

const joinedOn = (member: DomainMember) =>
  new Date(member.joinedAt).toLocaleDateString(locale.value, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

const focusRow = async (index: number) => {
  await nextTick()
  const row = list.value?.children[Math.min(index, members.value.length - 1)]
  if (row instanceof HTMLElement) row.focus()
}

const loadMore = async () => {
  const alreadyRead = members.value.length
  isLoading.value = true
  loadFailed.value = false
  try {
    const page = await domainsStore.fetchMembers(props.domain, alreadyRead)
    members.value.push(...page.members)
    hasMore.value = page.hasMore
    // The button that asked may be gone.
    if (alreadyRead) await focusRow(alreadyRead)
  } catch (error) {
    loadFailed.value = true
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

const REMOVE_ERRORS: Record<string, string> = {
  LAST_ADMIN: 'administration.members.lastAdmin',
  FORBIDDEN: 'administration.members.removeForbidden',
}

const remove = async (member: DomainMember) => {
  // A page asked before a removal and read after it would skip a person.
  if (isLoading.value || isRemoving.value) return
  const named = { name: nameOf(member), domain: props.domain }
  const isSure = await askConfirmation({
    icon: 'user-minus',
    title: t('administration.members.removeTitle', named),
    text: t('administration.members.removeText'),
    action: t('administration.members.remove'),
  })
  if (!isSure) return

  isRemoving.value = true
  removeError.value = null
  removedName.value = null
  try {
    await domainsStore.removeMember(props.domain, member.accountId)
    const index = members.value.indexOf(member)
    members.value.splice(index, 1)
    removedName.value = named.name
    await focusRow(index)
  } catch (error) {
    const key = REMOVE_ERRORS[(error as { code?: string }).code ?? '']
    removeError.value = t(key ?? 'administration.members.removeFailed', named)
    console.error(error)
  } finally {
    isRemoving.value = false
  }
}

onMounted(loadMore)
</script>

<template>
  <div class="@container">
    <p role="status" class="sr-only">
      <template v-if="isLoading">{{ t('administration.members.loading') }}</template>
      <template v-else-if="removedName">
        {{ t('administration.members.removed', { name: removedName }) }}
      </template>
    </p>

    <ul ref="list" class="divide-y divide-outline-variant/60">
      <li
        v-for="member in members"
        :key="member.accountId"
        tabindex="-1"
        class="flex items-center gap-3 py-2.5"
      >
        <div class="min-w-0 flex-1 @lg:flex @lg:items-center @lg:gap-3">
          <div class="min-w-0 flex-1 wrap-anywhere">
            <p class="text-body-md font-semibold text-on-surface">
              {{ nameOf(member) }}
              <span
                v-if="member.accountId === authStore.accountId"
                class="font-normal text-on-surface-variant"
              >
                {{ t('administration.members.you') }}
              </span>
            </p>
            <div class="text-body-sm text-on-surface-variant flex flex-wrap gap-x-3">
              <p v-if="member.email">{{ member.email }}</p>
              <p>{{ t('administration.members.joined', { date: joinedOn(member) }) }}</p>
            </div>
          </div>
          <RoleBadge :role="member.role" class="@max-lg:mt-1" />
        </div>
        <span v-if="member.accountId === authStore.accountId" class="size-11 shrink-0" />
        <IconButton
          v-else
          icon="user-minus"
          size="lg"
          variant="danger"
          :label="t('administration.members.removeName', { name: nameOf(member) })"
          @click="remove(member)"
        />
      </li>
    </ul>

    <LoadFailed
      v-if="loadFailed"
      :message="t('administration.members.loadFailed')"
      @retry="loadMore"
    />
    <div v-else-if="isLoading && !members.length" class="space-y-2.5">
      <div v-for="n in 3" :key="n" class="h-14 animate-pulse rounded-xl bg-surface-container" />
    </div>
    <div v-else-if="hasMore" class="flex justify-center pt-3">
      <BaseButton :loading="isLoading" :disabled="isRemoving" @click="loadMore">
        {{ t('administration.members.showMore') }}
      </BaseButton>
    </div>
    <EmptyState
      v-else-if="!members.length"
      icon="users"
      :title="t('administration.members.empty')"
    />

    <FormMessage v-if="removeError" class="sticky bottom-0 mt-3">{{ removeError }}</FormMessage>
  </div>
</template>
