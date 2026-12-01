import React, { useState, useEffect } from 'react'
import { Star, Clock, Calendar, Sparkles, Info, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react'
import { getPosterUrl } from '../lib/api'
import MoviePoster from './MoviePoster'

export default function HeroBanner({ movies = [], loading = false, onOpenDetail }) {
  const featured = movies.slice(0, 5)
  const [activeIdx, setActiveIdx] = useState(0)

  useEffect(() => {
    if (featured.length <= 1) return
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % featured.length)
    }, 7500)
    return () => clearInterval(timer)
  }, [featured.length])

  const current = featured[activeIdx] || featured[0]

  const scrollToMood = () => {
    const el = document.getElementById('rekomendasi')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  if (loading && !current) {
    return (
      <section id="beranda" className="relative pt-28 pb-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-3xl bg-[#0a0f1d] border border-white/10 p-8 sm:p-12 animate-pulse min-h-[420px] flex items-end">
          <div className="space-y-4 w-full max-w-xl">
            <div className="h-5 w-40 rounded-full bg-white/10" />
            <div className="h-10 w-3/4 rounded-xl bg-white/10" />
            <div className="h-16 w-full rounded-xl bg-white/5" />
            <div className="flex gap-3">
              <div className="h-11 w-44 rounded-xl bg-blue-600/30" />
              <div className="h-11 w-40 rounded-xl bg-white/10" />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (!current) return null

  const backdropSrc = getPosterUrl(current.poster_path, 'w780')
  const genresList = String(current.genres || '')
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean)

  return (
    <section id="beranda" className="relative overflow-hidden pt-28 md:pt-28 pb-10 sm:pb-14 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0a0f1d] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)]">
          {/* Backdrop sinematik lembut */}
          {backdropSrc && (
            <img
              src={backdropSrc}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-25 blur-xl scale-110 transition-all duration-700"
            />
          )}

          {/* Gradasi gelap mulus ke hitam + cahaya biru elektrik */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060913] via-[#060913]/90 to-[#060913]/55" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060913] via-transparent to-[#060913]/40" />
          <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#2563eb]/20 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-8 p-6 sm:p-10 lg:p-12">
            {/* Konten Kiri */}
            <div className="md:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb]/20 border border-[#3b82f6]/40 px-3 py-1 text-[11px] font-semibold text-[#38bdf8]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Sorotan Korpus 5.305 Film
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] border border-white/10 px-3 py-1 text-[11px] font-medium text-slate-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#38bdf8]" />
                  Bebas Spoiler · Tanpa Login
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                {current.title}
              </h1>

              {/* Meta bar: Rating, Tahun, Durasi */}
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 border border-amber-400/25 px-2.5 py-1 font-bold text-amber-300">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {Number(current.vote_average || 0).toFixed(1)}
                  <span className="text-[11px] font-normal text-amber-200/80">/ 10</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <Calendar className="h-3.5 w-3.5 text-[#38bdf8]" />
                  {current.release_year}
                </span>
                <span className="text-slate-600">•</span>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-[#38bdf8]" />
                  {current.runtime} menit
                </span>
              </div>

              {/* Genre badges */}
              <div className="flex flex-wrap gap-1.5">
                {genresList.map((g) => (
                  <span
                    key={g}
                    className="rounded-full bg-white/[0.06] border border-white/10 px-3 py-1 text-xs font-medium text-slate-200"
                  >
                    {g}
                  </span>
                ))}
              </div>

              {/* Sinopsis Singkat Bebas Spoiler */}
              <p className="max-w-2xl text-sm sm:text-[15px] leading-relaxed text-slate-300 line-clamp-3">
                {current.overview}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenDetail(current.tmdb_id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] hover:bg-[#3b82f6] px-5 py-3 text-sm font-bold text-white shadow-electric transition active:scale-[0.98]"
                >
                  <Info className="h-4 w-4" />
                  Detail &amp; Film Serupa
                </button>
                <button
                  type="button"
                  onClick={scrollToMood}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 px-5 py-3 text-sm font-semibold text-white transition active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4 text-[#38bdf8]" />
                  Cari Sesuai Mood
                </button>
              </div>
            </div>

            {/* Poster Kanan */}
            <div className="hidden md:flex md:col-span-4 justify-end">
              <button
                type="button"
                onClick={() => onOpenDetail(current.tmdb_id)}
                className="group relative w-52 lg:w-60 rounded-2xl p-1.5 bg-gradient-to-b from-blue-500/30 via-white/10 to-transparent shadow-2xl transition duration-300 hover:-translate-y-1"
              >
                <MoviePoster
                  posterPath={current.poster_path}
                  title={current.title}
                  releaseYear={current.release_year}
                  className="rounded-xl"
                  imgClassName="group-hover:scale-105"
                />
              </button>
            </div>
          </div>

          {/* Indikator Slide Carousel Tipis + Kontrol */}
          {featured.length > 1 && (
            <div className="relative z-10 flex items-center justify-between border-t border-white/10 bg-[#060913]/60 px-6 sm:px-10 py-3">
              <div className="flex items-center gap-2">
                {featured.map((item, idx) => (
                  <button
                    key={item.tmdb_id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`Slide ${idx + 1}: ${item.title}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeIdx
                        ? 'w-10 bg-gradient-to-r from-[#2563eb] to-[#38bdf8] shadow-electric-sm'
                        : 'w-3 bg-white/20 hover:bg-white/40'
                    }`}
                  />
                ))}
                <span className="ml-2 hidden sm:inline text-[11px] font-medium text-slate-400">
                  {activeIdx + 1} / {featured.length} · {current.title}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveIdx((prev) => (prev - 1 + featured.length) % featured.length)}
                  aria-label="Film sorotan sebelumnya"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] border border-white/10 text-slate-300 hover:bg-blue-600/25 hover:text-white transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIdx((prev) => (prev + 1) % featured.length)}
                  aria-label="Film sorotan berikutnya"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] border border-white/10 text-slate-300 hover:bg-blue-600/25 hover:text-white transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
