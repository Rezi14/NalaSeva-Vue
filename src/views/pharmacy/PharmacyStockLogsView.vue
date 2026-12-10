<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import type { Medicine } from '@/types'

const route = useRoute()
const toast = useToastStore()
const medicine = ref<Medicine | null>(null)
const logs = ref<Array<Record<string, any>>>([])

onMounted(async () => {
  try {
    const [m, l] = await Promise.all([
      api.get(`/medicines/${route.params.id}`),
      api.get(`/medicines/${route.params.id}/stock-logs`),
    ])
    medicine.value = m.data.data
    logs.value = l.data.data ?? []
  } catch (err) {
    toast.error(getApiError(err))
  }
})
</script>

<template>
  <div class="space-y-4">
    <RouterLink to="/pharmacy/medicines" class="inline-block text-sm font-semibold text-emerald-600 hover:underline">&larr; Kembali ke Daftar Obat</RouterLink>
    <h2 class="font-bold text-slate-900">Riwayat Mutasi Stok — {{ medicine?.name || 'Obat' }}</h2>

    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th class="px-5 py-3">Waktu</th>
              <th class="px-5 py-3">Tipe</th>
              <th class="px-5 py-3">Perubahan</th>
              <th class="px-5 py-3">Sebelum &rarr; Sesudah</th>
              <th class="px-5 py-3">Petugas &amp; Catatan</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="log in logs" :key="log.id">
              <td class="px-5 py-3 text-xs text-slate-500">{{ log.created_at }}</td>
              <td class="px-5 py-3"><span class="px-2 py-0.5 rounded text-xs font-bold uppercase bg-slate-100">{{ log.type }}</span></td>
              <td class="px-5 py-3 font-bold" :class="log.quantity_change >= 0 ? 'text-emerald-600' : 'text-rose-600'">
                {{ log.quantity_change >= 0 ? '+' : '' }}{{ log.quantity_change }}
              </td>
              <td class="px-5 py-3">{{ log.stock_before }} &rarr; <strong>{{ log.stock_after }}</strong></td>
              <td class="px-5 py-3 text-xs text-slate-600">{{ log.user?.name || 'System' }} — {{ log.notes || '-' }}</td>
            </tr>
            <tr v-if="logs.length === 0">
              <td colspan="5" class="px-5 py-8 text-center text-slate-500">Belum ada riwayat mutasi stok.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
