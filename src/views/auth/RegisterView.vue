<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getApiError } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()
const loading = ref(false)

const form = reactive({
  name: '',
  email: '',
  national_id: '',
  phone: '',
  gender: 'Laki-laki',
  birth_date: '',
  address: '',
  password: '',
})

async function submit() {
  loading.value = true
  try {
    await auth.register({ ...form, phone_number: form.phone })
    toast.success('Registrasi berhasil! Selamat datang di NalaSeva.')
    router.push('/patient/dashboard')
  } catch (err) {
    toast.error(getApiError(err, 'Registrasi gagal.'))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4 py-10 bg-gradient-to-br from-slate-100 to-emerald-50">
    <div class="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-slate-200 p-8 space-y-6">
      <div class="text-center">
        <h1 class="text-2xl font-extrabold text-slate-900">Registrasi Pasien Baru</h1>
        <p class="text-sm text-slate-500 mt-1">Buat akun untuk mendaftar antrean Puskesmas secara online</p>
      </div>

      <form @submit.prevent="submit" class="grid sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label class="block text-sm font-semibold text-slate-700 mb-1">Nama Lengkap</label>
          <input v-model="form.name" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1">Email</label>
          <input v-model="form.email" type="email" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1">NIK (16 Digit)</label>
          <input v-model="form.national_id" maxlength="16" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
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
        <div class="sm:col-span-2">
          <label class="block text-sm font-semibold text-slate-700 mb-1">Password (min 8 karakter)</label>
          <input v-model="form.password" type="password" minlength="8" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="sm:col-span-2 pt-2">
          <button :disabled="loading" type="submit" class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
            {{ loading ? 'Mendaftar...' : 'Daftar Sekarang' }}
          </button>
        </div>
      </form>

      <p class="text-center text-sm text-slate-600">
        Sudah punya akun? <RouterLink to="/login" class="font-bold text-emerald-600 hover:underline">Masuk</RouterLink>
      </p>
    </div>
  </div>
</template>
