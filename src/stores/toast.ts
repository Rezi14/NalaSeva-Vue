import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface ToastMessage {
  id: number
  type: 'success' | 'error' | 'info'
  text: string
}

export const useToastStore = defineStore('toast', () => {
  const items = ref<ToastMessage[]>([])
  let nextId = 1

  function push(text: string, type: 'success' | 'error' | 'info' = 'info') {
    const id = nextId++
    items.value.push({ id, type, text })
    setTimeout(() => remove(id), 4500)
  }

  function success(text: string) {
    push(text, 'success')
  }

  function error(text: string) {
    push(text, 'error')
  }

  function remove(id: number) {
    items.value = items.value.filter((t) => t.id !== id)
  }

  return { items, push, success, error, remove }
})
