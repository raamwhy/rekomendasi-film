import React, { useState, useEffect, useRef } from 'react'
import { Film, Search, Star, X, Loader2 } from 'lucide-react'
import { fetchMovies } from '../lib/api'
import MoviePoster from './MoviePoster'

export default function Navbar({ onQuickSearchSubmit, onSelectMovie, totalMovies = 5305 }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const boxRef = useRef(null)

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      setSearching(false)
      return
    }
    let active = true
    setSearching(true)
    const timer = setTimeout(async () => {
      try {
        const data = await fetchMovies({ limit: 5, offset: 0, search: trimmed })
        if (active) {
          setResults(data.movies || [])
          setDropdownOpen(true)
        }
      } catch {
        if (active) setResults([])
      } finally {
        if (active) setSearching(false)
      }
    }, 280)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  useEffect(() => {
    const handleOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    setDropdownOpen(false)
    onQuickSearchSubmit(query.trim())
    const el = document.getElementById('eksplorasi')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <header className="fixed top-3 left-0 right-0 z-40 px-3 sm:px-6 pointer-events-none">
      <div className="mx-auto max-w-6xl pointer-events-auto">
        <nav className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 rounded-2xl sm:rounded-full bg-[#0a0f1d]/85 backdrop-blur-xl border border-white/10 px-3.5 sm:px-5 py-2.5 shadow-[0_12px_40px_-10px_rgba(0,0,0,0.85)]">
          {/* Logo Aplikasi */}
          <a
            href="#beranda"
            className="flex items-center gap-2.5 group shrink-0"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] to-[#38bdf8] text-white shadow-electric-sm transition-transform duration-300 group-hover:scale-105">
              <Film className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm sm:text-base font-extrabold tracking-tight text-white">
                Cine<span className="text-[#38bdf8]">Mood</span>
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-slate-400">
                {totalMovies.toLocaleString('id-ID')} Film · CBF &amp; RAG
              </span>
            </div>
          </a>

          {/* Navigasi Ringkas (Tanpa Login/Account/TV/Games) */}
          <div className="hidden md:flex items-center gap-1 rounded-full bg-white/[0.04] p-1 border border-white/5">
            <a
              href="#beranda"
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-blue-600/20 hover:text-[#38bdf8]"
            >
              Beranda
            </a>
            <a
              href="#rekomendasi"
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-blue-600/20 hover:text-[#38bdf8]"
            >
              Rekomendasi Mood
            </a>
            <a
              href="#eksplorasi"
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-blue-600/20 hover:text-[#38bdf8]"
            >
              Eksplorasi
            </a>
          </div>

          {/* Pencarian Judul Cepat */}
          <div ref={boxRef} className="relative flex-1 min-w-[160px] max-w-xs sm:max-w-[270px]">
            <form onSubmit={handleSubmit} className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => results.length > 0 && setDropdownOpen(true)}
                placeholder="Cari judul film..."
                aria-label="Cari judul film cepat"
                className="w-full rounded-full bg-[#111827]/90 border border-white/10 pl-8.5 pr-8 py-1.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-400 focus:border-[#3b82f6] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 transition"
                style={{ paddingLeft: '2.1rem' }}
              />
              {searching ? (
                <Loader2 className="absolute right-2.5 h-3.5 w-3.5 animate-spin text-[#38bdf8]" />
              ) : query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setResults([])
                    setDropdownOpen(false)
                    onQuickSearchSubmit('')
                  }}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </form>

            {/* Dropdown Hasil Cepat */}
            {dropdownOpen && query.trim().length >= 2 && (
              <div className="absolute right-0 mt-2 w-full sm:w-80 overflow-hidden rounded-2xl bg-[#0d1426]/95 backdrop-blur-xl border border-white/10 shadow-2xl">
                {results.length === 0 && !searching ? (
                  <p className="px-4 py-3 text-xs text-slate-400">
                    Judul &ldquo;{query}&rdquo; tidak ditemukan di korpus 5.305 film.
                  </p>
                ) : (
                  <div className="divide-y divide-white/5">
                    {results.map((movie) => (
                      <button
                        key={movie.tmdb_id}
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false)
                          onSelectMovie(movie.tmdb_id)
                        }}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-blue-600/15"
                      >
                        <div className="w-9 shrink-0">
                          <MoviePoster
                            posterPath={movie.poster_path}
                            title={movie.title}
                            releaseYear={movie.release_year}
                            size="w185"
                            className="rounded-md"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-white">
                            {movie.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                            <span>{movie.release_year}</span>
                            <span>·</span>
                            <span>{movie.runtime} mnt</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-0.5 text-amber-400">
                              <Star className="h-3 w-3 fill-amber-400" />
                              {Number(movie.vote_average || 0).toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="w-full bg-blue-600/15 px-3 py-2 text-center text-[11px] font-semibold text-[#38bdf8] hover:bg-blue-600/25 transition"
                    >
                      Lihat semua hasil di Eksplorasi →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Link cepat mobile di bawah pill */}
        <div className="mt-2 flex md:hidden items-center justify-center gap-2">
          {[
            { href: '#beranda', label: 'Beranda' },
            { href: '#rekomendasi', label: 'Rekomendasi Mood' },
            { href: '#eksplorasi', label: 'Eksplorasi' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full bg-[#0a0f1d]/80 backdrop-blur-md border border-white/10 px-3 py-1 text-[11px] font-semibold text-slate-200 hover:border-blue-500/50 hover:text-[#38bdf8]"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </header>
  )
}
