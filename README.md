# MoviMood

Aplikasi web frontend React.js (Vite + Tailwind CSS + Lucide React) bertema **Dark Cinema (Hitam Pekat + Biru Elektrik)** yang terhubung ke backend API produksi:
`https://raamwhy-api-rekomendasi-film.hf.space`

## Fitur Utama

- **Home:** Hero Banner penuh dengan rotasi otomatis 3 harian (`/api/featured`) dan 3 baris film scroll horizontal (*Film Terbaik*, *Film Paling Populer*, *Film Terbaru*).
- **Mood Recommendation:** Pencarian rekomendasi film 5 parameter (Mood Anda, Tujuan Nonton, Durasi, Genre Adaptif Bahasa Indonesia, Era Rilis) lengkap dengan hasil peringkat dan skor kecocokan.
- **Explore:** Grid katalog responsif (3 kolom di mobile, hingga 6 kolom di desktop) dengan modal **Filter** single-select (Urutkan, 18 Genre Bahasa Indonesia, Tahun Rilis 2000–2026, Durasi) dan tombol **Muat Lebih Banyak**.
- **Cari Film (Popup Modal):** Ikon pencarian di navbar yang membuka modal pencarian cepat lengkap dengan daftar 10 film populer teratas (`#1`–`#10`).
- **Detail Film & MoviMood Buddy:** Modal detail film bebas spoiler, daftar *Film serupa lainnya*, serta widget floating **MoviMood Buddy** untuk diskusi alur cerita.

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
