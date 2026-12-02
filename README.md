# CineMood — Rekomendasi Film & Asisten Diskusi Alur

Aplikasi web frontend React.js (Vite + Tailwind CSS + Lucide React) bertema **Dark Cinema (Hitam Pekat + Biru Elektrik)** yang terhubung ke backend API produksi:
`https://raamwhy-api-rekomendasi-film.hf.space`

## Struktur 3 Halaman Utama

- **Home:** Hero Banner penuh yang berotasi otomatis setiap 3 hari (`/api/featured`) + 3 baris film scroll horizontal (*Film Terbaik*, *Film Paling Populer*, *Film Terbaru*).
- **Mood Recommendation:** Pencarian rekomendasi film 5 parameter (6 Mood, 2 Tujuan Nonton, 4 Durasi, Genre Adaptif Bahasa Indonesia, 5 Era Rilis) lengkap dengan peringkat Top-5 & skor kecocokan.
- **Explore:** Grid katalog vertikal dengan tombol *Filter & Urutkan* (Urutan, 18 Genre Bahasa Indonesia, 28 opsi Tahun Rilis 2000–2026, 4 Durasi) dan tombol *Muat Lebih Banyak*.
- **Detail Film & AI Movie Buddy:** Modal detail film bebas spoiler + 5 Film Serupa dan widget floating **AI Movie Buddy** untuk diskusi alur cerita.

## Menjalankan Lokal

```bash
npm install
cp .env.example .env
npm run dev
```

## Deploy ke Vercel

1. Import repositori ini di Vercel (Framework Preset: **Vite**, SPA rewrite otomatis melalui `vercel.json`).
2. *(Opsional)* Atur Environment Variable `VITE_API_BASE_URL=https://raamwhy-api-rekomendasi-film.hf.space`.
3. Klik **Deploy**.
