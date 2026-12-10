<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const router = useRouter()
const step = ref<1 | 2>(1)
const loading = ref(false)
const devOtp = ref('')

const form = reactive({
  email: '',
  national_id: '',
  otp_code: '',
  new_password: '',
})

async function requestOtp() {
  loading.value = true
  try {
    const { data } = await api.post('/auth/forgot-password/otp', {
      email: form.email,
      national_id: form.national_id,
    })
    devOtp.value = data.data?.otp_code_testing || ''
    toast.success(data.message)
    step.value = 2
  } catch (err) {
    toast.error(getApiError(err))
  } finally {
    loading.value = false
  }
}

async function resetPassword() {
  loading.value = true
  try {
    const { data } = await api.post('/auth/forgot-password', form)
    toast.success(data.message)
    router.push('/login')
  } catch (err) {
    toast.error(getApiError(err))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 to-emerald-50">
    <div class="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 p-8 space-y-6">
      <div class="text-center">
        <h1 class="text-2xl font-extrabold text-slate-900">Reset Password (OTP)</h1>
        <p class="text-sm text-slate-500 mt-1">Verifikasi email &amp; NIK untuk menerima kode OTP</p>
      </div>

      <div v-if="devOtp" class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center">
        Kode OTP Testing Lokal: <span class="font-mono text-base">{{ devOtp }}</span>
      </div>

      <form v-if="step === 1" @submit.prevent="requestOtp" class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1">Email</label>
          <input v-model="form.email" type="email" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1">NIK (16 Digit)</label>
          <input v-model="form.national_id" maxlength="16" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button :disabled="loading" class="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm">
          {{ loading ? 'Mengirim...' : 'Kirim Kode OTP' }}
        </button>
      </form>

      <form v-else @submit.prevent="resetPassword" class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1">Kode OTP (6 Digit)</label>
          <input v-model="form.otp_code" maxlength="6" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-center tracking-widest font-bold" />
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-1">Password Baru</label>
          <input v-model="form.new_password" type="password" minlength="8" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button :disabled="loading" class="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm">
          {{ loading ? 'Menyimpan...' : 'Simpan Password Baru' }}
        </button>
      </form>

      <p class="text-center text-sm text-slate-600">
        <RouterLink to="/login" class="font-semibold text-emerald-600 hover:underline">&larr; Kembali ke Login</RouterLink>
      </p>
    </div>
  </div>
</template>
