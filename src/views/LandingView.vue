<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api from '@/lib/api'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const puskesmas = ref<Record<string, string>>({})

onMounted(async () => {
  try {
    const { data } = await api.get('/puskesmas-profile')
    puskesmas.value = data.data ?? {}
  } catch {
    // Fallback default values if API not running yet
  }
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-slate-50">
    <header class="bg-white/90 backdrop-blur border-b border-slate-200 sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <RouterLink to="/" class="flex items-center gap-2.5">
          <span class="w-9 h-9 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center shadow-md shadow-emerald-600/20">NS</span>
          <div>
            <p class="font-bold text-slate-900 leading-tight">{{ puskesmas.name || 'Puskesmas NalaSeva' }}</p>
            <p class="text-[11px] text-emerald-600 font-semibold">Vue 3 SPA • NalaSeva API V2</p>
          </div>
        </RouterLink>

        <div class="flex items-center gap-3">
          <RouterLink
            v-if="auth.isAuthenticated"
            :to="auth.defaultHomeRoute()"
            class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
          >
            Buka Dashboard
          </RouterLink>
          <template v-else>
            <RouterLink to="/login" class="px-4 py-2 rounded-xl text-slate-700 hover:bg-slate-100 text-sm font-semibold">Masuk</RouterLink>
            <RouterLink to="/register" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm">
              Daftar Pasien
            </RouterLink>
          </template>
        </div>
      </div>
    </header>

    <main class="flex-1">
      <section class="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white py-20 lg:py-28">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div class="space-y-6">
            <span class="inline-flex items-center px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
              Vue 3 + TypeScript SPA • Terhubung NalaSeva API V2
            </span>
            <h1 class="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Antrean Puskesmas Lebih Cepat, Modern, &amp; Real-Time.
            </h1>
            <p class="text-slate-300 text-lg leading-relaxed">
              Daftar antrean poliklinik H-7 hingga hari kunjungan, pantau estimasi giliran, bayar via QRIS, hingga ambil obat di apotek tanpa reload halaman.
            </p>
            <div class="flex flex-wrap gap-3">
              <RouterLink to="/register" class="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition">
                Daftar Antrean Sekarang
              </RouterLink>
              <RouterLink to="/login" class="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition">
                Masuk Portal
              </RouterLink>
            </div>
          </div>

          <div class="bg-white/10 backdrop-blur-lg border border-white/15 rounded-3xl p-6 lg:p-8 space-y-4">
            <h2 class="text-lg font-bold">Informasi Puskesmas</h2>
            <div class="space-y-3 text-sm text-slate-200">
              <div class="flex justify-between gap-4 py-2 border-b border-white/10">
                <span class="text-slate-400">Nama Fasilitas</span>
                <span class="font-semibold text-right">{{ puskesmas.name || 'Puskesmas NalaSeva' }}</span>
              </div>
              <div class="flex justify-between gap-4 py-2 border-b border-white/10">
                <span class="text-slate-400">Alamat</span>
                <span class="font-semibold text-right">{{ puskesmas.address || 'Jl. Kesehatan No. 1, Kota Jambi' }}</span>
              </div>
              <div class="flex justify-between gap-4 py-2 border-b border-white/10">
                <span class="text-slate-400">Telepon</span>
                <span class="font-semibold text-right">{{ puskesmas.phone || '(0741) 123456' }}</span>
              </div>
              <div class="flex justify-between gap-4 py-2">
                <span class="text-slate-400">Email</span>
                <span class="font-semibold text-right">{{ puskesmas.email || 'info@nalaseva.id' }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2">
          <span class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold">Pasien</span>
          <h3 class="font-bold text-slate-900 text-lg">Booking Online H-7</h3>
          <p class="text-sm text-slate-600">Pilih poliklinik, dokter, dan jadwal praktik. Lansia ≥ 60 tahun otomatis prioritas.</p>
        </div>
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2">
          <span class="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold">Admin</span>
          <h3 class="font-bold text-slate-900 text-lg">Loket &amp; Analitik</h3>
          <p class="text-sm text-slate-600">Check-in, skip, recall, verifikasi bayar, rekap laporan, ekspor CSV, dan audit trail.</p>
        </div>
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2">
          <span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">Dokter</span>
          <h3 class="font-bold text-slate-900 text-lg">Rekam Medis &amp; Resep</h3>
          <p class="text-sm text-slate-600">Catat diagnosis dan resep obat dengan pengecekan stok otomatis serta status online.</p>
        </div>
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2">
          <span class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-bold">Apotek</span>
          <h3 class="font-bold text-slate-900 text-lg">Dispense &amp; Stok</h3>
          <p class="text-sm text-slate-600">Antrean resep terintegrasi pembayaran, log mutasi stok, dan peringatan stok menipis.</p>
        </div>
      </section>
    </main>

    <footer class="bg-white border-t border-slate-200 py-6 text-center text-sm text-slate-500">
      &copy; {{ new Date().getFullYear() }} {{ puskesmas.name || 'Puskesmas NalaSeva' }} — NalaSeva Vue 3 SPA.
    </footer>
  </div>
</template>
