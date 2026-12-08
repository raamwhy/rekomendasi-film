import React, { useState, useEffect, useCallback } from 'react'
import { Filter, Star, Loader2, X, Film } from 'lucide-react'
import { fetchMovies, EXPLORE_SORT_OPTIONS, formatDurationLabel } from '../lib/api'
import MoviePoster from './MoviePoster'
import ExploreFilterModal, { DEFAULT_EXPLORE_FILTERS } from './ExploreFilterModal'

const BATCH_SIZE = 24

export default function ExplorePage({
  initialSort = 'latest',
  onOpenDetail,
  onFilterModalChange,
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
    onFilterModalChange?.(filterModalOpen)
    return () => {
      onFilterModalChange?.(false)
    }
  }, [filterModalOpen, onFilterModalChange])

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
    EXPLORE_SORT_OPTIONS.find((s) => s.value === filters.sortBy)?.label || 'Bawaan'

  const activeFilterCount =
    (filters.genre !== 'Semua Genre' ? 1 : 0) +
    (filters.year !== 'Semua Tahun' ? 1 : 0) +
    (filters.duration !== 'Semua Durasi (0–1000 menit)' ? 1 : 0)

  const hasMore = movies.length < total

  return (
    <div className="mx-auto w-[94%] max-w-7xl px-2 sm:px-6 pt-24 sm:pt-28 pb-16">
      {/* Header Halaman Explore (tanpa garis horizontal pemisah di bawah Explore) */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Explore
        </h1>

        <button
          type="button"
          onClick={() => setFilterModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#111113] hover:bg-zinc-800 border border-white/15 px-4 py-2 text-xs sm:text-sm font-bold text-white transition-colors"
        >
          <Filter className="h-4 w-4 text-blue-400" />
          <span>Filter · {activeSortLabel}</span>
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-blue-600 px-1.5 text-[11px] font-extrabold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Ringkasan Filter Aktif */}
      {activeFilterCount > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {filters.genre !== 'Semua Genre' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 border border-white/10 px-3 py-1 text-xs font-medium text-zinc-200">
              Genre: {filters.genre}
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, genre: 'Semua Genre' }))}
                aria-label="Hapus filter genre"
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.duration !== 'Semua Durasi (0–1000 menit)' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 border border-white/10 px-3 py-1 text-xs font-medium text-zinc-200">
              Durasi: {formatDurationLabel(filters.duration)}
              <button
                type="button"
                onClick={() =>
                  setFilters((f) => ({ ...f, duration: 'Semua Durasi (0–1000 menit)' }))
                }
                aria-label="Hapus filter durasi"
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.year !== 'Semua Tahun' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 border border-white/10 px-3 py-1 text-xs font-medium text-zinc-200">
              Tahun: {filters.year}
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, year: 'Semua Tahun' }))}
                aria-label="Hapus filter tahun"
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={() => setFilters({ ...DEFAULT_EXPLORE_FILTERS })}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 ml-1"
          >
            Reset filter
          </button>
        </div>
      )}

      {/* Grid Poster Vertikal: 3 Kolom Mobile, 4–6 Kolom Desktop (Zoom Kartu Utuh ala IDLIX) */}
      {loading ? (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-4 md:grid-cols-5 lg:grid-cols-6 py-2">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="space-y-2 animate-pulse">
              <div className="aspect-[2/3] w-full rounded-xl bg-zinc-900" />
              <div className="h-3.5 w-4/5 rounded bg-zinc-900" />
              <div className="h-2.5 w-1/2 rounded bg-zinc-900/70" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-red-500/10 border border-red-400/30 p-8 text-center">
          <p className="text-sm font-semibold text-red-200">{error}</p>
        </div>
      ) : movies.length === 0 ? (
        <div className="rounded-2xl bg-[#111113] border border-white/10 p-12 text-center space-y-3">
          <Film className="mx-auto h-10 w-10 text-zinc-500" />
          <p className="text-sm sm:text-base font-bold text-zinc-200">
            Tidak ada film yang cocok dengan filter saat ini.
          </p>
          <p className="text-xs text-zinc-400">
            Coba longgarkan pilihan genre, durasi, atau tahun rilis.
          </p>
          <button
            type="button"
            onClick={() => setFilters({ ...DEFAULT_EXPLORE_FILTERS })}
            className="mt-2 inline-flex items-center rounded-full bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-bold text-white transition"
          >
            Tampilkan Semua Film
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-4 md:grid-cols-5 lg:grid-cols-6 py-2">
            {movies.map((movie) => (
              <button
                key={movie.tmdb_id}
                type="button"
                onClick={() => onOpenDetail(movie.tmdb_id)}
                className="group relative text-left focus:outline-none min-w-0 transition-transform duration-200 hover:scale-[1.04] hover:z-10"
              >
                <div className="relative overflow-hidden rounded-lg sm:rounded-xl bg-zinc-900">
                  <MoviePoster
                    posterPath={movie.poster_path}
                    title={movie.title}
                    releaseYear={movie.release_year}
                    className="rounded-lg sm:rounded-xl"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <span className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 inline-flex items-center gap-0.5 sm:gap-1 rounded-md bg-black/80 backdrop-blur-md px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-amber-300">
                    <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-amber-400 text-amber-400" />
                    {Number(movie.vote_average || 0).toFixed(1)}
                  </span>
                </div>

                <div className="mt-2 px-0.5">
                  <h3 className="text-xs sm:text-sm font-bold text-zinc-100 group-hover:text-blue-400 transition-colors line-clamp-1">
                    {movie.title}
                  </h3>
                  <div className="mt-0.5 flex items-center justify-between text-[10px] sm:text-xs text-zinc-500">
                    <span>{movie.release_year}</span>
                    <span>{movie.runtime} mnt</span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Tombol Muat Lebih Banyak */}
          {hasMore && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-7 py-3 text-sm font-bold text-white shadow-electric-sm transition active:scale-[0.98]"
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
