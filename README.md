# NalaSeva Vue (Vue 3 + TypeScript SPA)

**NalaSeva Vue** adalah aplikasi frontend Single Page Application (SPA) murni berbasis **Vue 3 + TypeScript + Vite + Tailwind CSS v4 + Pinia** yang terintegrasi 100% dengan backend **[NalaSeva API V2](https://github.com/Rezi14/NALASEVA-API-V2)**.

Dirancang untuk arsitektur *decoupled* modern—dapat dideploy sebagai static site di **Vercel / Netlify / Cloudflare Pages** dan berkomunikasi langsung dengan REST API menggunakan Axios Bearer Interceptor.

---

## Fitur Utama (100% Integrasi API V2)

- **Arsitektur SPA Modern:**
  - *Lazy-loaded routes* dengan *role-based navigation guards* (`vue-router`).
  - Axios Interceptor (`src/lib/api.ts`) untuk auto-attach Sanctum Bearer token & auto-logout saat `401`.
  - Pinia Stores (`auth` & `toast`) + komponen `PaginationBar.vue` berbasis `meta` pagination API.
- **Portal Pasien (`/patient/*`):** Dashboard, Booking Antrean H-7, Riwayat Antrean + Batalkan, Riwayat Pemeriksaan & Resep, serta Tagihan (**Generate QRIS** & **Upload Bukti Transfer**).
- **Portal Admin (`/admin/*`):** Dashboard + *Low-Stock Alert*, Manajemen Users, Data Pasien, Master Data 5 Tab (Poliklinik, Dokter, Jadwal, Libur, Cuti), Loket Antrean (*Check-In*, *Panggil*, *Skip*, *Recall*, *Batal*), Rekam Medis, Verifikasi Bayar (Preview bukti via Blob terautentikasi, Lunas, Tolak, Tunai), Laporan + **Ekspor CSV via Blob**, Audit Trail, serta Tab **Tempat Sampah (*Restore*)** di seluruh modul *soft-delete*.
- **Portal Dokter (`/doctor/*`):** Dashboard + toggle Status Online/Istirahat, Antrean Pasien, Form **Catat & Edit Pemeriksaan + Resep Dinamis**, dan Riwayat Rekam Medis.
- **Portal Apoteker (`/pharmacy/*`):** Antrean Resep Apotek (*Panggil* & *Dispense*), Manajemen Obat (Search, CRUD, *Restock*, *Restore*, *Low-Stock Banner*), dan Riwayat Mutasi Stok.
- **Profil & FCM:** Update profil akun dan pendaftaran FCM Device Token.

---

## Tech Stack

- **Core:** Vue 3.5, TypeScript 5.8, Vite 6
- **State & Routing:** Pinia 3, Vue Router 4
- **Styling & Icons:** Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-vue-next`
- **HTTP Client:** Axios

---

## Instalasi & Menjalankan Lokal

> **Prasyarat:** Node.js 18+ dan backend **NalaSeva API V2** aktif di `http://nalaseva-api-v2.test/api`.

1. **Clone repositori:**
   ```bash
   git clone https://github.com/Rezi14/NALASEVA-VUE.git
   cd NALASEVA-VUE
   ```

2. **Install dependency:**
   ```bash
   npm install
   ```

3. **Salin file environment:**
   ```bash
   cp .env.example .env
   ```
   Pastikan isi `.env`:
   ```env
   VITE_API_BASE_URL=http://nalaseva-api-v2.test/api
   ```

4. **Jalankan development server:**
   ```bash
   npm run dev
   ```
   Buka **`http://localhost:5173`** di browser.

---

## Build Produksi & Type Check

```bash
npm run build
```
Perintah ini menjalankan pengecekan tipe TypeScript (`vue-tsc -b`) sekaligus mem-build bundle produksi ke folder `dist/` yang siap dideploy ke Vercel / Netlify / Cloudflare Pages.

---

## Akun Demo Seeder (Password: `password123`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@admin.com` | `password123` |
| **Doctor** | `dr.andi@dokter.com` | `password123` |
| **Pharmacist** | `apoteker@apoteker.com` | `password123` |
| **Patient** | Daftar baru lewat `/register` | *(pilihan Anda)* |

---

## Lisensi

Project ini menggunakan lisensi [MIT](https://opensource.org/licenses/MIT).
