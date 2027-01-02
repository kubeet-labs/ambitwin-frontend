import { onUnmounted, ref } from 'vue'

/** Whether the window reaches Tailwind's `xl`, where pages have room for two columns. */
export function useWideScreen() {
  const media = window.matchMedia('(min-width: 80rem)')
  const isWide = ref(media.matches)
  const update = () => (isWide.value = media.matches)

  media.addEventListener('change', update)
  onUnmounted(() => media.removeEventListener('change', update))

  return isWide
}
