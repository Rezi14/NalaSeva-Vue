<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const saving = ref(false)

const form = reactive({
  name: '',
  email: '',
  national_id: '',
  phone: '',
  gender: 'Laki-laki',
  birth_date: '',
  address: '',
})

onMounted(async () => {
  try {
    const user = await auth.fetchProfile()
    Object.assign(form, {
      name: user.name || '',
      email: user.email || '',
      national_id: user.national_id || '',
      phone: user.phone || '',
      gender: user.gender || 'Laki-laki',
      birth_date: user.birth_date || '',
      address: user.address || '',
    })
  } catch (err) {
    toast.error(getApiError(err))
  }
})

const fcmToken = ref('')

async function saveFcm() {
  try {
    const { data } = await api.post('/auth/fcm-token', { fcm_token: fcmToken.value })
    toast.success(data.message || 'FCM token disimpan.')
    fcmToken.value = ''
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function save() {
  saving.value = true
  try {
    const { data } = await api.put('/auth/update-profile', {
      name: form.name,
      email: form.email,
      phone: form.phone,
      gender: form.gender,
      birth_date: form.birth_date,
      address: form.address,
    })
    if (data.data) auth.setSession(auth.token!, data.data)
    toast.success('Profil berhasil diperbarui.')
  } catch (err) {
    toast.error(getApiError(err))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
    <h2 class="font-bold text-slate-900 mb-4">Profil Akun Saya</h2>
    <form @submit.prevent="save" class="grid sm:grid-cols-2 gap-4">
      <div class="sm:col-span-2">
        <label class="block text-sm font-semibold text-slate-700 mb-1">Nama Lengkap</label>
        <input v-model="form.name" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">Email</label>
        <input v-model="form.email" type="email" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">NIK</label>
        <input :value="form.national_id" disabled class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 text-sm" />
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">No. Telepon</label>
        <input v-model="form.phone" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">Jenis Kelamin</label>
        <select v-model="form.gender" class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm">
          <option value="Laki-laki">Laki-laki</option>
          <option value="Perempuan">Perempuan</option>
        </select>
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">Tanggal Lahir</label>
        <input v-model="form.birth_date" type="date" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">Alamat</label>
        <input v-model="form.address" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div class="sm:col-span-2 pt-2">
        <button :disabled="saving" class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm">
          {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
        </button>
      </div>
    </form>

    <div class="mt-6 pt-6 border-t border-slate-100 space-y-3">
      <h3 class="font-bold text-slate-900 text-sm">Token Notifikasi Perangkat (FCM)</h3>
      <form @submit.prevent="saveFcm" class="flex gap-2">
        <input v-model="fcmToken" placeholder="Masukkan FCM device token..." required class="flex-1 px-4 py-2 rounded-xl border border-slate-300 text-sm" />
        <button class="px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Simpan Token</button>
      </form>
    </div>
  </div>
</template>
