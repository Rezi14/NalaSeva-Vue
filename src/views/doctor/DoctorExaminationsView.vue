<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import PaginationBar, { type PaginationMeta } from '@/components/PaginationBar.vue'
import type { Examination } from '@/types'

const toast = useToastStore()
const examinations = ref<Examination[]>([])
const meta = ref<PaginationMeta | null>(null)

async function load(page = 1) {
  try {
    const { data } = await api.get('/examinations', { params: { page, per_page: 15 } })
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

onMounted(() => load(1))
</script>

<template>
  <div class="space-y-4">
    <div v-for="exam in examinations" :key="exam.id" class="bg-white rounded-2xl border p-5 shadow-sm space-y-2">
      <div class="flex flex-wrap justify-between items-center gap-2">
        <div>
          <p class="font-bold text-slate-900">{{ exam.queue?.patient?.user?.name || '-' }} ({{ exam.queue?.queue_number || '-' }})</p>
          <p class="text-xs text-slate-500">{{ exam.queue?.date || '-' }}</p>
        </div>
        <div class="flex gap-2">
          <RouterLink :to="`/doctor/examinations/${exam.id}/edit`" class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">Edit / Ubah Resep</RouterLink>
          <button @click="deleteExam(exam.id)" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold">Hapus</button>
        </div>
      </div>
      <p class="text-sm text-slate-700"><strong>Diagnosis:</strong> {{ exam.diagnosis }} | <strong>Tindakan:</strong> {{ exam.treatment }}</p>
    </div>
    <div v-if="examinations.length === 0" class="bg-white rounded-2xl border p-8 text-center text-slate-500 text-sm">Belum ada riwayat pemeriksaan.</div>
    <PaginationBar :meta="meta" @change="load" />
  </div>
</template>
