<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import type { Examination } from '@/types'

const toast = useToastStore()
const examinations = ref<Examination[]>([])

onMounted(async () => {
  try {
    const { data } = await api.get('/examinations')
    examinations.value = data.data ?? []
  } catch (err) {
    toast.error(getApiError(err))
  }
})
</script>

<template>
  <div class="space-y-4">
    <div v-for="exam in examinations" :key="exam.id" class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
      <div class="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <p class="font-bold text-slate-900">{{ exam.queue?.polyclinic?.name || 'Poliklinik' }} — {{ exam.doctor?.user?.name || exam.doctor?.name }}</p>
          <p class="text-xs text-slate-500">Tanggal: {{ exam.queue?.date || exam.created_at }}</p>
        </div>
        <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">Selesai</span>
      </div>
      <div class="grid md:grid-cols-3 gap-4 text-sm">
        <div><span class="text-xs font-semibold text-slate-400 uppercase block">Keluhan</span>{{ exam.complaint }}</div>
        <div><span class="text-xs font-semibold text-slate-400 uppercase block">Diagnosis</span>{{ exam.diagnosis }}</div>
        <div><span class="text-xs font-semibold text-slate-400 uppercase block">Tindakan</span>{{ exam.treatment }}</div>
      </div>
      <div v-if="exam.prescription_items?.length" class="pt-2 border-t border-slate-100">
        <p class="text-xs font-semibold text-slate-500 uppercase mb-1">Resep Obat</p>
        <ul class="space-y-1 text-sm">
          <li v-for="item in exam.prescription_items" :key="item.id" class="flex justify-between">
            <span>{{ item.medicine?.name || 'Obat' }} ({{ item.quantity }}x) — <em class="text-slate-500">{{ item.instruction }}</em></span>
            <span class="font-semibold">Rp{{ ((item.price || 0) * item.quantity).toLocaleString('id-ID') }}</span>
          </li>
        </ul>
      </div>
    </div>
    <div v-if="examinations.length === 0" class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
      Belum ada riwayat pemeriksaan.
    </div>
  </div>
</template>
