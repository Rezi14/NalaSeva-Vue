<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import type { Payment } from '@/types'

const toast = useToastStore()
const dispensed = ref(false)
const queues = ref<Payment[]>([])

async function load() {
  try {
    const { data } = await api.get('/pharmacy/queues', { params: { dispensed: dispensed.value ? 'true' : 'false' } })
    queues.value = data.data ?? []
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function callPatient(id: number) {
  try {
    const { data } = await api.post(`/pharmacy/queues/${id}/call`)
    toast.success(data.message)
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function dispense(id: number) {
  if (!confirm('Serahkan obat & kurangi stok sekarang?')) return
  try {
    const { data } = await api.post(`/pharmacy/queues/${id}/dispense`)
    toast.success(data.message)
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <div class="flex gap-2">
      <button @click="dispensed = false; load()" class="px-4 py-2 rounded-xl text-xs font-bold" :class="!dispensed ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-700'">
        Menunggu Diserahkan
      </button>
      <button @click="dispensed = true; load()" class="px-4 py-2 rounded-xl text-xs font-bold" :class="dispensed ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-700'">
        Sudah Diserahkan
      </button>
    </div>

    <div v-for="pay in queues" :key="pay.id" class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="font-bold text-slate-900">{{ pay.transaction_number }} — {{ pay.queue?.patient?.user?.name || '-' }}</p>
          <p class="text-xs text-slate-500">Poli: {{ pay.queue?.polyclinic?.name || '-' }} | Lunas: {{ pay.paid_at || '-' }}</p>
        </div>
        <div v-if="!dispensed" class="flex gap-2">
          <button @click="callPatient(pay.id)" class="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold">Panggil Pasien</button>
          <button @click="dispense(pay.id)" class="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Serahkan Obat (Dispense)</button>
        </div>
        <span v-else class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">Diserahkan: {{ pay.dispensed_at }}</span>
      </div>
      <ul v-if="pay.examination?.prescription_items?.length" class="pt-2 border-t border-slate-100 text-sm space-y-1">
        <li v-for="item in pay.examination.prescription_items" :key="item.id">
          &bull; <strong>{{ item.medicine?.name || 'Obat' }}</strong> — {{ item.quantity }}x ({{ item.instruction }})
        </li>
      </ul>
    </div>

    <div v-if="queues.length === 0" class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
      Tidak ada antrean resep apotek.
    </div>
  </div>
</template>
