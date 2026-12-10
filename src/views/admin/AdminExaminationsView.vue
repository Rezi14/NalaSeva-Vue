<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import PaginationBar, { type PaginationMeta } from '@/components/PaginationBar.vue'
import type { Examination } from '@/types'

const toast = useToastStore()
const examinations = ref<Examination[]>([])
const meta = ref<PaginationMeta | null>(null)
const trashed = ref(false)

async function load(page = 1) {
  try {
    const params: Record<string, string | number> = { page, per_page: 15 }
    if (trashed.value) params.only_trashed = '1'
    const { data } = await api.get('/examinations', { params })
    examinations.value = data.data ?? []
    meta.value = data.meta ?? null
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function deleteExam(id: number) {
  if (!confirm('Hapus rekam medis ini?')) return
  try {
    const { data } = await api.delete(`/examinations/${id}`)
    toast.success(data.message)
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function restoreExam(id: number) {
  try {
    const { data } = await api.post(`/examinations/${id}/restore`)
    toast.success(data.message)
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

onMounted(() => load(1))
</script>

<template>
  <div class="space-y-4">
    <div class="flex gap-2">
      <button @click="trashed = false; load(1)" class="px-4 py-2 rounded-xl text-xs font-bold" :class="!trashed ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200'">Aktif</button>
      <button @click="trashed = true; load(1)" class="px-4 py-2 rounded-xl text-xs font-bold" :class="trashed ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200'">Tempat Sampah</button>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th class="px-5 py-3">Antrean / Pasien</th>
              <th class="px-5 py-3">Dokter</th>
              <th class="px-5 py-3">Diagnosis &amp; Tindakan</th>
              <th class="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="ex in examinations" :key="ex.id">
              <td class="px-5 py-3.5"><p class="font-bold">{{ ex.queue?.queue_number || '-' }} — {{ ex.queue?.patient?.user?.name || '-' }}</p><p class="text-xs text-slate-500">{{ ex.queue?.date || '-' }}</p></td>
              <td class="px-5 py-3.5 text-xs">{{ ex.doctor?.user?.name || '-' }}</td>
              <td class="px-5 py-3.5 text-xs"><strong>{{ ex.diagnosis }}</strong><br />{{ ex.treatment }}</td>
              <td class="px-5 py-3.5 text-right">
                <button v-if="trashed" @click="restoreExam(ex.id)" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">Restore</button>
                <button v-else @click="deleteExam(ex.id)" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold">Hapus</button>
              </td>
            </tr>
            <tr v-if="examinations.length === 0"><td colspan="4" class="px-5 py-8 text-center text-slate-500">Belum ada data rekam medis.</td></tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :meta="meta" @change="load" />
    </div>
  </div>
</template>
