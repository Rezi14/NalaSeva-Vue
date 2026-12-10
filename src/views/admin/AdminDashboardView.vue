<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const stats = ref<Record<string, any>>({})
const lowStock = ref<{ count: number; threshold: number }>({ count: 0, threshold: 10 })

onMounted(async () => {
  try {
    const [s, ls] = await Promise.all([api.get('/dashboard-stats'), api.get('/medicines/low-stock')])
    stats.value = s.data.data ?? {}
    lowStock.value = ls.data.data ?? { count: 0, threshold: 10 }
  } catch (err) {
    toast.error(getApiError(err))
  }
})
</script>

<template>
  <div class="space-y-6">
    <div v-if="lowStock.count > 0" class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex flex-wrap items-center justify-between gap-2">
      <span><strong>Peringatan Stok Menipis:</strong> Ada {{ lowStock.count }} obat di bawah ambang batas ({{ lowStock.threshold }}).</span>
      <RouterLink to="/pharmacy/medicines" class="font-bold underline">Kelola Stok &rarr;</RouterLink>
    </div>

    <div class="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Total Pasien</p>
        <p class="text-3xl font-extrabold text-slate-900 mt-1">{{ stats.total_patients ?? 0 }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Total Dokter</p>
        <p class="text-3xl font-extrabold text-slate-900 mt-1">{{ stats.total_doctors ?? 0 }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Antrean Aktif</p>
        <p class="text-3xl font-extrabold text-emerald-600 mt-1">{{ stats.active_queues_today ?? 0 }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Selesai Hari Ini</p>
        <p class="text-3xl font-extrabold text-sky-600 mt-1">{{ stats.completed_queues_today ?? 0 }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Dibatalkan</p>
        <p class="text-3xl font-extrabold text-rose-600 mt-1">{{ stats.cancelled_queues_today ?? 0 }}</p>
      </div>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100">
        <h2 class="font-bold text-slate-900">Statistik Antrean Per Poliklinik (Hari Ini)</h2>
      </div>
      <div class="p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="poly in stats.polyclinic_stats || []" :key="poly.polyclinic_id" class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
          <div>
            <p class="font-bold text-slate-900">{{ poly.name }}</p>
            <p class="text-xs text-slate-500">Menunggu: {{ poly.waiting_queue_count }}</p>
          </div>
          <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">Aktif: {{ poly.active_queue_count }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
