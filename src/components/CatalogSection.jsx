import React, { useState, useEffect, useRef } from 'react'
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Star,
  Clock,
  Film,
  X,
  LayoutGrid,
  GalleryHorizontalEnd,
} from 'lucide-react'
import { fetchMovies } from '../lib/api'
import MoviePoster from './MoviePoster'

const PAGE_SIZE = 24

export default function CatalogSection({ externalSearch = '', onOpenDetail }) {
  const [searchInput, setSearchInput] = useState(externalSearch)
  const [activeSearch, setActiveSearch] = useState(externalSearch)
  const [page, setPage] = useState(0)
  const [movies, setMovies] = useState([])
  const [total, setTotal] = useState(5305)
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('row')
  const rowRef = useRef(null)

  useEffect(() => {
    setSearchInput(externalSearch)
    setActiveSearch(externalSearch)
    setPage(0)
    if (externalSearch) setViewMode('grid')
  }, [externalSearch])

  useEffect(() => {
    let active = true
    async function loadCatalog() {
      setLoading(true)
      try {
        const data = await fetchMovies({
          limit: PAGE_SIZE,
          offset: page * PAGE_SIZE,
          search: activeSearch,
        })
        if (active) {
          setMovies(data.movies || [])
          setTotal(data.total ?? 0)
        }
      } catch {
        if (active) {
          setMovies([])
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadCatalog()
    return () => {
      active = false
    }
  }, [page, activeSearch])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setActiveSearch(searchInput.trim())
    setPage(0)
    if (searchInput.trim()) setViewMode('grid')
  }

  const scrollRow = (dir) => {
    if (!rowRef.current) return
    const delta = dir === 'left' ? -680 : 680
    rowRef.current.scrollBy({ left: delta, behavior: 'smooth' })
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <section id="eksplorasi" className="relative py-12 sm:py-16 px-4 sm:px-6 lg:px-8 scroll-mt-24">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header & Bar Pencarian */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#38bdf8]">
              <Film className="h-3.5 w-3.5" />
              Katalog Film Bebas Spoiler
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Eksplorasi Katalog 5.305 Film
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {activeSearch
                ? `Menampilkan ${total.toLocaleString('id-ID')} hasil untuk "${activeSearch}"`
                : `Rilis 1 Januari 2000 hingga 14 Oktober 2026 · Klik poster mana pun untuk melihat detail dan 5 film serupa.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari judul (mis. Interstellar, Avatar)..."
                className="w-full rounded-xl bg-[#111827] border border-white/10 pl-10 pr-9 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#3b82f6] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 transition"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('')
                    setActiveSearch('')
                    setPage(0)
                  }}
                  aria-label="Hapus filter judul"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>

            {/* Toggle Baris Horizontal / Grid */}
            <div className="flex items-center rounded-xl bg-[#111827] border border-white/10 p-1">
              <button
                type="button"
                onClick={() => setViewMode('row')}
                title="Tampilan Baris Scroll Horizontal"
                className={`rounded-lg p-2 transition ${
                  viewMode === 'row'
                    ? 'bg-[#2563eb] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <GalleryHorizontalEnd className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                title="Tampilan Grid Katalog"
                className={`rounded-lg p-2 transition ${
                  viewMode === 'grid'
                    ? 'bg-[#2563eb] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Konten Poster */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="space-y-2 animate-pulse">
                <div className="aspect-[2/3] w-full rounded-xl bg-white/10" />
                <div className="h-3.5 w-3/4 rounded bg-white/10" />
                <div className="h-3 w-1/2 rounded bg-white/5" />
              </div>
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="rounded-2xl bg-[#0d1426] border border-white/10 p-10 text-center">
            <p className="text-sm font-semibold text-slate-200">
              Tidak ada film yang cocok dengan pencarian &ldquo;{activeSearch}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchInput('')
                setActiveSearch('')
                setPage(0)
              }}
              className="mt-3 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-bold text-white hover:bg-[#3b82f6] transition"
            >
              Tampilkan Semua Katalog
            </button>
          </div>
        ) : viewMode === 'row' ? (
          <div className="relative group/row">
            {/* Tombol Panah Kiri */}
            <button
              type="button"
              onClick={() => scrollRow('left')}
              aria-label="Geser katalog ke kiri"
              className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-[#0a0f1d]/95 border border-white/15 text-white shadow-xl backdrop-blur-md opacity-90 hover:opacity-100 hover:border-[#38bdf8] hover:bg-[#2563eb] transition"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              ref={rowRef}
              className="flex gap-4 overflow-x-auto pb-3 pt-1 no-scrollbar snap-x snap-mandatory"
            >
              {movies.map((movie) => (
                <CatalogCard
                  key={movie.tmdb_id}
                  movie={movie}
                  onOpenDetail={onOpenDetail}
                  className="w-[155px] sm:w-[178px] shrink-0 snap-start"
                />
              ))}
            </div>

            {/* Tombol Panah Kanan */}
            <button
              type="button"
              onClick={() => scrollRow('right')}
              aria-label="Geser katalog ke kanan"
              className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-[#0a0f1d]/95 border border-white/15 text-white shadow-xl backdrop-blur-md opacity-90 hover:opacity-100 hover:border-[#38bdf8] hover:bg-[#2563eb] transition"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {movies.map((movie) => (
              <CatalogCard
                key={movie.tmdb_id}
                movie={movie}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {total > PAGE_SIZE && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <p className="text-xs text-slate-400">
              Halaman <strong className="text-white">{page + 1}</strong> dari{' '}
              <strong className="text-white">{totalPages}</strong> ({total.toLocaleString('id-ID')} film)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page === 0 || loading}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1 rounded-xl bg-[#111827] hover:bg-[#131c31] disabled:opacity-40 border border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-200 transition"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={page + 1 >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="inline-flex items-center gap-1 rounded-xl bg-[#2563eb]/20 hover:bg-[#2563eb] disabled:opacity-40 border border-[#3b82f6]/40 px-3.5 py-2 text-xs font-semibold text-[#38bdf8] hover:text-white transition"
              >
                Berikutnya
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

function CatalogCard({ movie, onOpenDetail, className = '' }) {
  return (
    <button
      type="button"
      onClick={() => onOpenDetail(movie.tmdb_id)}
      className={`group text-left rounded-2xl bg-[#111827]/75 hover:bg-[#131c31] border border-white/10 hover:border-[#3b82f6]/50 p-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-electric-sm ${className}`}
    >
      <div className="relative">
        <MoviePoster
          posterPath={movie.poster_path}
          title={movie.title}
          releaseYear={movie.release_year}
          imgClassName="group-hover:scale-105"
        />
        <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-lg bg-[#060913]/85 backdrop-blur-md border border-white/10 px-2 py-0.5 text-[11px] font-bold text-amber-300">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          {Number(movie.vote_average || 0).toFixed(1)}
        </span>
      </div>

      <div className="mt-2.5 px-1 pb-1">
        <h3 className="truncate text-xs sm:text-sm font-bold text-white group-hover:text-[#38bdf8] transition">
          {movie.title}
        </h3>
        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
          <span>{movie.release_year}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 text-[#38bdf8]" />
            {movie.runtime} mnt
          </span>
        </div>
      </div>
    </button>
  )
}
