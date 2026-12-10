import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import api from '@/lib/api'
import type { User, UserRole } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('nalaseva_token'))
  const user = ref<User | null>(
    localStorage.getItem('nalaseva_user')
      ? (JSON.parse(localStorage.getItem('nalaseva_user') as string) as User)
      : null
  )

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const role = computed<UserRole | null>(() => user.value?.role ?? null)

  function setSession(newToken: string, newUser: User) {
    token.value = newToken
    user.value = newUser
    localStorage.setItem('nalaseva_token', newToken)
    localStorage.setItem('nalaseva_user', JSON.stringify(newUser))
  }

  function clearSession() {
    token.value = null
    user.value = null
    localStorage.removeItem('nalaseva_token')
    localStorage.removeItem('nalaseva_user')
  }

  async function login(email: string, password: string) {
    const { data } = await api.post('/auth/login', { email, password })
    setSession(data.data.access_token, data.data.user)
    return data.data.user as User
  }

  async function register(payload: Record<string, string>) {
    const { data } = await api.post('/auth/register', payload)
    setSession(data.data.access_token, data.data.user)
    return data.data.user as User
  }

  async function fetchProfile() {
    const { data } = await api.get('/auth/profile')
    user.value = data.data
    localStorage.setItem('nalaseva_user', JSON.stringify(data.data))
    return data.data as User
  }

  async function logout() {
    try {
      await api.post('/auth/logout')
    } catch {
      // Ignore network errors on logout
    }
    clearSession()
  }

  function defaultHomeRoute(): string {
    switch (role.value) {
      case 'admin':
        return '/admin/dashboard'
      case 'doctor':
        return '/doctor/dashboard'
      case 'pharmacist':
        return '/pharmacy/queues'
      case 'patient':
        return '/patient/dashboard'
      default:
        return '/login'
    }
  }

  return {
    token,
    user,
    isAuthenticated,
    role,
    setSession,
    clearSession,
    login,
    register,
    fetchProfile,
    logout,
    defaultHomeRoute,
  }
})
