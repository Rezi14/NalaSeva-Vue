export type UserRole = 'admin' | 'doctor' | 'pharmacist' | 'patient'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  phone?: string
  address?: string
  national_id?: string
  gender?: string
  birth_date?: string
  patient?: { id: number; user_id: number; medical_record_number?: string }
  doctor?: { id: number; user_id: number; polyclinic_id: number; specialization?: string; is_online?: boolean }
}

export interface ApiResponse<T = unknown> {
  status: 'success' | 'error'
  message: string
  data: T
  meta?: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
  errors?: Record<string, string[]>
}

export interface Polyclinic {
  id: number
  code: string
  name: string
  description?: string
}

export interface Doctor {
  id: number
  user_id?: number
  polyclinic_id?: number
  name?: string
  specialization?: string
  license_number?: string
  is_online?: boolean
  user?: User
  polyclinic?: Polyclinic
}

export interface DoctorSchedule {
  id: number
  doctor_id: number
  day_of_week: string
  start_time: string
  end_time: string
  doctor?: Doctor
}

export interface QueueItem {
  id: number
  queue_number: string
  date: string
  status: 'booked' | 'waiting' | 'examining' | 'completed' | 'cancelled'
  is_priority?: boolean
  estimated_service_time?: string
  patient?: { id: number; name?: string; user?: User }
  polyclinic?: Polyclinic
  doctor?: Doctor
  doctor_schedule?: DoctorSchedule
}

export interface Medicine {
  id: number
  name: string
  stock: number
  unit: string
  price: number
}

export interface PrescriptionItem {
  id?: number
  medicine_id: number
  quantity: number
  instruction: string
  price?: number
  medicine?: Medicine
}

export interface Examination {
  id: number
  queue_id: number
  doctor_id: number
  complaint: string
  diagnosis: string
  treatment: string
  created_at?: string
  queue?: QueueItem
  doctor?: Doctor
  prescription_items?: PrescriptionItem[]
}

export interface Payment {
  id: number
  queue_id: number
  examination_id?: number
  transaction_number: string
  registration_fee: number
  medicine_fee: number
  total_amount: number
  payment_method: string
  payment_proof?: string | null
  qris_payload?: string | null
  qris_expires_at?: string | null
  gateway_reference?: string | null
  status: 'pending' | 'waiting_verification' | 'paid' | 'failed'
  paid_at?: string | null
  dispensed_at?: string | null
  queue?: QueueItem
  examination?: Examination
}
