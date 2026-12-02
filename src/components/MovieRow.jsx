import React, { useRef } from 'react'
import { Star, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react'
import MoviePoster from './MoviePoster'

export default function MovieRow({
  title,
  icon: Icon,
  movies = [],
  loading = false,
  onOpenDetail,
  onViewAll,
}) {
  const scrollRef = useRef(null)

  const handleScroll = (dir) => {
    if (!scrollRef.current) return
    const delta = dir === 'left' ? -720 : 720
    scrollRef.current.scrollBy({ left: delta, behavior: 'smooth' })
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-8 py-6">
      {/* Header Baris */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/15 border border-blue-500/30 text-[#38bdf8]">
              <Icon className="h-4 w-4" />
            </span>
          )}
          <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight text-white">
            {title}
          </h2>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#38bdf8] hover:text-white transition"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Konten Scroll Horizontal */}
      {loading ? (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="w-[148px] sm:w-[176px] shrink-0 space-y-2.5 animate-pulse">
              <div className="aspect-[2/3] w-full rounded-xl bg-white/10" />
              <div className="h-3.5 w-4/5 rounded bg-white/10" />
              <div className="h-3 w-1/3 rounded bg-white/5" />
            </div>
          ))}
        </div>
      ) : (
        <div className="relative group/row">
          <button
            type="button"
            onClick={() => handleScroll('left')}
            aria-label={`Geser ${title} ke kiri`}
            className="hidden md:flex absolute -left-3 top-[38%] -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full bg-[#0a0f1d]/95 border border-white/15 text-white shadow-xl opacity-0 group-hover/row:opacity-100 hover:bg-[#2563eb] hover:border-[#38bdf8] transition"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            ref={scrollRef}
            className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-2 pt-1 no-scrollbar snap-x snap-mandatory"
          >
            {movies.map((movie, idx) => (
              <button
                key={movie.tmdb_id}
                type="button"
                onClick={() => onOpenDetail(movie.tmdb_id)}
                className="group w-[142px] sm:w-[172px] shrink-0 snap-start text-left focus:outline-none"
              >
                <div className="relative overflow-hidden rounded-xl border border-white/10 group-hover:border-[#3b82f6]/70 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-electric-sm">
                  <MoviePoster
                    posterPath={movie.poster_path}
                    title={movie.title}
                    releaseYear={movie.release_year}
                    className="rounded-xl"
                    imgClassName="group-hover:scale-105"
                  />

                  {/* Gradasi bawah tipis agar badge rating terbaca tajam */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                  {/* Nomor Peringkat (1, 2, 3, ...) */}
                  <span className="absolute top-2 left-2 flex h-7 min-w-[1.75rem] items-center justify-center rounded-lg bg-[#060913]/85 backdrop-blur-md border border-blue-500/40 px-1.5 text-xs font-extrabold text-[#38bdf8] shadow">
                    {idx + 1}
                  </span>

                  {/* Badge Rating Bintang di Pojok Bawah Poster */}
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/80 backdrop-blur-md border border-white/10 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {Number(movie.vote_average || 0).toFixed(1)}
                  </span>
                </div>

                {/* Judul Asli + Tahun di Bawah Poster */}
                <div className="mt-2.5 px-0.5">
                  <h3 className="truncate text-xs sm:text-sm font-bold text-slate-100 group-hover:text-[#38bdf8] transition">
                    {movie.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-400">{movie.release_year}</p>
                </div>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleScroll('right')}
            aria-label={`Geser ${title} ke kanan`}
            className="hidden md:flex absolute -right-3 top-[38%] -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full bg-[#0a0f1d]/95 border border-white/15 text-white shadow-xl opacity-0 group-hover/row:opacity-100 hover:bg-[#2563eb] hover:border-[#38bdf8] transition"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  )
}
