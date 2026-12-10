<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Activity,
  BarChart3,
  Building2,
  CalendarPlus,
  ClipboardList,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  Settings,
  Stethoscope,
  UserCircle,
  X,
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const route = useRoute()
const router = useRouter()
const sidebarOpen = ref(false)

const roleLabel = computed(() => {
  switch (auth.role) {
    case 'admin':
      return 'Administrator'
    case 'doctor':
      return 'Dokter'
    case 'pharmacist':
      return 'Apoteker'
    default:
      return 'Pasien'
  }
})

const navItems = computed(() => {
  switch (auth.role) {
    case 'admin':
      return [
        { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'Manajemen Users', to: '/admin/users', icon: UserCircle },
        { label: 'Data Pasien', to: '/admin/patients', icon: ClipboardList },
        { label: 'Loket Antrean', to: '/admin/queues', icon: ClipboardList },
        { label: 'Rekam Medis', to: '/admin/examinations', icon: FileText },
        { label: 'Verifikasi Bayar', to: '/admin/payments', icon: CreditCard },
        { label: 'Loket Apotek', to: '/pharmacy/queues', icon: Pill },
        { label: 'Poli, Dokter, Jadwal & Cuti', to: '/admin/master', icon: Building2 },
        { label: 'Obat & Mutasi Stok', to: '/pharmacy/medicines', icon: Pill },
        { label: 'Laporan & CSV', to: '/admin/reports', icon: BarChart3 },
        { label: 'Audit Trail', to: '/admin/activity-logs', icon: Activity },
        { label: 'Profil & Pengaturan', to: '/admin/settings', icon: Settings },
      ]
    case 'doctor':
      return [
        { label: 'Dashboard', to: '/doctor/dashboard', icon: LayoutDashboard },
        { label: 'Antrean Pasien', to: '/doctor/queues', icon: Stethoscope },
        { label: 'Riwayat Rekam Medis', to: '/doctor/examinations', icon: FileText },
      ]
    case 'pharmacist':
      return [
        { label: 'Antrean Resep Apotek', to: '/pharmacy/queues', icon: ClipboardList },
        { label: 'Stok Obat & Restock', to: '/pharmacy/medicines', icon: Pill },
      ]
    default:
      return [
        { label: 'Dashboard', to: '/patient/dashboard', icon: LayoutDashboard },
        { label: 'Daftar Antrean Baru', to: '/patient/book', icon: CalendarPlus },
        { label: 'Antrean Saya', to: '/patient/queues', icon: ClipboardList },
        { label: 'Riwayat Pemeriksaan', to: '/patient/examinations', icon: FileText },
        { label: 'Tagihan & QRIS', to: '/patient/payments', icon: CreditCard },
      ]
  }
})

async function handleLogout() {
  await auth.logout()
  toast.success('Anda telah keluar dari sistem.')
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen flex bg-slate-50">
    <!-- Mobile Backdrop -->
    <div
      v-if="sidebarOpen"
      @click="sidebarOpen = false"
      class="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
    />

    <!-- Sidebar -->
    <aside
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
      class="fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col transition-transform duration-200 lg:translate-x-0 shrink-0"
    >
      <div class="h-16 px-5 flex items-center justify-between border-b border-slate-800">
        <RouterLink :to="auth.defaultHomeRoute()" class="flex items-center gap-2.5">
          <span class="w-9 h-9 rounded-xl bg-emerald-500 text-white font-extrabold flex items-center justify-center shadow-lg shadow-emerald-500/20">NS</span>
          <div>
            <p class="font-bold text-sm leading-tight text-white">NalaSeva Vue</p>
            <p class="text-[11px] text-emerald-400 font-medium">Portal {{ roleLabel }}</p>
          </div>
        </RouterLink>
        <button @click="sidebarOpen = false" class="lg:hidden text-slate-400 hover:text-white">
          <X class="w-5 h-5" />
        </button>
      </div>

      <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto text-sm">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          @click="sidebarOpen = false"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition"
          :class="route.path.startsWith(item.to) ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white'"
        >
          <component :is="item.icon" class="w-4 h-4 shrink-0" />
          <span>{{ item.label }}</span>
        </RouterLink>

        <div class="pt-4 mt-4 border-t border-slate-800">
          <RouterLink
            to="/profile"
            @click="sidebarOpen = false"
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition"
            :class="route.path === '/profile' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'"
          >
            <UserCircle class="w-4 h-4 shrink-0" />
            <span>Profil Saya</span>
          </RouterLink>
        </div>
      </nav>

      <div class="p-4 border-t border-slate-800">
        <button
          @click="handleLogout"
          class="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
        >
          <LogOut class="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>

    <!-- Main Area -->
    <div class="flex-1 flex flex-col min-w-0">
      <header class="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
        <div class="flex items-center gap-3">
          <button @click="sidebarOpen = true" class="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
            <Menu class="w-5 h-5" />
          </button>
          <h1 class="text-base lg:text-lg font-bold text-slate-900 capitalize">
            {{ String(route.name || 'Dashboard').replace(/\./g, ' — ') }}
          </h1>
        </div>

        <div class="flex items-center gap-3">
          <div class="text-right hidden sm:block">
            <p class="text-sm font-semibold text-slate-800 leading-tight">{{ auth.user?.name }}</p>
            <p class="text-xs text-slate-500">{{ auth.user?.email }}</p>
          </div>
          <span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {{ roleLabel }}
          </span>
        </div>
      </header>

      <main class="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
        <RouterView />
      </main>
    </div>
  </div>
</template>
