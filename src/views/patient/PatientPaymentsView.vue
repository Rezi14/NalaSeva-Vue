<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import type { Payment } from '@/types'

const toast = useToastStore()
const payments = ref<Payment[]>([])
const qrisResult = ref<{ gateway_reference: string; qris_payload: string; qris_expires_at: string } | null>(null)

async function load() {
  try {
    const { data } = await api.get('/payments')
    payments.value = data.data ?? []
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function generateQris(id: number) {
  try {
    const { data } = await api.post(`/payments/${id}/qris`)
    qrisResult.value = data.data
    toast.success('Kode QRIS berhasil dibuat!')
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function uploadProof(id: number, event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const formData = new FormData()
  formData.append('payment_proof', file)

  try {
    const { data } = await api.post(`/payments/${id}/upload-proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    toast.success(data.message || 'Bukti pembayaran berhasil diunggah.')
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  } finally {
    input.value = ''
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <div v-if="qrisResult" class="bg-emerald-950 text-white rounded-2xl p-6 shadow-lg space-y-2">
      <div class="flex justify-between items-center">
        <h3 class="font-bold text-emerald-300">Kode QRIS Siap Dibayar</h3>
        <span class="text-xs bg-emerald-500/20 px-3 py-1 rounded-full">Ref: {{ qrisResult.gateway_reference }}</span>
      </div>
      <p class="text-xs text-slate-300">Berlaku hingga: {{ qrisResult.qris_expires_at }}</p>
      <div class="p-3 rounded-xl bg-white/10 font-mono text-xs break-all select-all">{{ qrisResult.qris_payload }}</div>
    </div>

    <div v-for="pay in payments" :key="pay.id" class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="font-bold text-slate-900">{{ pay.transaction_number }}</p>
          <p class="text-xs text-slate-500">
            Metode: {{ pay.payment_method.toUpperCase() }} | Total:
            <strong class="text-slate-900">Rp{{ Number(pay.total_amount).toLocaleString('id-ID') }}</strong>
          </p>
        </div>
        <span class="px-3 py-1 rounded-full text-xs font-bold uppercase" :class="pay.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">
          {{ pay.status }}
        </span>
      </div>

      <div v-if="pay.status !== 'paid'" class="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
        <button @click="generateQris(pay.id)" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
          Bayar via QRIS
        </button>
        <label class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
          Upload Bukti Transfer
          <input type="file" accept="image/jpeg,image/png" class="hidden" @change="uploadProof(pay.id, $event)" />
        </label>
      </div>
    </div>

    <div v-if="payments.length === 0" class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
      Belum ada tagihan pembayaran.
    </div>
  </div>
</template>
