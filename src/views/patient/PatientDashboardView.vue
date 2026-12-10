<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import type { Payment, QueueItem } from '@/types'

const toast = useToastStore()
const queues = ref<QueueItem[]>([])
const payments = ref<Payment[]>([])
const loading = ref(true)

const activeQueues = computed(() =>
  queues.value.filter((q) => ['booked', 'waiting', 'examining'].includes(q.status))
)
const pendingPayments = computed(() =>
  payments.value.filter((p) => ['pending', 'waiting_verification'].includes(p.status))
)

onMounted(async () => {
  try {
    const [qRes, pRes] = await Promise.all([api.get('/queues'), api.get('/payments')])
    queues.value = qRes.data.data ?? []
    payments.value = pRes.data.data ?? []
  } catch (err) {
    toast.error(getApiError(err))
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="space-y-6">
    <div class="grid sm:grid-cols-3 gap-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Antrean Aktif</p>
        <p class="text-3xl font-extrabold text-emerald-600 mt-1">{{ activeQueues.length }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Tagihan Menunggu</p>
        <p class="text-3xl font-extrabold text-amber-600 mt-1">{{ pendingPayments.length }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase">Pendaftaran Online</p>
          <p class="text-sm text-slate-600 mt-1">Booking H-7 s.d. hari ini</p>
        </div>
        <RouterLink to="/patient/book" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold">
          + Daftar
        </RouterLink>
      </div>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h2 class="font-bold text-slate-900">Antrean Aktif Anda</h2>
        <RouterLink to="/patient/queues" class="text-xs font-semibold text-emerald-600 hover:underline">Lihat semua &rarr;</RouterLink>
      </div>
      <div class="p-6">
        <p v-if="loading" class="text-sm text-slate-400 text-center py-6">Memuat data...</p>
        <div v-else-if="activeQueues.length === 0" class="text-sm text-slate-500 text-center py-6">
          Belum ada antrean aktif. Klik <strong>+ Daftar</strong> untuk booking antrean baru.
        </div>
        <div v-else class="divide-y divide-slate-100">
          <div v-for="q in activeQueues" :key="q.id" class="py-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="font-bold text-slate-900">{{ q.queue_number }} — {{ q.polyclinic?.name }}</p>
              <p class="text-xs text-slate-500">Dokter: {{ q.doctor?.user?.name || q.doctor?.name || '-' }} | Tanggal: {{ q.date }}</p>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
              {{ q.status }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
