import React, { useState, useEffect, useRef } from 'react'
import {
  X,
  Star,
  Clock,
  Calendar,
  MessageCircle,
  ArrowLeft,
  AlertCircle,
  Film,
} from 'lucide-react'
import { fetchMovieDetail, getPosterUrl, formatGenresListId } from '../lib/api'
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
  const genreTagsId = formatGenresListId(movie?.genres)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Detail Film"
      onClick={onClose}
    >
      <div
        ref={scrollContainerRef}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-[#0b0b0d] border border-white/10 shadow-[0_32px_90px_-15px_rgba(0,0,0,0.98)]"
      >
        {/* Top Bar Sticky */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#0b0b0d]/95 backdrop-blur-xl px-5 sm:px-7 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-200 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail film"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="p-6 sm:p-8 space-y-8 animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-4 aspect-[2/3] rounded-2xl bg-zinc-900" />
              <div className="md:col-span-8 space-y-4">
                <div className="h-9 w-3/4 rounded-xl bg-zinc-900" />
                <div className="h-5 w-1/2 rounded-lg bg-zinc-900/80" />
                <div className="h-28 w-full rounded-xl bg-zinc-900/70" />
                <div className="h-11 w-64 rounded-full bg-blue-600/30" />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="aspect-[2/3] rounded-xl bg-zinc-900" />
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
              className="rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white"
            >
              Tutup
            </button>
          </div>
        ) : movie ? (
          <div>
            {/* Detail Utama Film */}
            <div className="relative overflow-hidden p-6 sm:p-8">
              {backdropSrc && (
                <img
                  src={backdropSrc}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 blur-2xl scale-110"
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0b0d] via-[#0b0b0d]/85 to-[#0b0b0d]/60" />

              <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
                {/* Poster Potret Tajam */}
                <div className="md:col-span-4 max-w-[220px] sm:max-w-[250px] mx-auto md:mx-0 w-full">
                  <div className="rounded-2xl overflow-hidden shadow-2xl">
                    <MoviePoster
                      posterPath={movie.poster_path}
                      title={movie.title}
                      releaseYear={movie.release_year}
                    />
                  </div>
                </div>

                {/* Metadata & Sinopsis */}
                <div className="md:col-span-8 space-y-4">
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
                    {movie.title}{' '}
                    <span className="font-semibold text-zinc-400">({movie.release_year})</span>
                  </h2>

                  <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-zinc-300">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 font-bold text-amber-300">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {Number(movie.vote_average || 0).toFixed(1)}/10
                      <span className="font-normal text-amber-200/80">
                        ({Number(movie.vote_count || 0).toLocaleString('id-ID')} suara)
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 border border-white/10 px-3 py-1">
                      <Clock className="h-4 w-4 text-blue-400" />
                      {movie.runtime} menit
                    </span>
                    {movie.release_date && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 border border-white/10 px-3 py-1">
                        <Calendar className="h-4 w-4 text-blue-400" />
                        {movie.release_date}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {genreTagsId.map((g) => (
                      <span
                        key={g}
                        className="rounded-full bg-zinc-900 border border-white/10 px-3 py-1 text-xs font-medium text-zinc-200"
                      >
                        {g}
                      </span>
                    ))}
                  </div>

                  {/* Sinopsis */}
                  <div className="rounded-2xl bg-[#141416] border border-white/10 p-4 sm:p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">
                      Sinopsis
                    </h3>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-200">
                      {movie.overview || 'Sinopsis belum tersedia.'}
                    </p>
                  </div>

                  {/* Tombol Diskusi Alur di MoviMood Buddy */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onDiscussMovie(movie.title)}
                      className="inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm font-bold text-white shadow-electric transition active:scale-[0.98]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Diskusikan Alur di MoviMood Buddy
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Seksi Film serupa lainnya (tanpa border hover pada kartu) */}
            <div className="border-t border-white/10 bg-[#09090b] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 border border-white/10 text-blue-400">
                  <Film className="h-4 w-4" />
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-white">
                  Film serupa lainnya
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {similarMovies.map((sim) => {
                  const simPct = Math.round(Number(sim.similarity_score || 0) * 100)
                  return (
                    <button
                      key={sim.tmdb_id}
                      type="button"
                      onClick={() => onSelectMovie(sim.tmdb_id)}
                      className="group flex flex-col text-left focus:outline-none"
                    >
                      <div className="relative w-full overflow-hidden rounded-xl bg-zinc-900">
                        <MoviePoster
                          posterPath={sim.poster_path}
                          title={sim.title}
                          releaseYear={sim.release_year}
                          imgClassName="group-hover:scale-105"
                        />
                        <span className="absolute top-2 left-2 rounded-md bg-blue-600/90 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-white">
                          {simPct}% Kemiripan
                        </span>
                      </div>
                      <div className="mt-2.5 px-0.5 flex-1 flex flex-col justify-between gap-1">
                        <p className="line-clamp-2 text-xs font-bold text-zinc-100 group-hover:text-blue-400 group-hover:scale-[1.03] origin-left transition-all duration-300 leading-snug">
                          {sim.title}
                        </p>
                        <div className="flex items-center justify-between pt-0.5 text-[10px] text-zinc-500">
                          <span className="inline-flex items-center gap-0.5 font-semibold text-amber-300">
                            <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                            {Number(sim.vote_average || 0).toFixed(1)}
                          </span>
                          <span>{sim.release_year}</span>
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
