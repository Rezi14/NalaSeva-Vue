<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import PaginationBar, { type PaginationMeta } from '@/components/PaginationBar.vue'
import type { Payment } from '@/types'

const toast = useToastStore()
const payments = ref<Payment[]>([])
const meta = ref<PaginationMeta | null>(null)
const filter = reactive({ status: '', date_from: '', date_to: '' })

async function load(page = 1) {
  try {
    const params: Record<string, string | number> = { page, per_page: 15 }
    if (filter.status) params.status = filter.status
    if (filter.date_from) params.date_from = filter.date_from
    if (filter.date_to) params.date_to = filter.date_to
    const { data } = await api.get('/payments', { params })
    payments.value = data.data ?? []
    meta.value = data.meta ?? null
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function verify(id: number, status: 'paid' | 'failed') {
  if (status === 'failed' && !confirm('Tolak pembayaran ini?')) return
  try {
    const { data } = await api.post(`/payments/${id}/verify`, { status })
    toast.success(data.message)
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function cashPay(id: number) {
  try {
    const { data } = await api.post(`/payments/${id}/cash-pay`)
    toast.success(data.message)
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function openProof(id: number) {
  try {
    const res = await api.get(`/payments/${id}/proof-image`, { responseType: 'blob' })
    window.open(URL.createObjectURL(res.data), '_blank')
  } catch (err) {
    toast.error(getApiError(err, 'Bukti pembayaran tidak tersedia.'))
  }
}

onMounted(() => load(1))
</script>

<template>
  <div class="space-y-4">
    <form @submit.prevent="load(1)" class="bg-white rounded-2xl border p-4 flex flex-wrap gap-3 items-end shadow-sm">
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">Status</label>
        <select v-model="filter.status" class="px-3 py-2 rounded-xl border text-sm">
          <option value="">Semua Status</option>
          <option v-for="st in ['pending','waiting_verification','paid','failed']" :key="st" :value="st">{{ st.toUpperCase() }}</option>
        </select>
      </div>
      <div><label class="block text-xs font-semibold text-slate-500 mb-1">Dari Tanggal</label><input v-model="filter.date_from" type="date" class="px-3 py-2 rounded-xl border text-sm" /></div>
      <div><label class="block text-xs font-semibold text-slate-500 mb-1">Sampai Tanggal</label><input v-model="filter.date_to" type="date" class="px-3 py-2 rounded-xl border text-sm" /></div>
      <button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Filter</button>
    </form>

    <div class="bg-white rounded-2xl border shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr><th class="px-5 py-3">Transaksi</th><th class="px-5 py-3">Pasien</th><th class="px-5 py-3">Total &amp; Metode</th><th class="px-5 py-3">Status</th><th class="px-5 py-3 text-right">Aksi</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="pay in payments" :key="pay.id">
              <td class="px-5 py-3.5 font-bold">{{ pay.transaction_number }}</td>
              <td class="px-5 py-3.5">{{ pay.queue?.patient?.user?.name || '-' }}</td>
              <td class="px-5 py-3.5"><p class="font-bold">Rp{{ Number(pay.total_amount).toLocaleString('id-ID') }}</p><p class="text-xs text-slate-500 uppercase">{{ pay.payment_method }}</p></td>
              <td class="px-5 py-3.5"><span class="px-2.5 py-1 rounded-full text-xs font-bold uppercase" :class="pay.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : pay.status === 'failed' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'">{{ pay.status }}</span></td>
              <td class="px-5 py-3.5">
                <div class="flex justify-end flex-wrap gap-1.5">
                  <button v-if="pay.payment_proof" @click="openProof(pay.id)" class="px-2.5 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold">Lihat Bukti</button>
                  <template v-if="pay.status !== 'paid'">
                    <button @click="verify(pay.id, 'paid')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Verifikasi Lunas</button>
                    <button @click="verify(pay.id, 'failed')" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold">Tolak</button>
                    <button @click="cashPay(pay.id)" class="px-2.5 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold">Bayar Tunai</button>
                  </template>
                </div>
              </td>
            </tr>
            <tr v-if="payments.length === 0"><td colspan="5" class="px-5 py-8 text-center text-slate-500">Tidak ada data pembayaran.</td></tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :meta="meta" @change="load" />
    </div>
  </div>
</template>
