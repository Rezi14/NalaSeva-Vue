<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import type { Medicine } from '@/types'

const route = useRoute()
const router = useRouter()
const toast = useToastStore()
const medicines = ref<Medicine[]>([])
const saving = ref(false)

const form = reactive({
  complaint: '',
  diagnosis: '',
  treatment: '',
  prescription_items: [] as Array<{ medicine_id: string | number; quantity: number; instruction: string }>,
})

onMounted(async () => {
  try {
    const [exRes, medRes] = await Promise.all([api.get(`/examinations/${route.params.id}`), api.get('/medicines')])
    const ex = exRes.data.data
    medicines.value = medRes.data.data ?? []
    form.complaint = ex.complaint || ''
    form.diagnosis = ex.diagnosis || ''
    form.treatment = ex.treatment || ''
    form.prescription_items = (ex.prescription_items || []).map((i: any) => ({
      medicine_id: i.medicine_id ?? i.medicine?.id ?? '',
      quantity: i.quantity ?? 1,
      instruction: i.instruction ?? '',
    }))
    if (!form.prescription_items.length) {
      form.prescription_items.push({ medicine_id: '', quantity: 1, instruction: '' })
    }
  } catch (err) {
    toast.error(getApiError(err))
    router.push('/doctor/examinations')
  }
})

async function submit() {
  saving.value = true
  try {
    const items = form.prescription_items
      .filter((i) => i.medicine_id)
      .map((i) => ({ medicine_id: Number(i.medicine_id), quantity: Number(i.quantity), instruction: i.instruction }))

    const { data } = await api.put(`/examinations/${route.params.id}`, {
      complaint: form.complaint,
      diagnosis: form.diagnosis,
      treatment: form.treatment,
      prescription_items: items,
    })
    toast.success(data.message || 'Pemeriksaan diperbarui.')
    router.push('/doctor/examinations')
  } catch (err) {
    toast.error(getApiError(err))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
    <h2 class="font-bold text-slate-900">Edit Pemeriksaan &amp; Resep Obat</h2>
    <form @submit.prevent="submit" class="space-y-4">
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">Keluhan</label>
        <textarea v-model="form.complaint" rows="2" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">Diagnosis</label>
        <textarea v-model="form.diagnosis" rows="2" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">Tindakan</label>
        <textarea v-model="form.treatment" rows="2" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>

      <div class="pt-3 border-t border-slate-100 space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="font-bold text-slate-900 text-sm">Resep Obat (dapat diubah selama pembayaran pending)</h3>
          <button type="button" @click="form.prescription_items.push({ medicine_id: '', quantity: 1, instruction: '' })" class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold">+ Tambah Obat</button>
        </div>
        <div v-for="(item, idx) in form.prescription_items" :key="idx" class="grid sm:grid-cols-12 gap-2 items-center bg-slate-50 p-3 rounded-xl">
          <div class="sm:col-span-5">
            <select v-model="item.medicine_id" class="w-full px-3 py-2 rounded-lg border text-xs">
              <option value="">-- Pilih Obat --</option>
              <option v-for="m in medicines" :key="m.id" :value="m.id">{{ m.name }} (Stok: {{ m.stock }} {{ m.unit }})</option>
            </select>
          </div>
          <div class="sm:col-span-2"><input v-model.number="item.quantity" type="number" min="1" class="w-full px-3 py-2 rounded-lg border text-xs" /></div>
          <div class="sm:col-span-4"><input v-model="item.instruction" class="w-full px-3 py-2 rounded-lg border text-xs" placeholder="Aturan pakai" /></div>
          <div class="sm:col-span-1 text-right"><button type="button" @click="form.prescription_items.splice(idx, 1)" class="text-rose-600 font-bold text-sm px-2">&times;</button></div>
        </div>
      </div>

      <div class="flex gap-2">
        <button :disabled="saving" class="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm">{{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}</button>
        <RouterLink to="/doctor/examinations" class="px-6 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm">Batal</RouterLink>
      </div>
    </form>
  </div>
</template>
