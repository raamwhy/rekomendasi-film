# CineMood AI — Rekomendasi Film CBF Kontekstual & Asisten Diskusi Alur RAG

Aplikasi web frontend React.js (Vite + Tailwind CSS + Lucide React) untuk sistem rekomendasi film berbasis **Content-Based Filtering (CBF) Kontekstual** dan asisten diskusi alur cerita berbasis **Retrieval-Augmented Generation (RAG)** pada korpus **5.305 film** (Januari 2000–Oktober 2026).

Terhubung langsung ke backend API produksi:
`https://raamwhy-api-rekomendasi-film.hf.space`

## Fitur Utama

- **Akses Publik Tanpa Login & Bebas Spoiler (F1):** Halaman beranda sinematik, katalog eksplorasi 5.305 film, pencarian judul cepat, dan seluruh tampilan pra-menonton hanya menampilkan sinopsis resmi (`overview`).
- **Pencarian Rekomendasi 5 Parameter & Genre Adaptif Dinamis (F2 & F3):** 6 kategori mood × 2 tujuan regulasi emosi (`Change My Mood` / `Match My Mood`), 4 kategori durasi, 4–9 genre adaptif + proteksi anti-paradoks, 5 era rilis, skor semantik Sentence-BERT (`55% Afektif · 25% Genre · 20% Bayesian WR`), serta indikator relaksasi filter otomatis.
- **Detail Film & Top-5 Film Serupa (F4):** Poster dan backdrop sinematik, rating & jumlah suara TMDB, sinopsis lengkap bebas spoiler, serta 5 film serupa berbasis *Cosine Similarity* Sentence-BERT 384-d.
- **Floating Widget AI Movie Buddy (F5 & F6):** Asisten diskusi alur pasca-menonton berbasis FAISS RAG + 4 Guardrails + DRP 5 Model Cloud (+ fallback offline), status konteks film terkunci (*Dialogue State Tracking*), tombol `Reset Chat`, dan sesi 100% *stateless* (otomatis terreset saat halaman di-*reload*).

## Menjalankan Secara Lokal

```bash
npm install
cp .env.example .env
npm run dev
```

## Deploy ke Vercel

1. Import repositori ini di [Vercel](https://vercel.com/).
2. Framework Preset: **Vite** (terdeteksi otomatis; konfigurasi SPA rewrite tersedia di `vercel.json`).
3. *(Opsional)* Tambahkan Environment Variable:
   - `VITE_API_BASE_URL` = `https://raamwhy-api-rekomendasi-film.hf.space`
4. Klik **Deploy**.
