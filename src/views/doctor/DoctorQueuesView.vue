<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import type { QueueItem } from '@/types'

const toast = useToastStore()
const queues = ref<QueueItem[]>([])

async function load() {
  try {
    const { data } = await api.get('/queues')
    queues.value = data.data ?? []
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function callPatient(id: number) {
  try {
    const { data } = await api.patch(`/queues/${id}`, { status: 'examining' })
    toast.success(data.message || 'Pasien dipanggil.')
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

onMounted(load)
</script>

<template>
  <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
          <tr>
            <th class="px-5 py-3">No. Antrean</th>
            <th class="px-5 py-3">Pasien</th>
            <th class="px-5 py-3">Tanggal</th>
            <th class="px-5 py-3">Status</th>
            <th class="px-5 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="q in queues" :key="q.id">
            <td class="px-5 py-4 font-bold text-slate-900">{{ q.queue_number }}</td>
            <td class="px-5 py-4">{{ q.patient?.user?.name || q.patient?.name || '-' }}</td>
            <td class="px-5 py-4">{{ q.date }}</td>
            <td class="px-5 py-4"><span class="px-2.5 py-1 rounded-full text-xs font-bold uppercase bg-slate-100">{{ q.status }}</span></td>
            <td class="px-5 py-4 text-right">
              <button v-if="q.status === 'waiting'" @click="callPatient(q.id)" class="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-bold">Panggil Pasien</button>
              <RouterLink v-else-if="q.status === 'examining'" :to="`/doctor/examine/${q.id}`" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-block">
                Catat Pemeriksaan &amp; Resep
              </RouterLink>
              <span v-else class="text-xs text-slate-400">-</span>
            </td>
          </tr>
          <tr v-if="queues.length === 0">
            <td colspan="5" class="px-5 py-8 text-center text-slate-500">Belum ada antrean untuk Anda.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
