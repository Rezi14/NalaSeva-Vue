<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import PaginationBar, { type PaginationMeta } from '@/components/PaginationBar.vue'
import type { Polyclinic, QueueItem } from '@/types'

const toast = useToastStore()
const queues = ref<QueueItem[]>([])
const meta = ref<PaginationMeta | null>(null)
const polyclinics = ref<Polyclinic[]>([])
const trashed = ref(false)
const filter = reactive({ date: '', polyclinic_id: '', status: '', is_priority: '' })

async function load(page = 1) {
  try {
    const params: Record<string, string | number> = { page, per_page: 15 }
    if (filter.date) params.date = filter.date
    if (filter.polyclinic_id) params.polyclinic_id = filter.polyclinic_id
    if (filter.status) params.status = filter.status
    if (filter.is_priority !== '') params.is_priority = filter.is_priority
    if (trashed.value) params.only_trashed = '1'
    const { data } = await api.get('/queues', { params })
    queues.value = data.data ?? []
    meta.value = data.meta ?? null
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function runAction(method: 'post' | 'patch' | 'delete', url: string, body?: Record<string, unknown>) {
  try {
    const { data } = method === 'delete' ? await api.delete(url) : await api[method](url, body ?? {})
    toast.success(data.message || 'Berhasil')
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

onMounted(async () => {
  try { polyclinics.value = (await api.get('/polyclinics')).data.data ?? [] } catch {}
  await load(1)
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex gap-2">
      <button @click="trashed = false; load(1)" :class="!trashed ? 'bg-emerald-600 text-white' : 'bg-white border'" class="px-4 py-2 rounded-xl text-xs font-bold">Aktif</button>
      <button @click="trashed = true; load(1)" :class="trashed ? 'bg-rose-600 text-white' : 'bg-white border'" class="px-4 py-2 rounded-xl text-xs font-bold">Tempat Sampah</button>
    </div>

    <form @submit.prevent="load(1)" class="bg-white rounded-2xl border p-4 flex flex-wrap gap-3 items-end shadow-sm">
      <div><label class="block text-xs font-semibold text-slate-500 mb-1">Tanggal</label><input v-model="filter.date" type="date" class="px-3 py-2 rounded-xl border text-sm" /></div>
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">Poliklinik</label>
        <select v-model="filter.polyclinic_id" class="px-3 py-2 rounded-xl border text-sm">
          <option value="">Semua Poli</option>
          <option v-for="p in polyclinics" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">Status</label>
        <select v-model="filter.status" class="px-3 py-2 rounded-xl border text-sm">
          <option value="">Semua Status</option>
          <option v-for="st in ['booked','waiting','examining','completed','cancelled']" :key="st" :value="st">{{ st.toUpperCase() }}</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">Prioritas</label>
        <select v-model="filter.is_priority" class="px-3 py-2 rounded-xl border text-sm">
          <option value="">Semua</option>
          <option value="1">Prioritas Lansia</option>
          <option value="0">Reguler</option>
        </select>
      </div>
      <button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Filter</button>
    </form>

    <div class="bg-white rounded-2xl border shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr><th class="px-5 py-3">Antrean</th><th class="px-5 py-3">Pasien</th><th class="px-5 py-3">Poli / Dokter</th><th class="px-5 py-3">Status</th><th class="px-5 py-3 text-right">Aksi</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="q in queues" :key="q.id">
              <td class="px-5 py-3.5"><p class="font-bold">{{ q.queue_number }}</p><p class="text-xs text-slate-500">{{ q.date }}</p></td>
              <td class="px-5 py-3.5"><p class="font-semibold">{{ q.patient?.user?.name || q.patient?.name || '-' }}</p><span v-if="q.is_priority" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Prioritas Lansia</span></td>
              <td class="px-5 py-3.5"><p class="font-medium">{{ q.polyclinic?.name || '-' }}</p><p class="text-xs text-slate-500">{{ q.doctor?.user?.name || q.doctor?.name || '-' }}</p></td>
              <td class="px-5 py-3.5"><span class="px-2.5 py-1 rounded-full text-xs font-bold uppercase bg-slate-100">{{ q.status }}</span></td>
              <td class="px-5 py-3.5">
                <div class="flex justify-end flex-wrap gap-1.5">
                  <button v-if="trashed" @click="runAction('post', `/queues/${q.id}/restore`)" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">Restore</button>
                  <template v-else>
                    <button v-if="q.status === 'booked'" @click="runAction('post', `/queues/${q.id}/checkin`, { reason: 'Check-in via Vue' })" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Check-In</button>
                    <button v-if="q.status === 'waiting'" @click="runAction('patch', `/queues/${q.id}`, { status: 'examining' })" class="px-2.5 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold">Panggil</button>
                    <button v-if="q.status === 'waiting'" @click="runAction('post', `/queues/${q.id}/skip`)" class="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-xs font-semibold">Skip</button>
                    <button v-if="q.status === 'examining'" @click="runAction('post', `/queues/${q.id}/recall`)" class="px-2.5 py-1.5 rounded-lg bg-indigo-100 text-indigo-800 text-xs font-semibold">Recall</button>
                    <button v-if="['booked','waiting'].includes(q.status)" @click="runAction('delete', `/queues/${q.id}`)" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold">Batal</button>
                  </template>
                </div>
              </td>
            </tr>
            <tr v-if="queues.length === 0"><td colspan="5" class="px-5 py-8 text-center text-slate-500">Tidak ada data antrean.</td></tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :meta="meta" @change="load" />
    </div>
  </div>
</template>
