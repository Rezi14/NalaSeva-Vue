import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/types'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'landing', component: () => import('@/views/LandingView.vue') },
  { path: '/login', name: 'login', component: () => import('@/views/auth/LoginView.vue'), meta: { guestOnly: true } },
  { path: '/register', name: 'register', component: () => import('@/views/auth/RegisterView.vue'), meta: { guestOnly: true } },
  { path: '/forgot-password', name: 'forgot-password', component: () => import('@/views/auth/ForgotPasswordView.vue'), meta: { guestOnly: true } },

  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: 'profile', name: 'profile', component: () => import('@/views/ProfileView.vue') },

      // Patient
      { path: 'patient/dashboard', name: 'patient.dashboard', component: () => import('@/views/patient/PatientDashboardView.vue'), meta: { roles: ['patient'] } },
      { path: 'patient/book', name: 'patient.book', component: () => import('@/views/patient/PatientBookQueueView.vue'), meta: { roles: ['patient'] } },
      { path: 'patient/queues', name: 'patient.queues', component: () => import('@/views/patient/PatientQueuesView.vue'), meta: { roles: ['patient'] } },
      { path: 'patient/examinations', name: 'patient.examinations', component: () => import('@/views/patient/PatientExaminationsView.vue'), meta: { roles: ['patient'] } },
      { path: 'patient/payments', name: 'patient.payments', component: () => import('@/views/patient/PatientPaymentsView.vue'), meta: { roles: ['patient'] } },

      // Admin
      { path: 'admin/dashboard', name: 'admin.dashboard', component: () => import('@/views/admin/AdminDashboardView.vue'), meta: { roles: ['admin'] } },
      { path: 'admin/users', name: 'admin.users', component: () => import('@/views/admin/AdminUsersView.vue'), meta: { roles: ['admin'] } },
      { path: 'admin/patients', name: 'admin.patients', component: () => import('@/views/admin/AdminPatientsView.vue'), meta: { roles: ['admin'] } },
      { path: 'admin/examinations', name: 'admin.examinations', component: () => import('@/views/admin/AdminExaminationsView.vue'), meta: { roles: ['admin'] } },
      { path: 'admin/queues', name: 'admin.queues', component: () => import('@/views/admin/AdminQueuesView.vue'), meta: { roles: ['admin'] } },
      { path: 'admin/payments', name: 'admin.payments', component: () => import('@/views/admin/AdminPaymentsView.vue'), meta: { roles: ['admin'] } },
      { path: 'admin/master', name: 'admin.master', component: () => import('@/views/admin/AdminMasterView.vue'), meta: { roles: ['admin'] } },
      { path: 'admin/settings', name: 'admin.settings', component: () => import('@/views/admin/AdminSettingsView.vue'), meta: { roles: ['admin'] } },
      { path: 'admin/reports', name: 'admin.reports', component: () => import('@/views/admin/AdminReportsView.vue'), meta: { roles: ['admin'] } },
      { path: 'admin/activity-logs', name: 'admin.activity-logs', component: () => import('@/views/admin/AdminActivityLogsView.vue'), meta: { roles: ['admin'] } },

      // Doctor
      { path: 'doctor/dashboard', name: 'doctor.dashboard', component: () => import('@/views/doctor/DoctorDashboardView.vue'), meta: { roles: ['doctor'] } },
      { path: 'doctor/queues', name: 'doctor.queues', component: () => import('@/views/doctor/DoctorQueuesView.vue'), meta: { roles: ['doctor'] } },
      { path: 'doctor/examine/:queueId', name: 'doctor.examine', component: () => import('@/views/doctor/DoctorExamineView.vue'), meta: { roles: ['doctor'] } },
      { path: 'doctor/examinations', name: 'doctor.examinations', component: () => import('@/views/doctor/DoctorExaminationsView.vue'), meta: { roles: ['doctor'] } },
      { path: 'doctor/examinations/:id/edit', name: 'doctor.examinations.edit', component: () => import('@/views/doctor/DoctorEditExaminationView.vue'), meta: { roles: ['doctor'] } },

      // Pharmacy (Admin & Pharmacist)
      { path: 'pharmacy/queues', name: 'pharmacy.queues', component: () => import('@/views/pharmacy/PharmacyQueuesView.vue'), meta: { roles: ['admin', 'pharmacist'] } },
      { path: 'pharmacy/medicines', name: 'pharmacy.medicines', component: () => import('@/views/pharmacy/PharmacyMedicinesView.vue'), meta: { roles: ['admin', 'pharmacist'] } },
      { path: 'pharmacy/medicines/:id/logs', name: 'pharmacy.stock-logs', component: () => import('@/views/pharmacy/PharmacyStockLogsView.vue'), meta: { roles: ['admin', 'pharmacist'] } },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return auth.defaultHomeRoute()
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login'
  }

  const allowedRoles = to.meta.roles as UserRole[] | undefined
  if (allowedRoles && auth.role && !allowedRoles.includes(auth.role)) {
    return auth.defaultHomeRoute()
  }

  return true
})

export default router
