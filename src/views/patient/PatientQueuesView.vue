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

async function cancelQueue(id: number) {
  if (!confirm('Batalkan antrean ini?')) return
  try {
    const { data } = await api.delete(`/queues/${id}`)
    toast.success(data.message || 'Antrean dibatalkan.')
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
            <th class="px-6 py-3">No. Antrean</th>
            <th class="px-6 py-3">Tanggal</th>
            <th class="px-6 py-3">Poliklinik</th>
            <th class="px-6 py-3">Dokter</th>
            <th class="px-6 py-3">Status</th>
            <th class="px-6 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="q in queues" :key="q.id">
            <td class="px-6 py-4 font-bold text-slate-900">
              {{ q.queue_number }}
              <span v-if="q.is_priority" class="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800">Prioritas</span>
            </td>
            <td class="px-6 py-4">{{ q.date }}</td>
            <td class="px-6 py-4">{{ q.polyclinic?.name || '-' }}</td>
            <td class="px-6 py-4">{{ q.doctor?.user?.name || q.doctor?.name || '-' }}</td>
            <td class="px-6 py-4"><span class="px-2.5 py-1 rounded-full text-xs font-bold uppercase bg-slate-100">{{ q.status }}</span></td>
            <td class="px-6 py-4 text-right">
              <button
                v-if="['booked', 'waiting'].includes(q.status)"
                @click="cancelQueue(q.id)"
                class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold"
              >
                Batalkan
              </button>
              <span v-else class="text-xs text-slate-400">-</span>
            </td>
          </tr>
          <tr v-if="queues.length === 0">
            <td colspan="6" class="px-6 py-8 text-center text-slate-500">Belum ada data antrean.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
