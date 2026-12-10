<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const stats = ref<Record<string, any>>({})
const isOnline = ref(true)

async function load() {
  try {
    const [s, profile] = await Promise.all([api.get('/dashboard-stats'), auth.fetchProfile()])
    stats.value = s.data.data ?? {}
    isOnline.value = Boolean(profile.doctor?.is_online ?? true)
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function toggleStatus() {
  try {
    const next = !isOnline.value
    const { data } = await api.patch('/doctors/me/status', { is_online: next })
    isOnline.value = next
    toast.success(data.message || 'Status diperbarui.')
  } catch (err) {
    toast.error(getApiError(err))
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="font-bold text-slate-900 text-lg">Status Praktik Anda</h2>
        <p class="text-sm text-slate-500">
          Status saat ini:
          <strong :class="isOnline ? 'text-emerald-600' : 'text-amber-600'">
            {{ isOnline ? 'Online (Siap Memeriksa)' : 'Sedang Istirahat' }}
          </strong>
        </p>
      </div>
      <button
        @click="toggleStatus"
        class="px-5 py-2.5 rounded-xl font-bold text-sm text-white transition"
        :class="isOnline ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-600 hover:bg-emerald-700'"
      >
        {{ isOnline ? 'Ubah ke Istirahat' : 'Aktifkan Status Online' }}
      </button>
    </div>

    <div class="grid sm:grid-cols-3 gap-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Antrean Aktif Hari Ini</p>
        <p class="text-3xl font-extrabold text-emerald-600 mt-1">{{ stats.active_queues_today ?? 0 }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <p class="text-xs font-semibold text-slate-500 uppercase">Pemeriksaan Selesai</p>
        <p class="text-3xl font-extrabold text-sky-600 mt-1">{{ stats.completed_queues_today ?? 0 }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase">Ruang Periksa</p>
          <p class="text-sm text-slate-600 mt-1">Lihat pasien Anda</p>
        </div>
        <RouterLink to="/doctor/queues" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">Buka Antrean</RouterLink>
      </div>
    </div>
  </div>
</template>
