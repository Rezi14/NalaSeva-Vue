<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const now = new Date()
const dateFrom = ref(new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10))
const dateTo = ref(now.toISOString().slice(0, 10))
const report = ref<Record<string, any>>({})

async function load() {
  try {
    const { data } = await api.get('/reports/summary', {
      params: { date_from: dateFrom.value, date_to: dateTo.value },
    })
    report.value = data.data ?? {}
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function exportCsv(type: 'queues' | 'payments' | 'medicines') {
  try {
    const res = await api.get('/reports/export', {
      params: { type, date_from: dateFrom.value, date_to: dateTo.value },
      responseType: 'blob',
    })
    const url = URL.createObjectURL(res.data)
    const a = document.createElement('a')
    a.href = url
    a.download = `nalaseva-${type}-${dateFrom.value}-to-${dateTo.value}.csv`
    a.click()
    URL.revokeObjectURL(url)
  } catch (err) {
    toast.error(getApiError(err, 'Gagal ekspor CSV.'))
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-end justify-between gap-4">
      <form @submit.prevent="load" class="flex flex-wrap gap-3 items-end">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">Dari Tanggal</label>
          <input v-model="dateFrom" type="date" class="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">Sampai Tanggal</label>
          <input v-model="dateTo" type="date" class="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Tampilkan</button>
      </form>

      <div class="flex flex-wrap gap-2">
        <button @click="exportCsv('queues')" class="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold">&darr; CSV Antrean</button>
        <button @click="exportCsv('payments')" class="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold">&darr; CSV Pembayaran</button>
        <button @click="exportCsv('medicines')" class="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold">&darr; CSV Obat</button>
      </div>
    </div>

    <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Total Kunjungan</p>
        <p class="text-3xl font-extrabold text-slate-900 mt-1">{{ report.queues?.total ?? 0 }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Selesai</p>
        <p class="text-3xl font-extrabold text-emerald-600 mt-1">{{ report.queues?.completed ?? 0 }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Total Pendapatan</p>
        <p class="text-2xl font-extrabold text-sky-700 mt-1">Rp{{ Number(report.payments?.total_revenue ?? 0).toLocaleString('id-ID') }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Transaksi Lunas</p>
        <p class="text-3xl font-extrabold text-slate-900 mt-1">{{ report.payments?.paid_count ?? 0 }}</p>
      </div>
    </div>

    <div class="grid lg:grid-cols-2 gap-6">
      <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 class="font-bold text-slate-900 mb-3">Kunjungan per Poliklinik</h3>
        <ul class="divide-y divide-slate-100 text-sm">
          <li v-for="row in report.by_polyclinic || []" :key="row.polyclinic_id" class="py-2 flex justify-between">
            <span>{{ row.name }}</span>
            <span class="font-bold">{{ row.total_visits }}</span>
          </li>
          <li v-if="!(report.by_polyclinic || []).length" class="py-4 text-slate-400 text-center">Tidak ada data.</li>
        </ul>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 class="font-bold text-slate-900 mb-3">Top 10 Obat Diresepkan</h3>
        <ul class="divide-y divide-slate-100 text-sm">
          <li v-for="med in report.top_medicines || []" :key="med.medicine_id" class="py-2 flex justify-between">
            <span>{{ med.name }}</span>
            <span class="font-bold">{{ med.total_quantity }} {{ med.unit }}</span>
          </li>
          <li v-if="!(report.top_medicines || []).length" class="py-4 text-slate-400 text-center">Tidak ada data.</li>
        </ul>
      </div>
    </div>
  </div>
</template>
