<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api, { getApiError } from '@/lib/api'
import { useToastStore } from '@/stores/toast'
import type { Medicine, QueueItem } from '@/types'

const route = useRoute()
const router = useRouter()
const toast = useToastStore()

const queue = ref<QueueItem | null>(null)
const medicines = ref<Medicine[]>([])
const saving = ref(false)

const form = reactive({
  complaint: '',
  diagnosis: '',
  treatment: '',
  prescription_items: [{ medicine_id: '', quantity: 1, instruction: '3x1 sesudah makan' }],
})

function addItem() {
  form.prescription_items.push({ medicine_id: '', quantity: 1, instruction: '' })
}

function removeItem(index: number) {
  form.prescription_items.splice(index, 1)
}

onMounted(async () => {
  try {
    const [qRes, mRes] = await Promise.all([api.get(`/queues/${route.params.queueId}`), api.get('/medicines')])
    queue.value = qRes.data.data
    medicines.value = mRes.data.data ?? []
  } catch (err) {
    toast.error(getApiError(err))
    router.push('/doctor/queues')
  }
})

async function submit() {
  saving.value = true
  try {
    const items = form.prescription_items
      .filter((i) => i.medicine_id)
      .map((i) => ({
        medicine_id: Number(i.medicine_id),
        quantity: Number(i.quantity),
        instruction: i.instruction,
      }))

    const { data } = await api.post('/examinations', {
      queue_id: Number(route.params.queueId),
      complaint: form.complaint,
      diagnosis: form.diagnosis,
      treatment: form.treatment,
      prescription_items: items,
    })
    toast.success(data.message || 'Pemeriksaan disimpan!')
    router.push('/doctor/examinations')
  } catch (err) {
    toast.error(getApiError(err))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
    <div v-if="queue" class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm">
      <p class="font-bold text-slate-900">Antrean {{ queue.queue_number }} — {{ queue.patient?.user?.name || queue.patient?.name }}</p>
      <p class="text-xs text-slate-500">Poliklinik: {{ queue.polyclinic?.name }} | Tanggal: {{ queue.date }}</p>
    </div>

    <form @submit.prevent="submit" class="space-y-4">
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">Keluhan Pasien</label>
        <textarea v-model="form.complaint" rows="2" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">Diagnosis</label>
        <textarea v-model="form.diagnosis" rows="2" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 mb-1">Tindakan / Anjuran</label>
        <textarea v-model="form.treatment" rows="2" required class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
      </div>

      <div class="pt-3 border-t border-slate-100 space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="font-bold text-slate-900 text-sm">Resep Obat (Opsional)</h3>
          <button type="button" @click="addItem" class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold">+ Tambah Obat</button>
        </div>

        <div v-for="(item, idx) in form.prescription_items" :key="idx" class="grid sm:grid-cols-12 gap-2 items-center bg-slate-50 p-3 rounded-xl">
          <div class="sm:col-span-5">
            <select v-model="item.medicine_id" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs">
              <option value="">-- Pilih Obat --</option>
              <option v-for="m in medicines" :key="m.id" :value="m.id">{{ m.name }} (Stok: {{ m.stock }} {{ m.unit }})</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <input v-model.number="item.quantity" type="number" min="1" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" placeholder="Qty" />
          </div>
          <div class="sm:col-span-4">
            <input v-model="item.instruction" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" placeholder="Aturan pakai" />
          </div>
          <div class="sm:col-span-1 text-right">
            <button type="button" @click="removeItem(idx)" class="text-rose-600 font-bold text-sm px-2">&times;</button>
          </div>
        </div>
      </div>

      <button :disabled="saving" class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
        {{ saving ? 'Menyimpan...' : 'Simpan Pemeriksaan & Terbitkan Tagihan' }}
      </button>
    </form>
  </div>
</template>
