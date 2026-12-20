# SIPINLAB – Sistem Informasi Peminjaman Alat Laboratorium

Aplikasi web (PWA) untuk mengelola inventaris alat dan peminjaman laboratorium.
Dibangun dengan Vue 3, Vite, Pinia, Vue Router, dan Axios.

## Demo

- Aplikasi: https://sipinlab-web-xi.vercel.app
- API: https://hana-sipinlab-api.onrender.com/api
- Akun uji: admin@sipinlab.test / password

Catatan: API berjalan di paket gratis Render, sehingga permintaan pertama setelah lama tidak dipakai bisa memakan waktu sekitar 1 menit.

## Menjalankan secara lokal

```bash
npm install
cp .env.example .env     # isi VITE_API_URL dengan alamat API Laravel
npm run dev              # pengembangan, http://localhost:5173
npm run build            # build produksi (PWA aktif)
npm run preview          # uji hasil build, http://localhost:4173
```
