<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import PaginationBar, { type PaginationMeta } from '@/components/PaginationBar.vue'
import type { User } from '@/types'

const toast = useToastStore()
const users = ref<User[]>([])
const meta = ref<PaginationMeta | null>(null)
const trashed = ref(false)
const showCreate = ref(false)
const filter = reactive({ search: '', role: '', page: 1 })
const form = reactive({
  name: '', email: '', password: '', role: 'patient', phone: '', address: '',
  national_id: '', gender: 'Laki-laki', birth_date: '',
})

async function load(page = filter.page) {
  filter.page = page
  try {
    const params: Record<string, string | number> = { page, per_page: 15 }
    if (filter.search) params.search = filter.search
    if (filter.role) params.role = filter.role
    if (trashed.value) params.only_trashed = '1'
    const { data } = await api.get('/users', { params })
    users.value = data.data ?? []
    meta.value = data.meta ?? null
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function createUser() {
  try {
    const { data } = await api.post('/users', form)
    toast.success(data.message || 'User ditambahkan.')
    Object.assign(form, { name: '', email: '', password: '', role: 'patient', phone: '', address: '', national_id: '', gender: 'Laki-laki', birth_date: '' })
    showCreate.value = false
    await load(1)
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function deleteUser(id: number) {
  if (!confirm('Hapus user ini?')) return
  try {
    const { data } = await api.delete(`/users/${id}`)
    toast.success(data.message)
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function restoreUser(id: number) {
  try {
    const { data } = await api.post(`/users/${id}/restore`)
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
      <form @submit.prevent="load(1)" class="flex flex-wrap gap-2">
        <input v-model="filter.search" placeholder="Cari nama/email/NIK..." class="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <select v-model="filter.role" class="px-3 py-2 rounded-xl border border-slate-300 text-sm">
          <option value="">Semua Role</option>
          <option v-for="r in ['admin','doctor','pharmacist','patient']" :key="r" :value="r">{{ r.toUpperCase() }}</option>
        </select>
        <button class="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Filter</button>
      </form>
    </div>

    <div v-if="!trashed" class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
      <button @click="showCreate = !showCreate" class="text-sm font-bold text-emerald-700">+ Tambah User Baru (Dokter / Pasien)</button>
      <form v-if="showCreate" @submit.prevent="createUser" class="grid sm:grid-cols-3 gap-3 pt-2">
        <input v-model="form.name" placeholder="Nama Lengkap" required class="px-3 py-2 rounded-xl border text-sm" />
        <input v-model="form.email" type="email" placeholder="Email" required class="px-3 py-2 rounded-xl border text-sm" />
        <input v-model="form.password" type="password" placeholder="Password (min 6)" required class="px-3 py-2 rounded-xl border text-sm" />
        <select v-model="form.role" class="px-3 py-2 rounded-xl border text-sm">
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
        </select>
        <input v-model="form.national_id" maxlength="16" placeholder="NIK 16 Digit" required class="px-3 py-2 rounded-xl border text-sm" />
        <input v-model="form.phone" placeholder="Telepon" required class="px-3 py-2 rounded-xl border text-sm" />
        <select v-model="form.gender" class="px-3 py-2 rounded-xl border text-sm">
          <option value="Laki-laki">Laki-laki</option>
          <option value="Perempuan">Perempuan</option>
        </select>
        <input v-model="form.birth_date" type="date" required class="px-3 py-2 rounded-xl border text-sm" />
        <input v-model="form.address" placeholder="Alamat" required class="px-3 py-2 rounded-xl border text-sm" />
        <div class="sm:col-span-3"><button class="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold">Simpan User</button></div>
      </form>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th class="px-5 py-3">Nama &amp; Email</th>
              <th class="px-5 py-3">Role</th>
              <th class="px-5 py-3">NIK / Telepon</th>
              <th class="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="u in users" :key="u.id">
              <td class="px-5 py-3.5"><p class="font-bold text-slate-900">{{ u.name }}</p><p class="text-xs text-slate-500">{{ u.email }}</p></td>
              <td class="px-5 py-3.5"><span class="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-slate-100">{{ u.role }}</span></td>
              <td class="px-5 py-3.5 text-xs text-slate-600">{{ u.national_id || '-' }}<br />{{ u.phone || '-' }}</td>
              <td class="px-5 py-3.5 text-right">
                <button v-if="trashed" @click="restoreUser(u.id)" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">Restore</button>
                <button v-else @click="deleteUser(u.id)" class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold">Hapus</button>
              </td>
            </tr>
            <tr v-if="users.length === 0"><td colspan="4" class="px-5 py-8 text-center text-slate-500">Tidak ada data user.</td></tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :meta="meta" @change="load" />
    </div>
  </div>
</template>
