import React, { useState, useEffect, useCallback } from 'react'
import { Filter, Star, Loader2, X, Film } from 'lucide-react'
import { fetchMovies, EXPLORE_SORT_OPTIONS } from '../lib/api'
import MoviePoster from './MoviePoster'
import ExploreFilterModal, { DEFAULT_EXPLORE_FILTERS } from './ExploreFilterModal'

const BATCH_SIZE = 24

export default function ExplorePage({
  initialSort = 'latest',
  onOpenDetail,
}) {
  const [filters, setFilters] = useState({
    ...DEFAULT_EXPLORE_FILTERS,
    sortBy: initialSort || 'latest',
  })
  const [filterModalOpen, setFilterModalOpen] = useState(false)
  const [movies, setMovies] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      sortBy: initialSort || 'latest',
    }))
  }, [initialSort])

  useEffect(() => {
    let active = true
    async function loadFirstBatch() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetchMovies({
          limit: BATCH_SIZE,
          offset: 0,
          sort_by: filters.sortBy,
          genre: filters.genre,
          year: filters.year,
          duration: filters.duration,
        })
        if (active) {
          setMovies(res.movies || [])
          setTotal(res.total ?? 0)
        }
      } catch (err) {
        if (active) {
          setMovies([])
          setTotal(0)
          setError(err.message || 'Gagal memuat katalog film.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadFirstBatch()
    return () => {
      active = false
    }
  }, [filters])

  const handleLoadMore = useCallback(async () => {
    if (loadingMore || movies.length >= total) return
    setLoadingMore(true)
    try {
      const res = await fetchMovies({
        limit: BATCH_SIZE,
        offset: movies.length,
        sort_by: filters.sortBy,
        genre: filters.genre,
        year: filters.year,
        duration: filters.duration,
      })
      const nextBatch = res.movies || []
      setMovies((prev) => {
        const seen = new Set(prev.map((m) => m.tmdb_id))
        const deduped = nextBatch.filter((m) => !seen.has(m.tmdb_id))
        return [...prev, ...deduped]
      })
      if (typeof res.total === 'number') setTotal(res.total)
    } catch (err) {
      setError(err.message || 'Gagal memuat film berikutnya.')
    } finally {
      setLoadingMore(false)
    }
  }, [loadingMore, movies.length, total, filters])

  const activeSortLabel =
    EXPLORE_SORT_OPTIONS.find((s) => s.value === filters.sortBy)?.label || 'Latest'

  const activeFilterCount =
    (filters.genre !== 'Semua Genre' ? 1 : 0) +
    (filters.year !== 'Semua Tahun' ? 1 : 0) +
    (filters.duration !== 'Semua Durasi (0–1000 menit)' ? 1 : 0)

  const hasMore = movies.length < total

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-8 pt-24 sm:pt-28 pb-16">
      {/* Header Halaman Explore: Kiri Judul, Kanan 1 Tombol Filter (ikon corong Filter) */}
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Explore
        </h1>

        <button
          type="button"
          onClick={() => setFilterModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#111827] hover:bg-[#16213a] border border-blue-500/35 hover:border-[#38bdf8] px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white shadow-electric-sm transition"
        >
          <Filter className="h-4 w-4 text-[#38bdf8]" />
          <span>Filter · {activeSortLabel}</span>
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#2563eb] px-1.5 text-[11px] font-extrabold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Ringkasan Filter Aktif */}
      {activeFilterCount > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {filters.genre !== 'Semua Genre' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] border border-white/10 px-3 py-1 text-xs font-medium text-slate-200">
              Genre: {filters.genre}
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, genre: 'Semua Genre' }))}
                aria-label="Hapus filter genre"
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.year !== 'Semua Tahun' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] border border-white/10 px-3 py-1 text-xs font-medium text-slate-200">
              Tahun: {filters.year}
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, year: 'Semua Tahun' }))}
                aria-label="Hapus filter tahun"
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.duration !== 'Semua Durasi (0–1000 menit)' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] border border-white/10 px-3 py-1 text-xs font-medium text-slate-200">
              Durasi: {filters.duration}
              <button
                type="button"
                onClick={() =>
                  setFilters((f) => ({ ...f, duration: 'Semua Durasi (0–1000 menit)' }))
                }
                aria-label="Hapus filter durasi"
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={() => setFilters({ ...DEFAULT_EXPLORE_FILTERS })}
            className="text-xs font-semibold text-[#38bdf8] hover:underline ml-1"
          >
            Reset filter
          </button>
        </div>
      )}

      {/* Grid Poster Vertikal: 3 Kolom di Mobile (HP), 4–6 Kolom di Tablet/Desktop */}
      {loading ? (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-4 md:grid-cols-5 lg:grid-cols-6">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="space-y-2 animate-pulse">
              <div className="aspect-[2/3] w-full rounded-xl bg-white/10" />
              <div className="h-3.5 w-4/5 rounded bg-white/10" />
              <div className="h-2.5 w-1/2 rounded bg-white/5" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-red-500/10 border border-red-400/30 p-8 text-center">
          <p className="text-sm font-semibold text-red-200">{error}</p>
        </div>
      ) : movies.length === 0 ? (
        <div className="rounded-2xl bg-[#0d1426] border border-white/10 p-12 text-center space-y-3">
          <Film className="mx-auto h-10 w-10 text-slate-500" />
          <p className="text-sm sm:text-base font-bold text-slate-200">
            Tidak ada film yang cocok dengan filter saat ini.
          </p>
          <p className="text-xs text-slate-400">
            Coba longgarkan pilihan genre, tahun rilis, atau durasi.
          </p>
          <button
            type="button"
            onClick={() => setFilters({ ...DEFAULT_EXPLORE_FILTERS })}
            className="mt-2 inline-flex items-center rounded-xl bg-[#2563eb] hover:bg-[#3b82f6] px-4 py-2 text-xs font-bold text-white transition"
          >
            Tampilkan Semua Film
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-4 md:grid-cols-5 lg:grid-cols-6">
            {movies.map((movie) => (
              <button
                key={movie.tmdb_id}
                type="button"
                onClick={() => onOpenDetail(movie.tmdb_id)}
                className="group text-left focus:outline-none min-w-0"
              >
                <div className="relative overflow-hidden rounded-lg sm:rounded-xl border border-white/10 group-hover:border-[#3b82f6]/70 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-electric-sm">
                  <MoviePoster
                    posterPath={movie.poster_path}
                    title={movie.title}
                    releaseYear={movie.release_year}
                    className="rounded-lg sm:rounded-xl"
                    imgClassName="group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <span className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 inline-flex items-center gap-0.5 sm:gap-1 rounded-md bg-black/80 backdrop-blur-md border border-white/10 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-amber-300">
                    <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-amber-400 text-amber-400" />
                    {Number(movie.vote_average || 0).toFixed(1)}
                  </span>
                </div>

                <div className="mt-2 px-0.5">
                  <h3 className="text-xs sm:text-sm font-bold text-slate-100 group-hover:text-[#38bdf8] transition line-clamp-1">
                    {movie.title}
                  </h3>
                  <div className="mt-0.5 flex items-center justify-between text-[10px] sm:text-xs text-slate-400">
                    <span>{movie.release_year}</span>
                    <span>{movie.runtime} mnt</span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Tombol Muat Lebih Banyak saja (tanpa teks jumlah film) */}
          {hasMore && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] hover:bg-[#3b82f6] disabled:opacity-60 px-7 py-3 text-sm font-bold text-white shadow-electric-sm transition active:scale-[0.98]"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memuat Film...
                  </>
                ) : (
                  'Muat Lebih Banyak'
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal Popup Filter */}
      <ExploreFilterModal
        isOpen={filterModalOpen}
        initialFilters={filters}
        onClose={() => setFilterModalOpen(false)}
        onApply={(nextFilters) => setFilters(nextFilters)}
      />
    </div>
  )
}
