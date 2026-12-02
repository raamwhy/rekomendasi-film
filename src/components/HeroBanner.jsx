import React, { useState, useEffect } from 'react'
import { Star, Clock, Calendar, Info, SlidersHorizontal, Film } from 'lucide-react'
import { getPosterUrl, formatGenresListId } from '../lib/api'

export default function HeroBanner({ movies = [], loading = false, onOpenDetail, onGoToMood }) {
  const featured = movies.slice(0, 6)
  const [activeIdx, setActiveIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (featured.length <= 1 || paused) return
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % featured.length)
    }, 7000)
    return () => clearInterval(timer)
  }, [featured.length, paused])

  useEffect(() => {
    if (activeIdx >= featured.length && featured.length > 0) {
      setActiveIdx(0)
    }
  }, [featured.length, activeIdx])

  if (loading && featured.length === 0) {
    return (
      <section className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] bg-[#060913] flex items-end overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 pt-28 pb-16 animate-pulse">
          <div className="max-w-xl space-y-5">
            <div className="h-6 w-36 rounded-full bg-white/10" />
            <div className="h-12 w-4/5 rounded-xl bg-white/10" />
            <div className="h-5 w-64 rounded-lg bg-white/10" />
            <div className="h-20 w-full rounded-xl bg-white/5" />
            <div className="flex gap-3">
              <div className="h-12 w-40 rounded-xl bg-blue-600/30" />
              <div className="h-12 w-44 rounded-xl bg-white/10" />
            </div>
          </div>
        </div>
      </section>
    )
  }

  const current = featured[activeIdx] || featured[0]
  if (!current) return null

  const posterLarge = getPosterUrl(current.poster_path, 'w780')
  const genresId = formatGenresListId(current.genres)

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full min-h-[560px] sm:min-h-[620px] lg:min-h-[670px] overflow-hidden bg-[#060913] flex items-end"
    >
      {/* Ambient Blur Sangat Lembut di Latar Belakang */}
      {posterLarge && (
        <img
          key={`amb-${current.tmdb_id}`}
          src={posterLarge}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-20 blur-3xl scale-110 transition-opacity duration-700"
        />
      )}

      {/* Cahaya Biru Elektrik Halus */}
      <div className="pointer-events-none absolute -top-24 left-1/3 h-96 w-96 rounded-full bg-[#2563eb]/15 blur-3xl" />

      {/* Poster Potret Besar & Tajam di Sisi Kanan (Desktop & Tablet) dengan Gradasi Hitam Mulus */}
      {posterLarge && (
        <div className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[56%] lg:w-[48%] xl:w-[44%] flex items-center justify-end overflow-hidden">
          <div className="relative h-full w-full flex items-center justify-end md:pr-6 lg:pr-12">
            <img
              key={`hero-${current.tmdb_id}`}
              src={posterLarge}
              alt={current.title}
              className="h-full w-full md:w-auto md:max-w-none object-cover object-top md:object-contain opacity-40 md:opacity-95 hero-poster-mask transition-all duration-700"
            />
          </div>
        </div>
      )}

      {/* Lapisan Gradasi Hitam Mulus Kiri -> Kanan & Bawah -> Atas */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060913] via-[#060913]/90 md:via-[#060913]/80 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/35 to-[#060913]/65" />

      {/* Konten Utama Kiri–Tengah */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-8 pt-28 sm:pt-32 pb-12 sm:pb-16">
        <div className="max-w-2xl space-y-5">
          {/* Badge Kategori Bersih (Tanpa Sparkle) */}
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-600/20 border border-blue-500/35 px-3.5 py-1.5 text-xs font-semibold text-[#38bdf8]">
            <Film className="h-3.5 w-3.5" />
            <span>Film Pilihan Minggu Ini</span>
          </div>

          {/* Judul Asli Besar */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08] drop-shadow-lg">
            {current.title}
          </h1>

          {/* Rating Bintang + Tahun + Durasi */}
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-200">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 font-bold text-amber-300">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {Number(current.vote_average || 0).toFixed(1)}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
              <Calendar className="h-3.5 w-3.5 text-[#38bdf8]" />
              {current.release_year}
            </span>
            <span className="text-slate-500">•</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
              <Clock className="h-3.5 w-3.5 text-[#38bdf8]" />
              {current.runtime} menit
            </span>
          </div>

          {/* Genre Bahasa Indonesia */}
          <div className="flex flex-wrap gap-2">
            {genresId.map((g) => (
              <span
                key={g}
                className="rounded-full bg-white/[0.08] backdrop-blur-sm border border-white/10 px-3 py-1 text-xs font-medium text-slate-200"
              >
                {g}
              </span>
            ))}
          </div>

          {/* Sinopsis Singkat Bahasa Indonesia */}
          <p className="max-w-xl text-sm sm:text-base leading-relaxed text-slate-300 line-clamp-3">
            {current.overview}
          </p>

          {/* Tombol Aksi: Lihat Detail + Cari Sesuai Mood */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenDetail(current.tmdb_id)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] hover:bg-[#3b82f6] px-6 py-3 text-sm font-bold text-white shadow-electric transition active:scale-[0.98]"
            >
              <Info className="h-4 w-4" />
              Lihat Detail
            </button>
            <button
              type="button"
              onClick={onGoToMood}
              className="inline-flex items-center gap-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] backdrop-blur-sm border border-white/15 px-6 py-3 text-sm font-semibold text-white transition active:scale-[0.98]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#38bdf8]" />
              Cari Sesuai Mood
            </button>
          </div>

          {/* Indikator Titik di Kiri Bawah (TANPA tombol panah < dan >) */}
          {featured.length > 1 && (
            <div className="flex items-center gap-2 pt-5" role="tablist" aria-label="Pilihan slide film sorotan">
              {featured.map((item, idx) => {
                const isActive = idx === activeIdx
                return (
                  <button
                    key={item.tmdb_id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Sorotan ${idx + 1}: ${item.title}`}
                    onClick={() => setActiveIdx(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-8 bg-[#3b82f6] shadow-electric-sm'
                        : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
