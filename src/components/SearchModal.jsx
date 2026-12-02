import React, { useState, useEffect, useRef } from 'react'
import { Search, X, Star, Loader2, Flame } from 'lucide-react'
import { fetchMovies } from '../lib/api'
import MoviePoster from './MoviePoster'

export default function SearchModal({ isOpen, onClose, onSelectMovie }) {
  const [query, setQuery] = useState('')
  const [popularMovies, setPopularMovies] = useState([])
  const [loadingPopular, setLoadingPopular] = useState(false)
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const inputRef = useRef(null)

  // Muat Top 10 Film Populer saat modal pertama kali dibuka
  useEffect(() => {
    if (!isOpen) return
    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 30)

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'

    let active = true
    if (popularMovies.length === 0) {
      setLoadingPopular(true)
      fetchMovies({ sort_by: 'popular', limit: 10, offset: 0 })
        .then((res) => {
          if (active) setPopularMovies(res.movies || [])
        })
        .catch(() => {
          if (active) setPopularMovies([])
        })
        .finally(() => {
          if (active) setLoadingPopular(false)
        })
    }

    return () => {
      active = false
      clearTimeout(timer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose, popularMovies.length])

  // Reset input saat modal ditutup
  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      setResults([])
      setSearching(false)
    }
  }, [isOpen])

  // Live search saat pengguna mengetik
  useEffect(() => {
    if (!isOpen) return
    const trimmed = query.trim()
    if (!trimmed) {
      setResults([])
      setSearching(false)
      return
    }
    let active = true
    setSearching(true)
    const timer = setTimeout(async () => {
      try {
        const res = await fetchMovies({ limit: 12, offset: 0, search: trimmed })
        if (active) setResults(res.movies || [])
      } catch {
        if (active) setResults([])
      } finally {
        if (active) setSearching(false)
      }
    }, 240)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query, isOpen])

  if (!isOpen) return null

  const trimmed = query.trim()

  const handlePickMovie = (tmdbId) => {
    onClose()
    onSelectMovie(tmdbId)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6 pt-12 sm:pt-6"
      role="dialog"
      aria-modal="true"
      aria-label="Cari Film"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[84vh] flex flex-col overflow-hidden rounded-3xl bg-[#0b1222] border border-white/15 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.95)]"
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0d162a] px-5 sm:px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Search className="h-4 w-4 text-[#38bdf8]" />
            <h2 className="text-base sm:text-lg font-extrabold text-white">Cari Film</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-slate-300 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Input Auto-Focus */}
        <div className="border-b border-white/10 bg-[#09101f] px-5 sm:px-6 py-3.5">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul film..."
              aria-label="Cari judul film"
              className="w-full rounded-xl bg-[#111827] border border-white/15 pl-10 pr-9 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#3b82f6] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 transition"
            />
            {searching ? (
              <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-[#38bdf8]" />
            ) : query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  inputRef.current?.focus()
                }}
                aria-label="Hapus kata kunci"
                className="absolute right-3 text-slate-400 hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Daftar Hasil / Top 10 Populer */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4">
          {!trimmed ? (
            <div>
              <div className="mb-3 flex items-center gap-2 px-1">
                <Flame className="h-4 w-4 text-[#38bdf8]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  10 Film Populer Teratas
                </h3>
              </div>

              {loadingPopular ? (
                <div className="space-y-2.5 animate-pulse">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-2.5">
                      <div className="h-7 w-7 rounded-full bg-white/10" />
                      <div className="h-12 w-8 rounded-md bg-white/10" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-3/5 rounded bg-white/10" />
                        <div className="h-3 w-1/3 rounded bg-white/5" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {popularMovies.slice(0, 10).map((movie, idx) => {
                    const rank = idx + 1
                    const isFirst = rank === 1
                    return (
                      <button
                        key={movie.tmdb_id}
                        type="button"
                        onClick={() => handlePickMovie(movie.tmdb_id)}
                        className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-blue-600/15 border border-transparent hover:border-blue-500/25 transition"
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                            isFirst
                              ? 'bg-[#2563eb] text-white shadow-electric-sm ring-2 ring-[#38bdf8]/40'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          #{rank}
                        </span>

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
                          <p className="truncate text-sm font-bold text-slate-100 group-hover:text-[#38bdf8] transition">
                            {movie.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                            <span>{movie.release_year}</span>
                            <span>·</span>
                            <span>{movie.runtime} mnt</span>
                          </div>
                        </div>

                        <span className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white/[0.05] border border-white/10 px-2 py-1 text-xs font-bold text-amber-300">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {Number(movie.vote_average || 0).toFixed(1)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          ) : searching && results.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Mencari film &ldquo;{trimmed}&rdquo;...
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-sm font-semibold text-slate-200">
                Film &ldquo;{trimmed}&rdquo; tidak ditemukan
              </p>
              <p className="text-xs text-slate-400">
                Coba gunakan judul asli film dalam Bahasa Inggris atau ejaan lain.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {results.map((movie) => (
                <button
                  key={movie.tmdb_id}
                  type="button"
                  onClick={() => handlePickMovie(movie.tmdb_id)}
                  className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-blue-600/15 border border-transparent hover:border-blue-500/25 transition"
                >
                  <div className="w-10 shrink-0">
                    <MoviePoster
                      posterPath={movie.poster_path}
                      title={movie.title}
                      releaseYear={movie.release_year}
                      size="w185"
                      className="rounded-md"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-100 group-hover:text-[#38bdf8] transition">
                      {movie.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                      <span>{movie.release_year}</span>
                      <span>·</span>
                      <span>{movie.runtime} mnt</span>
                    </div>
                  </div>

                  <span className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white/[0.05] border border-white/10 px-2 py-1 text-xs font-bold text-amber-300">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {Number(movie.vote_average || 0).toFixed(1)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
