<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import type { Doctor, DoctorSchedule, Polyclinic } from '@/types'

const toast = useToastStore()
const tab = ref<'poly' | 'doctor' | 'schedule' | 'holiday' | 'leave'>('poly')
const trashed = ref(false)

const polyclinics = ref<Polyclinic[]>([])
const allPolyclinics = ref<Polyclinic[]>([])
const doctors = ref<Doctor[]>([])
const allDoctors = ref<Doctor[]>([])
const schedules = ref<DoctorSchedule[]>([])
const holidays = ref<Array<{ id: number; holiday_date: string; description?: string }>>([])
const leaves = ref<Array<{ id: number; doctor_id: number; leave_date: string; reason?: string; doctor?: Doctor }>>([])

const newPoly = reactive({ code: '', name: '', description: '' })
const newDoc = reactive({
  name: '', email: '', password: '', polyclinic_id: '', specialization: '', license_number: '',
  national_id: '', gender: 'Laki-laki', birth_date: '', phone: '', address: '',
})
const newSch = reactive({ doctor_id: '', day_of_week: 'Senin', start_time: '08:00', end_time: '12:00' })
const newHoliday = reactive({ holiday_date: '', description: '' })
const newLeave = reactive({ doctor_id: '', leave_date: '', reason: '' })

async function load() {
  try {
    const t = trashed.value ? { only_trashed: '1' } : {}
    const [p, ap, d, ad, s, h, lv] = await Promise.all([
      api.get('/polyclinics', { params: t }),
      api.get('/polyclinics'),
      api.get('/doctors', { params: t }),
      api.get('/doctors'),
      api.get('/doctor-schedules', { params: t }),
      api.get('/clinic-holidays'),
      api.get('/doctor-leaves'),
    ])
    polyclinics.value = p.data.data ?? []
    allPolyclinics.value = ap.data.data ?? []
    doctors.value = d.data.data ?? []
    allDoctors.value = ad.data.data ?? []
    schedules.value = s.data.data ?? []
    holidays.value = h.data.data ?? []
    leaves.value = lv.data.data ?? []
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function run(fn: () => Promise<any>, okMsg?: string) {
  try {
    const res = await fn()
    toast.success(okMsg || res.data?.message || 'Berhasil')
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap gap-2">
        <button @click="tab='poly'" :class="tab==='poly' ? 'bg-slate-900 text-white' : 'bg-white border'" class="px-3.5 py-2 rounded-xl text-xs font-bold">Poliklinik ({{ polyclinics.length }})</button>
        <button @click="tab='doctor'" :class="tab==='doctor' ? 'bg-slate-900 text-white' : 'bg-white border'" class="px-3.5 py-2 rounded-xl text-xs font-bold">Dokter ({{ doctors.length }})</button>
        <button @click="tab='schedule'" :class="tab==='schedule' ? 'bg-slate-900 text-white' : 'bg-white border'" class="px-3.5 py-2 rounded-xl text-xs font-bold">Jadwal ({{ schedules.length }})</button>
        <button @click="tab='holiday'" :class="tab==='holiday' ? 'bg-slate-900 text-white' : 'bg-white border'" class="px-3.5 py-2 rounded-xl text-xs font-bold">Hari Libur ({{ holidays.length }})</button>
        <button @click="tab='leave'" :class="tab==='leave' ? 'bg-slate-900 text-white' : 'bg-white border'" class="px-3.5 py-2 rounded-xl text-xs font-bold">Cuti Dokter ({{ leaves.length }})</button>
      </div>
      <div class="flex gap-2">
        <button @click="trashed = false; load()" :class="!trashed ? 'bg-emerald-600 text-white' : 'bg-white border'" class="px-3 py-1.5 rounded-xl text-xs font-bold">Aktif</button>
        <button @click="trashed = true; load()" :class="trashed ? 'bg-rose-600 text-white' : 'bg-white border'" class="px-3 py-1.5 rounded-xl text-xs font-bold">Tempat Sampah</button>
      </div>
    </div>

    <!-- Polyclinics -->
    <div v-if="tab==='poly'" class="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
      <form v-if="!trashed" @submit.prevent="run(() => api.post('/polyclinics', { ...newPoly, code: newPoly.code.toUpperCase() })).then(() => Object.assign(newPoly, { code: '', name: '', description: '' }))" class="grid sm:grid-cols-4 gap-2">
        <input v-model="newPoly.code" placeholder="Kode (MATA)" maxlength="5" required class="px-3 py-2 rounded-xl border text-xs uppercase" />
        <input v-model="newPoly.name" placeholder="Nama Poliklinik" required class="px-3 py-2 rounded-xl border text-xs" />
        <input v-model="newPoly.description" placeholder="Deskripsi" class="px-3 py-2 rounded-xl border text-xs" />
        <button class="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">+ Tambah Poli</button>
      </form>
      <ul class="divide-y text-sm">
        <li v-for="p in polyclinics" :key="p.id" class="py-2.5 flex justify-between items-center">
          <span><strong>{{ p.name }}</strong> <span class="text-xs font-mono text-slate-500">({{ p.code }})</span></span>
          <button v-if="trashed" @click="run(() => api.post(`/polyclinics/${p.id}/restore`))" class="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-bold">Restore</button>
          <button v-else @click="run(() => api.delete(`/polyclinics/${p.id}`))" class="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold">Hapus</button>
        </li>
      </ul>
    </div>

    <!-- Doctors -->
    <div v-if="tab==='doctor'" class="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
      <form v-if="!trashed" @submit.prevent="run(() => api.post('/doctors', { ...newDoc, polyclinic_id: Number(newDoc.polyclinic_id) }))" class="grid sm:grid-cols-3 gap-2">
        <input v-model="newDoc.name" placeholder="Nama Dokter" required class="px-3 py-2 rounded-xl border text-xs" />
        <input v-model="newDoc.email" type="email" placeholder="Email" required class="px-3 py-2 rounded-xl border text-xs" />
        <input v-model="newDoc.password" type="password" placeholder="Password (min 6)" required class="px-3 py-2 rounded-xl border text-xs" />
        <select v-model="newDoc.polyclinic_id" required class="px-3 py-2 rounded-xl border text-xs">
          <option value="">-- Pilih Poli --</option>
          <option v-for="p in allPolyclinics" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
        <input v-model="newDoc.specialization" placeholder="Spesialisasi" required class="px-3 py-2 rounded-xl border text-xs" />
        <input v-model="newDoc.license_number" placeholder="No. SIP" required class="px-3 py-2 rounded-xl border text-xs" />
        <input v-model="newDoc.national_id" maxlength="16" placeholder="NIK 16 Digit" required class="px-3 py-2 rounded-xl border text-xs" />
        <select v-model="newDoc.gender" class="px-3 py-2 rounded-xl border text-xs"><option value="Laki-laki">Laki-laki</option><option value="Perempuan">Perempuan</option></select>
        <input v-model="newDoc.birth_date" type="date" required class="px-3 py-2 rounded-xl border text-xs" />
        <input v-model="newDoc.phone" placeholder="Telepon" required class="px-3 py-2 rounded-xl border text-xs" />
        <input v-model="newDoc.address" placeholder="Alamat" required class="px-3 py-2 rounded-xl border text-xs" />
        <button class="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">+ Tambah Dokter</button>
      </form>
      <ul class="divide-y text-sm">
        <li v-for="doc in doctors" :key="doc.id" class="py-2.5 flex justify-between items-center">
          <div>
            <p class="font-bold">{{ doc.user?.name || doc.name }} — <span class="text-xs text-slate-500">{{ doc.specialization }}</span></p>
            <p class="text-xs text-slate-500">Poli: {{ doc.polyclinic?.name || '-' }} | SIP: {{ doc.license_number || '-' }}</p>
          </div>
          <button v-if="trashed" @click="run(() => api.post(`/doctors/${doc.id}/restore`))" class="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-bold">Restore</button>
          <button v-else @click="run(() => api.delete(`/doctors/${doc.id}`))" class="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold">Hapus</button>
        </li>
      </ul>
    </div>

    <!-- Schedules -->
    <div v-if="tab==='schedule'" class="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
      <form v-if="!trashed" @submit.prevent="run(() => api.post('/doctor-schedules', { ...newSch, doctor_id: Number(newSch.doctor_id) }))" class="grid sm:grid-cols-5 gap-2">
        <select v-model="newSch.doctor_id" required class="px-3 py-2 rounded-xl border text-xs">
          <option value="">-- Pilih Dokter --</option>
          <option v-for="d in allDoctors" :key="d.id" :value="d.id">{{ d.user?.name || d.name }}</option>
        </select>
        <select v-model="newSch.day_of_week" class="px-3 py-2 rounded-xl border text-xs">
          <option v-for="day in ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu']" :key="day" :value="day">{{ day }}</option>
        </select>
        <input v-model="newSch.start_time" type="time" required class="px-3 py-2 rounded-xl border text-xs" />
        <input v-model="newSch.end_time" type="time" required class="px-3 py-2 rounded-xl border text-xs" />
        <button class="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">+ Tambah Jadwal</button>
      </form>
      <ul class="divide-y text-sm">
        <li v-for="s in schedules" :key="s.id" class="py-2.5 flex justify-between items-center">
          <span><strong>{{ s.doctor?.user?.name || s.doctor?.name || `Dokter #${s.doctor_id}` }}</strong> — {{ s.day_of_week }} ({{ s.start_time }} - {{ s.end_time }})</span>
          <button v-if="trashed" @click="run(() => api.post(`/doctor-schedules/${s.id}/restore`))" class="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-bold">Restore</button>
          <button v-else @click="run(() => api.delete(`/doctor-schedules/${s.id}`))" class="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold">Hapus</button>
        </li>
      </ul>
    </div>

    <!-- Holidays -->
    <div v-if="tab==='holiday'" class="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
      <form @submit.prevent="run(() => api.post('/clinic-holidays', newHoliday)).then(() => Object.assign(newHoliday, { holiday_date: '', description: '' }))" class="grid sm:grid-cols-3 gap-2">
        <input v-model="newHoliday.holiday_date" type="date" required class="px-3 py-2 rounded-xl border text-xs" />
        <input v-model="newHoliday.description" placeholder="Keterangan" class="px-3 py-2 rounded-xl border text-xs" />
        <button class="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">+ Tambah Hari Libur</button>
      </form>
      <ul class="divide-y text-sm">
        <li v-for="h in holidays" :key="h.id" class="py-2.5 flex justify-between items-center">
          <span><strong>{{ h.holiday_date }}</strong> — {{ h.description || '-' }}</span>
          <button @click="run(() => api.delete(`/clinic-holidays/${h.id}`))" class="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold">Hapus</button>
        </li>
      </ul>
    </div>

    <!-- Doctor Leaves -->
    <div v-if="tab==='leave'" class="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
      <form @submit.prevent="run(() => api.post('/doctor-leaves', { ...newLeave, doctor_id: Number(newLeave.doctor_id) })).then(() => Object.assign(newLeave, { doctor_id: '', leave_date: '', reason: '' }))" class="grid sm:grid-cols-4 gap-2">
        <select v-model="newLeave.doctor_id" required class="px-3 py-2 rounded-xl border text-xs">
          <option value="">-- Pilih Dokter --</option>
          <option v-for="d in allDoctors" :key="d.id" :value="d.id">{{ d.user?.name || d.name }}</option>
        </select>
        <input v-model="newLeave.leave_date" type="date" required class="px-3 py-2 rounded-xl border text-xs" />
        <input v-model="newLeave.reason" placeholder="Alasan cuti" class="px-3 py-2 rounded-xl border text-xs" />
        <button class="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">+ Tambah Cuti</button>
      </form>
      <ul class="divide-y text-sm">
        <li v-for="lv in leaves" :key="lv.id" class="py-2.5 flex justify-between items-center">
          <span><strong>{{ lv.leave_date }}</strong> — {{ lv.doctor?.user?.name || `Dokter #${lv.doctor_id}` }} ({{ lv.reason || '-' }})</span>
          <button @click="run(() => api.delete(`/doctor-leaves/${lv.id}`))" class="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold">Hapus</button>
        </li>
      </ul>
    </div>
  </div>
</template>
