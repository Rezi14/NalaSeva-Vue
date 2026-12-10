<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import PaginationBar, { type PaginationMeta } from '@/components/PaginationBar.vue'

const toast = useToastStore()
const patients = ref<Array<Record<string, any>>>([])
const meta = ref<PaginationMeta | null>(null)
const trashed = ref(false)
const showCreate = ref(false)
const search = ref('')
const editingId = ref<number | null>(null)
const editForm = reactive({ name: '', phone: '', national_id: '' })
const form = reactive({
  name: '', email: '', password: '', national_id: '', phone: '', gender: 'Laki-laki', birth_date: '', address: '',
})

async function load(page = 1) {
  try {
    const params: Record<string, string | number> = { page, per_page: 15 }
    if (search.value) params.search = search.value
    if (trashed.value) params.only_trashed = '1'
    const { data } = await api.get('/patients', { params })
    patients.value = data.data ?? []
    meta.value = data.meta ?? null
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function createPatient() {
  try {
    const { data } = await api.post('/patients', form)
    toast.success(data.message || 'Pasien didaftarkan.')
    Object.assign(form, { name: '', email: '', password: '', national_id: '', phone: '', gender: 'Laki-laki', birth_date: '', address: '' })
    showCreate.value = false
    await load(1)
  } catch (err) {
    toast.error(getApiError(err))
  }
}

function startEdit(p: Record<string, any>) {
  editingId.value = p.id
  editForm.name = p.user?.name || ''
  editForm.phone = p.user?.phone || ''
  editForm.national_id = p.user?.national_id || ''
}

async function saveEdit(id: number) {
  try {
    const { data } = await api.put(`/patients/${id}`, editForm)
    toast.success(data.message)
    editingId.value = null
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function deletePatient(id: number) {
  if (!confirm('Hapus pasien ini?')) return
  try {
    const { data } = await api.delete(`/patients/${id}`)
    toast.success(data.message)
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function restorePatient(id: number) {
  try {
    const { data } = await api.post(`/patients/${id}/restore`)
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
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex gap-2">
        <button @click="trashed = false; load(1)" class="px-4 py-2 rounded-xl text-xs font-bold" :class="!trashed ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200'">Aktif</button>
        <button @click="trashed = true; load(1)" class="px-4 py-2 rounded-xl text-xs font-bold" :class="trashed ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200'">Tempat Sampah</button>
      </div>
      <form @submit.prevent="load(1)" class="flex gap-2">
        <input v-model="search" placeholder="Cari nama/email/NIK..." class="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <button class="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Cari</button>
      </form>
    </div>

    <div v-if="!trashed" class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
      <button @click="showCreate = !showCreate" class="text-sm font-bold text-emerald-700">+ Daftarkan Pasien Baru</button>
      <form v-if="showCreate" @submit.prevent="createPatient" class="grid sm:grid-cols-3 gap-3 pt-2">
        <input v-model="form.name" placeholder="Nama Lengkap" required class="px-3 py-2 rounded-xl border text-sm" />
        <input v-model="form.email" type="email" placeholder="Email" required class="px-3 py-2 rounded-xl border text-sm" />
        <input v-model="form.password" type="password" placeholder="Password (min 6)" required class="px-3 py-2 rounded-xl border text-sm" />
        <input v-model="form.national_id" maxlength="16" placeholder="NIK 16 Digit" required class="px-3 py-2 rounded-xl border text-sm" />
        <input v-model="form.phone" placeholder="Telepon" required class="px-3 py-2 rounded-xl border text-sm" />
        <select v-model="form.gender" class="px-3 py-2 rounded-xl border text-sm"><option value="Laki-laki">Laki-laki</option><option value="Perempuan">Perempuan</option></select>
        <input v-model="form.birth_date" type="date" required class="px-3 py-2 rounded-xl border text-sm" />
        <input v-model="form.address" placeholder="Alamat" required class="sm:col-span-2 px-3 py-2 rounded-xl border text-sm" />
        <div class="sm:col-span-3"><button class="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold">Simpan Pasien</button></div>
      </form>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th class="px-5 py-3">Pasien</th>
              <th class="px-5 py-3">NIK &amp; Telepon</th>
              <th class="px-5 py-3">Tgl Lahir / Gender</th>
              <th class="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="p in patients" :key="p.id">
              <td class="px-5 py-3.5">
                <p class="font-bold text-slate-900">{{ p.user?.name || '-' }}</p>
                <p class="text-xs text-slate-500">{{ p.user?.email || '-' }}</p>
                <div v-if="editingId === p.id" class="mt-2 flex flex-wrap gap-1.5">
                  <input v-model="editForm.name" class="px-2 py-1 border rounded text-xs" />
                  <input v-model="editForm.phone" class="px-2 py-1 border rounded text-xs" />
                  <input v-model="editForm.national_id" maxlength="16" class="px-2 py-1 border rounded text-xs" />
                  <button @click="saveEdit(p.id)" class="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-bold">Simpan</button>
                  <button @click="editingId = null" class="px-2 py-1 rounded bg-slate-100 text-xs">Batal</button>
                </div>
              </td>
              <td class="px-5 py-3.5 text-xs text-slate-600">{{ p.user?.national_id || '-' }}<br />{{ p.user?.phone || '-' }}</td>
              <td class="px-5 py-3.5 text-xs text-slate-600">{{ p.user?.birth_date || '-' }} ({{ p.user?.gender || '-' }})</td>
              <td class="px-5 py-3.5 text-right space-x-1">
                <button v-if="trashed" @click="restorePatient(p.id)" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">Restore</button>
                <template v-else>
                  <button @click="startEdit(p)" class="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">Edit</button>
                  <button @click="deletePatient(p.id)" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold">Hapus</button>
                </template>
              </td>
            </tr>
            <tr v-if="patients.length === 0"><td colspan="4" class="px-5 py-8 text-center text-slate-500">Tidak ada data pasien.</td></tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :meta="meta" @change="load" />
    </div>
  </div>
</template>
