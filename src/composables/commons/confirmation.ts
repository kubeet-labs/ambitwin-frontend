import { shallowRef } from 'vue'

interface Question {
  title: string
  text?: string
  /** What the button that says yes reads. */
  action: string
  icon?: string
}

/** The question on screen, drawn by `ConfirmDialog`. */
export const question = shallowRef<(Question & { answer: (isYes: boolean) => void }) | null>(null)

/** Asks in the app's own window. Closing it, or asking something else meanwhile, means no. */
export function askConfirmation(asked: Question): Promise<boolean> {
  question.value?.answer(false)
  const asker = document.activeElement
  return new Promise((resolve) => {
    question.value = {
      ...asked,
      answer: (isYes) => {
        question.value = null
        if (asker instanceof HTMLElement) asker.focus()
        resolve(isYes)
      },
    }
  })
}
