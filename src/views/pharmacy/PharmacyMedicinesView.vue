<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import PaginationBar, { type PaginationMeta } from '@/components/PaginationBar.vue'
import type { Medicine } from '@/types'

const toast = useToastStore()
const medicines = ref<Medicine[]>([])
const meta = ref<PaginationMeta | null>(null)
const lowStock = ref<{ count: number; threshold: number; items: Medicine[] }>({ count: 0, threshold: 10, items: [] })
const trashed = ref(false)
const search = ref('')
const restockQty = reactive<Record<number, number>>({})
const newMed = reactive({ name: '', stock: 0, unit: 'Strip', price: 0 })
const editingId = ref<number | null>(null)
const editForm = reactive({ name: '', stock: 0, unit: '', price: 0 })

async function load(page = 1) {
  try {
    const params: Record<string, string | number> = { page, per_page: 15 }
    if (search.value) params.search = search.value
    if (trashed.value) params.only_trashed = '1'
    const [m, ls] = await Promise.all([api.get('/medicines', { params }), api.get('/medicines/low-stock')])
    medicines.value = m.data.data ?? []
    meta.value = m.data.meta ?? null
    lowStock.value = ls.data.data ?? { count: 0, threshold: 10, items: [] }
    for (const item of medicines.value) {
      if (!restockQty[item.id]) restockQty[item.id] = 10
    }
  } catch (err) {
    toast.error(getApiError(err))
  }
}

function startEdit(med: Medicine) {
  editingId.value = med.id
  Object.assign(editForm, { name: med.name, stock: med.stock, unit: med.unit, price: med.price })
}

async function saveEdit(id: number) {
  try {
    const { data } = await api.put(`/medicines/${id}`, editForm)
    toast.success(data.message)
    editingId.value = null
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function addMedicine() {
  try {
    const { data } = await api.post('/medicines', newMed)
    toast.success(data.message || 'Obat ditambahkan.')
    Object.assign(newMed, { name: '', stock: 0, unit: 'Strip', price: 0 })
    await load(1)
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function restock(id: number) {
  try {
    const { data } = await api.post(`/medicines/${id}/restock`, { quantity: restockQty[id] || 10, notes: 'Restock via Vue' })
    toast.success(data.message)
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function deleteMed(id: number) {
  if (!confirm('Hapus obat ini?')) return
  try {
    const { data } = await api.delete(`/medicines/${id}`)
    toast.success(data.message)
    await load()
  } catch (err) {
    toast.error(getApiError(err))
  }
}

async function restoreMed(id: number) {
  try {
    const { data } = await api.post(`/medicines/${id}/restore`)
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
    <div v-if="lowStock.count > 0 && !trashed" class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
      <strong>Stok Menipis ({{ lowStock.count }} obat):</strong>
      <span v-for="item in lowStock.items" :key="item.id" class="inline-block ml-1 px-2 py-0.5 rounded bg-amber-200/70 text-xs font-semibold">{{ item.name }} ({{ item.stock }})</span>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex gap-2">
        <button @click="trashed = false; load(1)" :class="!trashed ? 'bg-emerald-600 text-white' : 'bg-white border'" class="px-4 py-2 rounded-xl text-xs font-bold">Aktif</button>
        <button @click="trashed = true; load(1)" :class="trashed ? 'bg-rose-600 text-white' : 'bg-white border'" class="px-4 py-2 rounded-xl text-xs font-bold">Tempat Sampah</button>
      </div>
      <form @submit.prevent="load(1)" class="flex gap-2">
        <input v-model="search" placeholder="Cari nama obat..." class="px-3 py-2 rounded-xl border text-sm" />
        <button class="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Cari</button>
      </form>
    </div>

    <div v-if="!trashed" class="bg-white rounded-2xl border p-5 shadow-sm space-y-3">
      <h2 class="font-bold text-slate-900 text-sm">Tambah Obat Baru</h2>
      <form @submit.prevent="addMedicine" class="grid sm:grid-cols-5 gap-2">
        <input v-model="newMed.name" placeholder="Nama Obat" required class="sm:col-span-2 px-3 py-2 rounded-xl border text-sm" />
        <input v-model.number="newMed.stock" type="number" min="0" required class="px-3 py-2 rounded-xl border text-sm" />
        <input v-model="newMed.unit" placeholder="Satuan" required class="px-3 py-2 rounded-xl border text-sm" />
        <div class="flex gap-2">
          <input v-model.number="newMed.price" type="number" min="0" required class="w-full px-3 py-2 rounded-xl border text-sm" />
          <button class="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0">+ Tambah</button>
        </div>
      </form>
    </div>

    <div class="bg-white rounded-2xl border shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr><th class="px-5 py-3">Nama Obat</th><th class="px-5 py-3">Stok</th><th class="px-5 py-3">Harga</th><th class="px-5 py-3 text-right">Aksi</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="med in medicines" :key="med.id">
              <td class="px-5 py-3.5">
                <span class="font-bold text-slate-900">{{ med.name }}</span>
                <div v-if="editingId === med.id" class="mt-2 flex flex-wrap gap-1.5">
                  <input v-model="editForm.name" class="px-2 py-1 border rounded text-xs" />
                  <input v-model.number="editForm.stock" type="number" min="0" class="w-16 px-2 py-1 border rounded text-xs" />
                  <input v-model="editForm.unit" class="w-20 px-2 py-1 border rounded text-xs" />
                  <input v-model.number="editForm.price" type="number" min="0" class="w-24 px-2 py-1 border rounded text-xs" />
                  <button @click="saveEdit(med.id)" class="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-bold">Simpan</button>
                  <button @click="editingId = null" class="px-2 py-1 rounded bg-slate-100 text-xs">Batal</button>
                </div>
              </td>
              <td class="px-5 py-3.5"><span class="px-2.5 py-1 rounded-full text-xs font-bold" :class="med.stock <= lowStock.threshold ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700'">{{ med.stock }} {{ med.unit }}</span></td>
              <td class="px-5 py-3.5">Rp{{ Number(med.price).toLocaleString('id-ID') }}</td>
              <td class="px-5 py-3.5">
                <div class="flex justify-end items-center flex-wrap gap-1.5">
                  <button v-if="trashed" @click="restoreMed(med.id)" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">Restore</button>
                  <template v-else>
                    <input v-model.number="restockQty[med.id]" type="number" min="1" class="w-14 px-2 py-1 rounded-lg border text-xs" />
                    <button @click="restock(med.id)" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">+ Restock</button>
                    <button @click="startEdit(med)" class="px-2.5 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold">Edit</button>
                    <RouterLink :to="`/pharmacy/medicines/${med.id}/logs`" class="px-2.5 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold">Mutasi</RouterLink>
                    <button @click="deleteMed(med.id)" class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold">Hapus</button>
                  </template>
                </div>
              </td>
            </tr>
            <tr v-if="medicines.length === 0"><td colspan="4" class="px-5 py-8 text-center text-slate-500">Tidak ada data obat.</td></tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :meta="meta" @change="load" />
    </div>
  </div>
</template>
