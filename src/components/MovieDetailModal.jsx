import React, { useState, useEffect, useRef } from 'react'
import {
  X,
  Star,
  Clock,
  Calendar,
  MessageSquareText,
  Sparkles,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react'
import { fetchMovieDetail, getPosterUrl } from '../lib/api'
import MoviePoster from './MoviePoster'

export default function MovieDetailModal({ tmdbId, onClose, onSelectMovie, onDiscussMovie }) {
  const [movie, setMovie] = useState(null)
  const [similarMovies, setSimilarMovies] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const scrollContainerRef = useRef(null)

  useEffect(() => {
    if (!tmdbId) return
    let active = true
    setLoading(true)
    setError(null)
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }

    async function load() {
      try {
        const data = await fetchMovieDetail(tmdbId)
        if (active) {
          setMovie(data.movie || null)
          setSimilarMovies(data.similar_movies || [])
        }
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat detail film.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      active = false
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [tmdbId, onClose])

  if (!tmdbId) return null

  const backdropSrc = movie ? getPosterUrl(movie.poster_path, 'w780') : null
  const genreTags = String(movie?.genres || '')
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean)

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Detail Film dan Rekomendasi Film Serupa"
      onClick={onClose}
    >
      <div
        ref={scrollContainerRef}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-[#0a0f1d] border border-white/15 shadow-[0_32px_90px_-15px_rgba(0,0,0,0.95)]"
      >
        {/* Top Bar Sticky */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#0a0f1d]/90 backdrop-blur-xl px-5 sm:px-7 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-200 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Tutup / Kembali
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail film"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.15] border border-white/10 text-slate-300 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="p-6 sm:p-8 space-y-8 animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-4 aspect-[2/3] rounded-2xl bg-white/10" />
              <div className="md:col-span-8 space-y-4">
                <div className="h-9 w-3/4 rounded-xl bg-white/10" />
                <div className="h-5 w-1/2 rounded-lg bg-white/5" />
                <div className="h-28 w-full rounded-xl bg-white/5" />
                <div className="h-11 w-64 rounded-xl bg-blue-600/30" />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="aspect-[2/3] rounded-xl bg-white/10" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <AlertCircle className="mx-auto h-10 w-10 text-red-400" />
            <p className="text-sm font-semibold text-red-200">{error}</p>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-bold text-white"
            >
              Kembali ke Halaman Utama
            </button>
          </div>
        ) : movie ? (
          <div>
            {/* Hero Detail Film */}
            <div className="relative overflow-hidden p-6 sm:p-8">
              {backdropSrc && (
                <img
                  src={backdropSrc}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 blur-2xl scale-110"
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0f1d] via-[#0a0f1d]/80 to-[#0a0f1d]/50" />

              <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
                {/* Poster Potret Tajam */}
                <div className="md:col-span-4 max-w-[230px] sm:max-w-[260px] mx-auto md:mx-0 w-full">
                  <div className="rounded-2xl p-1 bg-gradient-to-b from-blue-500/40 via-white/10 to-transparent shadow-2xl">
                    <MoviePoster
                      posterPath={movie.poster_path}
                      title={movie.title}
                      releaseYear={movie.release_year}
                    />
                  </div>
                </div>

                {/* Detail Utama */}
                <div className="md:col-span-8 space-y-4">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb]/20 border border-[#3b82f6]/40 px-3 py-1 text-[11px] font-semibold text-[#38bdf8]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Sinopsis Lengkap Pra-Menonton (Bebas Spoiler)
                  </div>

                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
                    {movie.title}{' '}
                    <span className="font-semibold text-slate-400">({movie.release_year})</span>
                  </h2>

                  {/* Rating TMDB, Durasi, Tanggal Rilis */}
                  <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-300">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 px-3 py-1.5 font-bold text-amber-300">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {Number(movie.vote_average || 0).toFixed(1)}/10
                      <span className="font-normal text-amber-200/80">
                        ({Number(movie.vote_count || 0).toLocaleString('id-ID')} suara)
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] border border-white/10 px-3 py-1.5">
                      <Clock className="h-4 w-4 text-[#38bdf8]" />
                      {movie.runtime} menit
                    </span>
                    {movie.release_date && (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] border border-white/10 px-3 py-1.5">
                        <Calendar className="h-4 w-4 text-[#38bdf8]" />
                        {movie.release_date}
                      </span>
                    )}
                  </div>

                  {/* Genre Badges */}
                  <div className="flex flex-wrap gap-2">
                    {genreTags.map((g) => (
                      <span
                        key={g}
                        className="rounded-full bg-[#131c31] border border-blue-500/25 px-3 py-1 text-xs font-semibold text-slate-200"
                      >
                        {g}
                      </span>
                    ))}
                  </div>

                  {/* Sinopsis Lengkap Bebas Spoiler */}
                  <div className="rounded-2xl bg-[#111827]/90 border border-white/10 p-4 sm:p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#38bdf8] mb-2">
                      Sinopsis Lengkap
                    </h3>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-slate-200">
                      {movie.overview || 'Sinopsis belum tersedia.'}
                    </p>
                  </div>

                  {/* Tombol Aksi */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onDiscussMovie(movie.title)}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#3b82f6] hover:from-[#1d4ed8] hover:to-[#2563eb] px-5 py-3 text-sm font-bold text-white shadow-electric transition active:scale-[0.98]"
                    >
                      <MessageSquareText className="h-4 w-4" />
                      Diskusikan Alur di AI Movie Buddy
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Seksi Rekomendasi Film Serupa (Top-5 "More Like This") */}
            <div className="border-t border-white/10 bg-[#060913]/70 p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#38bdf8]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Item-to-Item Content-Based Filtering
                  </div>
                  <h3 className="mt-0.5 text-lg sm:text-xl font-extrabold text-white">
                    Rekomendasi Film Serupa (Cosine Similarity Sentence-BERT)
                  </h3>
                </div>
                <span className="rounded-full bg-[#2563eb]/15 border border-[#3b82f6]/35 px-3 py-1 text-xs font-semibold text-[#38bdf8]">
                  Top-{similarMovies.length} Kemiripan Tertinggi
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                {similarMovies.map((sim) => {
                  const simPct = (Number(sim.similarity_score || 0) * 100).toFixed(1)
                  return (
                    <button
                      key={sim.tmdb_id}
                      type="button"
                      onClick={() => onSelectMovie(sim.tmdb_id)}
                      className="group flex flex-col text-left rounded-2xl bg-[#111827]/90 hover:bg-[#131c31] border border-white/10 hover:border-[#38bdf8]/60 p-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-electric-sm"
                    >
                      <div className="relative w-full">
                        <MoviePoster
                          posterPath={sim.poster_path}
                          title={sim.title}
                          releaseYear={sim.release_year}
                          imgClassName="group-hover:scale-105"
                        />
                        <span className="absolute top-2 left-2 rounded-lg bg-[#2563eb]/90 backdrop-blur-md border border-[#38bdf8]/50 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
                          {simPct}% Mirip
                        </span>
                      </div>
                      <div className="mt-2.5 px-0.5 flex-1 flex flex-col justify-between gap-1">
                        <p className="line-clamp-2 text-xs font-bold text-white group-hover:text-[#38bdf8] transition leading-snug">
                          {sim.title}
                        </p>
                        <div className="space-y-1 pt-1">
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span className="inline-flex items-center gap-0.5 font-semibold text-amber-300">
                              <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                              {Number(sim.vote_average || 0).toFixed(1)}
                            </span>
                            <span>{sim.runtime} mnt</span>
                          </div>
                          <p className="truncate text-[10px] text-slate-400">{sim.genres}</p>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
