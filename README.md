# PyBrain - Python Learning Game

Aplikasi web untuk belajar Python dengan berbagai mode permainan yang menghasilkan soal menggunakan NVIDIA AI API.

## Fitur

- Multiple game modes: Brain Quiz, Predict Output, Bug Hunter, Code Completion, Logic Lab, Boss Battle
- Generate soal Python secara otomatis menggunakan NVIDIA AI
- Editor kode Python dengan Monaco Editor
- Sistem penilaian otomatis

## Setup Lokal

### 1. Clone Repository

```bash
git clone <repository-url>
cd PyBrain
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Buat file `.env.local` di root project:

```bash
cp .env.example .env.local
```

Atau buat manual file `.env.local` dengan konten:

```env
# NVIDIA AI API Key
# Dapatkan API key gratis dari: https://build.nvidia.com/
NVIDIA_API_KEY=your_nvidia_api_key_here

# Optional: NVIDIA API Base URL
# NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
```

### 4. Dapatkan NVIDIA API Key

1. Kunjungi https://build.nvidia.com/
2. Buat akun atau login
3. Navigasi ke API Keys section
4. Buat API key baru
5. Copy key dan paste ke file `.env.local`

### 5. Jalankan Development Server

#### Option A: Frontend only (tanpa API)
```bash
npm run dev
```
Aplikasi akan berjalan di http://localhost:5173

#### Option B: Full stack dengan Vercel CLI
```bash
# Install Vercel CLI jika belum
npm i -g vercel

# Login ke Vercel
vercel login

# Pull environment variables dari Vercel (jika sudah deploy)
vercel env pull .env.local

# Jalankan dev server dengan API
vercel dev
```
Server akan berjalan di http://localhost:3000 dengan API endpoints yang berfungsi.

## Deployment ke Vercel

### 1. Setup Environment Variables di Vercel

Environment variables **harus** diatur di Vercel untuk deployment production:

1. Push code ke repository GitHub/GitLab
2. Import project ke Vercel
3. Di dashboard Vercel, pergi ke **Settings → Environment Variables**
4. Tambahkan variable berikut:
   - `NVIDIA_API_KEY` - API key dari NVIDIA AI (wajib)
   - (Opsional) `NVIDIA_BASE_URL` - URL endpoint NVIDIA API

#### Cara menambahkan environment variable di Vercel:
1. **Project Settings** → **Environment Variables**
2. Klik **Add New**
3. Masukkan:
   - **Name**: `NVIDIA_API_KEY`
   - **Value**: (API key Anda dari https://build.nvidia.com/)
   - **Environment**: Production (atau semua environment jika perlu)
4. Klik **Save**

### 2. Verifikasi Environment Variables

Setelah deploy, verifikasi environment variables berjalan:
1. Buka **Deployments** → pilih deployment terbaru
2. Klik **View Build Logs**
3. Cek tidak ada error tentang `NVIDIA_API_KEY`

### 3. Test Deployment

Setelah deploy selesai:
1. Buka aplikasi di URL Vercel
2. Coba generate soal baru
3. Jika berhasil, environment variables sudah berfungsi

## Struktur Project

```
├── api/                    # Backend API (Vercel Edge Functions)
│   ├── _lib/              # Library utilities
│   │   ├── env.ts        # Environment variable reader
│   │   ├── nvidia.ts     # NVIDIA AI API client
│   │   └── ...
│   ├── generate.ts       # Generate soal endpoint
│   ├── models.ts         # List models endpoint
│   └── packages.ts       # Package management
├── src/                   # Frontend React app
├── public/               # Static assets
└── scripts/              # Utility scripts
```

## Troubleshooting

### API Key Error

Jika mendapat error "NVIDIA_API_KEY belum diatur di environment server":

1. **Development**: Pastikan file `.env.local` ada di root project dan berisi `NVIDIA_API_KEY`
2. **Production**: Pastikan environment variable `NVIDIA_API_KEY` sudah diatur di Vercel
3. **Validasi**: Pastikan API key valid dengan mengunjungi https://build.nvidia.com/api-keys

### NVIDIA API Issues

- API key gratis memiliki limit penggunaan
- Pastikan koneksi internet stabil
- Jika error 401, API key mungkin expired atau invalid

## Scripts Available

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run typecheck` - TypeScript type checking
- `npm run validate` - Validate game packages
- `npm run verify:judge` - Verify judge system
- `npm run test:ui` - Test UI interactions
- `npm run smoke` - Run smoke tests

## Teknologi

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Editor**: Monaco Editor
- **API**: Vercel Edge Functions
- **AI**: NVIDIA AI API
- **Animasi**: Framer Motion