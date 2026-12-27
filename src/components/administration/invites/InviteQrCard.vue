<script setup lang="ts">
import { ref, watch } from 'vue'
import QRCode from 'qrcode'
import { useI18n } from 'vue-i18n'
import { useDomainsStore } from '@/stores/domains/domain.ts'
import { getRoleMeta } from '@/utils/domains/roles.ts'
import SurfaceCard from '@/components/commons/base/SurfaceCard.vue'
import SegmentedControl from '@/components/commons/base/SegmentedControl.vue'
import BaseButton from '@/components/commons/base/BaseButton.vue'
import EmptyState from '@/components/commons/base/EmptyState.vue'
import FormMessage from '@/components/commons/forms/FormMessage.vue'
import RoleBadge from '@/components/domains/badges/RoleBadge.vue'

const props = defineProps<{ domain: string | null }>()

const QR_SIZE = 220
const LOWEST_ROLE = 'standard_customer'
// Mirrors auth-contracts' role ladder minus platform-level "admin". tenancy enforces it;
// this only gates the roles offered.
const INVITABLE_ROLES = [LOWEST_ROLE, 'business_staff', 'business_admin']

const { t } = useI18n()
const domainsStore = useDomainsStore()

const role = ref(LOWEST_ROLE)
const invite = ref<{ code: string; image: string } | null>(null)
const error = ref<string | null>(null)
const isCreating = ref(false)
const isCopied = ref(false)

const clear = () => {
  invite.value = null
  error.value = null
  isCopied.value = false
}

watch(
  () => props.domain,
  () => (role.value = LOWEST_ROLE),
)
// A code left on screen would be handed out for the wrong role or domain.
watch([() => props.domain, role], clear)

const create = async () => {
  const { domain } = props
  const chosenRole = role.value
  if (!domain) return
  clear()
  isCreating.value = true
  try {
    const code = await domainsStore.createInviteCode(domain, chosenRole)
    // QR modules stay dark on light in both themes: scanners expect that contrast.
    const image = await QRCode.toDataURL(code, {
      width: QR_SIZE,
      margin: 2,
      color: { dark: '#131b2e', light: '#ffffff' },
    })
    if (domain === props.domain && chosenRole === role.value) invite.value = { code, image }
  } catch (cause) {
    console.error(cause)
    error.value =
      (cause as { code?: string }).code === 'FORBIDDEN'
        ? t('administration.inviteForbidden')
        : t('administration.inviteFailed')
  } finally {
    isCreating.value = false
  }
}

const copy = async () => {
  if (!invite.value) return
  error.value = null
  try {
    await navigator.clipboard.writeText(invite.value.code)
    isCopied.value = true
  } catch {
    error.value = t('administration.copyFailed')
  }
}
</script>

<template>
  <SurfaceCard
    icon="qr-code"
    :title="t('administration.inviteTitle')"
    :description="domain ?? undefined"
  >
    <EmptyState v-if="!domain" icon="qr-code" :title="t('administration.selectDomainToInvite')" />

    <div v-else class="flex flex-col items-center gap-5">
      <SegmentedControl
        v-model="role"
        size="sm"
        :options="INVITABLE_ROLES.map((value) => ({ value, label: t(getRoleMeta(value).i18nKey) }))"
        :label="t('administration.inviteRole')"
        class="max-w-full overflow-x-auto"
      />

      <figure v-if="invite" class="flex flex-col items-center gap-3">
        <img
          :src="invite.image"
          :alt="t('administration.qrAlt', { domain })"
          class="size-[220px] rounded-2xl bg-white p-1.5 shadow-soft"
        />
        <figcaption class="flex flex-col items-center gap-3 text-center">
          <RoleBadge :role="role" />
          <div class="flex flex-wrap items-center justify-center gap-2">
            <code class="select-all break-all text-body-sm">{{ invite.code }}</code>
            <BaseButton size="sm" :icon="isCopied ? 'check' : 'copy'" @click="copy">
              {{ isCopied ? t('administration.copied') : t('administration.copy') }}
            </BaseButton>
          </div>
          <span class="text-body-sm text-on-surface-variant">
            {{ t('administration.inviteHint') }}
          </span>
        </figcaption>
      </figure>

      <FormMessage v-if="error">{{ error }}</FormMessage>

      <BaseButton
        :variant="invite ? 'ghost' : 'primary'"
        icon="plus"
        :loading="isCreating"
        @click="create"
      >
        {{ invite ? t('administration.createAnotherInvite') : t('administration.createInvite') }}
      </BaseButton>
    </div>
  </SurfaceCard>
</template>
