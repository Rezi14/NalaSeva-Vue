<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import api, { getApiError } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import type { Doctor, DoctorSchedule, Polyclinic } from '@/types'

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()

const polyclinics = ref<Polyclinic[]>([])
const doctors = ref<Doctor[]>([])
const schedules = ref<DoctorSchedule[]>([])
const submitting = ref(false)

const today = new Date().toISOString().slice(0, 10)
const maxDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)

const form = reactive({
  polyclinic_id: '',
  doctor_id: '',
  doctor_schedule_id: '',
  date: today,
})

const filteredDoctors = computed(() =>
  doctors.value.filter((d) => String(d.polyclinic_id ?? d.polyclinic?.id) === String(form.polyclinic_id))
)
const filteredSchedules = computed(() =>
  schedules.value.filter((s) => String(s.doctor_id ?? s.doctor?.id) === String(form.doctor_id))
)

onMounted(async () => {
  try {
    const [p, d, s] = await Promise.all([
      api.get('/polyclinics'),
      api.get('/doctors'),
      api.get('/doctor-schedules'),
    ])
    polyclinics.value = p.data.data ?? []
    doctors.value = d.data.data ?? []
    schedules.value = s.data.data ?? []
  } catch (err) {
    toast.error(getApiError(err))
  }
})

async function submit() {
  submitting.value = true
  try {
    const profile = await auth.fetchProfile()
    const patientId = profile.patient?.id
    if (!patientId) {
      toast.error('Data profil pasien tidak ditemukan.')
      return
    }
    const { data } = await api.post('/queues', {
      patient_id: patientId,
      polyclinic_id: Number(form.polyclinic_id),
      doctor_id: Number(form.doctor_id),
      doctor_schedule_id: Number(form.doctor_schedule_id),
      date: form.date,
    })
    toast.success(data.message || 'Antrean berhasil dibuat!')
    router.push('/patient/queues')
  } catch (err) {
    toast.error(getApiError(err))
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
    <h2 class="font-bold text-slate-900 mb-4">Daftar Antrean Online</h2>
    <form @submit.prevent="submit" class="space-y-4">
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">1. Pilih Poliklinik</label>
        <select v-model="form.polyclinic_id" @change="form.doctor_id = ''; form.doctor_schedule_id = ''" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm">
          <option value="">-- Pilih Poliklinik --</option>
          <option v-for="p in polyclinics" :key="p.id" :value="p.id">{{ p.name }} ({{ p.code }})</option>
        </select>
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">2. Pilih Dokter</label>
        <select v-model="form.doctor_id" @change="form.doctor_schedule_id = ''" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm">
          <option value="">-- Pilih Dokter --</option>
          <option v-for="d in filteredDoctors" :key="d.id" :value="d.id">
            {{ d.user?.name || d.name }} — {{ d.specialization }}
          </option>
        </select>
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">3. Pilih Jadwal Praktik</label>
        <select v-model="form.doctor_schedule_id" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm">
          <option value="">-- Pilih Jadwal --</option>
          <option v-for="s in filteredSchedules" :key="s.id" :value="s.id">
            {{ s.day_of_week }} ({{ s.start_time }} - {{ s.end_time }})
          </option>
        </select>
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">4. Tanggal Kunjungan (H-7 s.d. Hari Ini)</label>
        <input v-model="form.date" type="date" :min="today" :max="maxDate" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <button :disabled="submitting" class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
        {{ submitting ? 'Memproses...' : 'Konfirmasi Pendaftaran Antrean' }}
      </button>
    </form>
  </div>
</template>
