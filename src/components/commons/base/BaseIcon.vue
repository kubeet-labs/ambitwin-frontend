<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <i :class="['ph-bold', `ph-${name}`]" aria-hidden="true" />
</template>
