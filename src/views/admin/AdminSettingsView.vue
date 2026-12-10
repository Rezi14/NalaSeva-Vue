<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const profile = reactive({ name: '', address: '', phone: '', email: '' })
const settings = reactive({
  registration_fee: 10000,
  slot_duration_minutes: 15,
  low_stock_threshold: 10,
  payment_expiry_hours: 24,
})

onMounted(async () => {
  try {
    const [p, s] = await Promise.all([api.get('/puskesmas-profile'), api.get('/settings')])
    Object.assign(profile, p.data.data ?? {})
    Object.assign(settings, s.data.data ?? {})
  } catch (err) {
    toast.error(getApiError(err))
  }
})

async function saveProfile() {
  try {
    const { data } = await api.put('/puskesmas-profile', profile)
    toast.success(data.message || 'Profil Puskesmas diperbarui.')
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function saveSettings() {
  try {
    const { data } = await api.put('/settings', settings)
    toast.success(data.message || 'Pengaturan diperbarui.')
  } catch (err) {
    toast.error(getApiError(err))
  }
}
</script>

<template>
  <div class="grid lg:grid-cols-2 gap-6">
    <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      <h2 class="font-bold text-slate-900">Profil Puskesmas</h2>
      <form @submit.prevent="saveProfile" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Puskesmas</label>
          <input v-model="profile.name" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Alamat</label>
          <input v-model="profile.address" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Telepon</label>
          <input v-model="profile.phone" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Email</label>
          <input v-model="profile.email" type="email" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button class="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold">Simpan Profil</button>
      </form>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      <h2 class="font-bold text-slate-900">Pengaturan Operasional</h2>
      <form @submit.prevent="saveSettings" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Biaya Pendaftaran (Rp)</label>
          <input v-model.number="settings.registration_fee" type="number" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Durasi Slot (Menit)</label>
          <input v-model.number="settings.slot_duration_minutes" type="number" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Ambang Stok Menipis</label>
          <input v-model.number="settings.low_stock_threshold" type="number" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Batas Kedaluwarsa Tagihan (Jam)</label>
          <input v-model.number="settings.payment_expiry_hours" type="number" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button class="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold">Simpan Pengaturan</button>
      </form>
    </div>
  </div>
</template>
