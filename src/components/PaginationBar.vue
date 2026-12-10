<script setup lang="ts">
export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

defineProps<{ meta: PaginationMeta | null }>()
const emit = defineEmits<{ change: [page: number] }>()
</script>

<template>
  <div
    v-if="meta && meta.last_page > 1"
    class="flex items-center justify-between px-5 py-3 bg-white border-t border-slate-100 text-xs text-slate-600"
  >
    <span>
      Halaman <strong>{{ meta.current_page }}</strong> dari <strong>{{ meta.last_page }}</strong> (Total: {{ meta.total }})
    </span>
    <div class="flex gap-2">
      <button
        v-if="meta.current_page > 1"
        @click="emit('change', meta.current_page - 1)"
        class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700"
      >
        &larr; Prev
      </button>
      <button
        v-if="meta.current_page < meta.last_page"
        @click="emit('change', meta.current_page + 1)"
        class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 font-semibold text-white"
      >
        Next &rarr;
      </button>
    </div>
  </div>
</template>
