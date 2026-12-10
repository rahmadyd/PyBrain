# Setup Cepat PyBrain

## 1. Install Dependencies
```bash
npm install
```

## 2. Setup API Key NVIDIA AI

### Dapatkan API Key:
1. Daftar/login di https://build.nvidia.com/
2. Buat API key di dashboard
3. Copy key yang dihasilkan

### Setup Lokal:
Buat file `.env.local` di root project:
```env
NVIDIA_API_KEY=your_key_here
```

### Setup Vercel (Production):
1. Settings → Environment Variables
2. Tambahkan: `NVIDIA_API_KEY` = (key Anda)

## 3. Jalankan
```bash
npm run dev
```

## 4. Test
Buka http://localhost:5173 dan coba generate soal.

## Troubleshooting

**Error: "NVIDIA_API_KEY belum diatur"**
- Pastikan `.env.local` ada di root
- Restart dev server setelah edit `.env.local`

**Error 401 Unauthorized**
- API key invalid/expired
- Dapatkan key baru dari NVIDIA

**Error Network**
- Cek koneksi internet
- NVIDIA API mungkin down