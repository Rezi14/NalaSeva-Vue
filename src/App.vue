<script setup lang="ts">
import { useToastStore } from '@/stores/toast'
const toast = useToastStore()
</script>

<template>
  <RouterView />

  <!-- Global Toast Container -->
  <div class="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
    <div
      v-for="item in toast.items"
      :key="item.id"
      class="pointer-events-auto p-3.5 rounded-xl shadow-lg border text-sm font-medium flex items-center justify-between gap-3 transition"
      :class="{
        'bg-emerald-50 border-emerald-200 text-emerald-900': item.type === 'success',
        'bg-rose-50 border-rose-200 text-rose-900': item.type === 'error',
        'bg-slate-900 border-slate-700 text-white': item.type === 'info',
      }"
    >
      <span>{{ item.text }}</span>
      <button @click="toast.remove(item.id)" class="opacity-60 hover:opacity-100 font-bold">&times;</button>
    </div>
  </div>
</template>
