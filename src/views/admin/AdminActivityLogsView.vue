<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import PaginationBar, { type PaginationMeta } from '@/components/PaginationBar.vue'

const toast = useToastStore()
const logs = ref<Array<Record<string, any>>>([])
const meta = ref<PaginationMeta | null>(null)
const filter = reactive({ action: '', date_from: '', date_to: '' })

async function load(page = 1) {
  try {
    const params: Record<string, string | number> = { page, per_page: 15 }
    if (filter.action) params.action = filter.action
    if (filter.date_from) params.date_from = filter.date_from
    if (filter.date_to) params.date_to = filter.date_to
    const { data } = await api.get('/activity-logs', { params })
    logs.value = data.data ?? []
    meta.value = data.meta ?? null
  } catch (err) {
    toast.error(getApiError(err))
  }
}

onMounted(() => load(1))
</script>

<template>
  <div class="space-y-4">
    <form @submit.prevent="load(1)" class="bg-white rounded-2xl border p-4 flex flex-wrap gap-3 items-end shadow-sm">
      <div class="flex-1 min-w-[200px]"><label class="block text-xs font-semibold text-slate-500 mb-1">Aksi</label><input v-model="filter.action" placeholder="payment, medicine, user..." class="w-full px-3 py-2 rounded-xl border text-sm" /></div>
      <div><label class="block text-xs font-semibold text-slate-500 mb-1">Dari Tanggal</label><input v-model="filter.date_from" type="date" class="px-3 py-2 rounded-xl border text-sm" /></div>
      <div><label class="block text-xs font-semibold text-slate-500 mb-1">Sampai Tanggal</label><input v-model="filter.date_to" type="date" class="px-3 py-2 rounded-xl border text-sm" /></div>
      <button type="submit" class="px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Filter</button>
    </form>

    <div class="bg-white rounded-2xl border shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr><th class="px-5 py-3">Waktu</th><th class="px-5 py-3">Aksi</th><th class="px-5 py-3">Petugas</th><th class="px-5 py-3">Deskripsi</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="log in logs" :key="log.id">
              <td class="px-5 py-3 text-xs text-slate-500 whitespace-nowrap">{{ log.created_at }}</td>
              <td class="px-5 py-3"><span class="px-2 py-0.5 rounded bg-slate-100 font-mono text-xs">{{ log.action }}</span></td>
              <td class="px-5 py-3 font-medium">{{ log.user?.name || 'System/Webhook' }}</td>
              <td class="px-5 py-3 text-slate-700">{{ log.description }}</td>
            </tr>
            <tr v-if="logs.length === 0"><td colspan="4" class="px-5 py-8 text-center text-slate-500">Belum ada log aktivitas.</td></tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :meta="meta" @change="load" />
    </div>
  </div>
</template>
