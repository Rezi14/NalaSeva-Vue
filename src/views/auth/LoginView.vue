<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getApiError } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)

function quickFill(demoEmail: string) {
  email.value = demoEmail
  password.value = 'password123'
}

async function submit() {
  loading.value = true
  try {
    const user = await auth.login(email.value, password.value)
    toast.success(`Selamat datang kembali, ${user.name}!`)
    router.push(auth.defaultHomeRoute())
  } catch (err) {
    toast.error(getApiError(err, 'Login gagal.'))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 to-emerald-50">
    <div class="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 p-8 space-y-6">
      <div class="text-center space-y-2">
        <RouterLink to="/" class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-600 text-white font-extrabold text-lg">NS</RouterLink>
        <h1 class="text-2xl font-extrabold text-slate-900">Masuk ke NalaSeva</h1>
        <p class="text-sm text-slate-500">Gunakan akun Pasien, Dokter, Apoteker, atau Admin</p>
      </div>

      <form @submit.prevent="submit" class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1">Email</label>
          <input v-model="email" type="email" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emerald-500" placeholder="nama@email.com" />
        </div>
        <div>
          <div class="flex justify-between mb-1">
            <label class="text-sm font-semibold text-slate-700">Password</label>
            <RouterLink to="/forgot-password" class="text-xs font-semibold text-emerald-600 hover:underline">Lupa password?</RouterLink>
          </div>
          <input v-model="password" type="password" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emerald-500" placeholder="••••••••" />
        </div>
        <button :disabled="loading" type="submit" class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm transition">
          {{ loading ? 'Memproses...' : 'Masuk' }}
        </button>
      </form>

      <div class="pt-4 border-t border-slate-100 space-y-2">
        <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">Akun Cepat (Seeder Lokal)</p>
        <div class="grid grid-cols-3 gap-2">
          <button type="button" @click="quickFill('admin@admin.com')" class="py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-xs font-semibold">Admin</button>
          <button type="button" @click="quickFill('dr.andi@dokter.com')" class="py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-xs font-semibold">Dokter</button>
          <button type="button" @click="quickFill('apoteker@apoteker.com')" class="py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-xs font-semibold">Apoteker</button>
        </div>
      </div>

      <p class="text-center text-sm text-slate-600">
        Pasien baru? <RouterLink to="/register" class="font-bold text-emerald-600 hover:underline">Daftar di sini</RouterLink>
      </p>
    </div>
  </div>
</template>
