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

  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      setResults([])
      setSearching(false)
    }
  }, [isOpen])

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
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-md p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Cari Film"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-xl max-h-[85dvh] md:max-h-[84vh] flex flex-col overflow-hidden rounded-t-2xl md:rounded-3xl bg-[#0e0e10] border-t md:border border-white/10 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.98)] pb-[env(safe-area-inset-bottom)] md:pb-0"
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#111113] px-5 sm:px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Search className="h-4 w-4 text-blue-400" />
            <h2 className="text-base sm:text-lg font-extrabold text-white">Cari Film</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Input Auto-Focus (minimal 16px text-base di mobile anti-zoom iOS Safari) */}
        <div className="border-b border-white/10 bg-[#0b0b0d] px-5 sm:px-6 py-3.5">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400" />
            <input
              ref={inputRef}
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul film..."
              aria-label="Cari judul film"
              className="w-full rounded-full bg-zinc-900 border border-white/10 pl-10 pr-9 py-2.5 text-base md:text-sm text-white placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 transition"
            />
            {searching ? (
              <Loader2 className="absolute right-3.5 h-4 w-4 animate-spin text-blue-400" />
            ) : query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  inputRef.current?.focus()
                }}
                aria-label="Hapus kata kunci"
                className="absolute right-3.5 text-zinc-400 hover:text-white transition"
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
                <Flame className="h-4 w-4 text-blue-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  10 Film Populer Teratas
                </h3>
              </div>

              {loadingPopular ? (
                <div className="space-y-2.5 animate-pulse">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-xl bg-zinc-900/60 p-2.5">
                      <div className="h-7 w-7 rounded-full bg-zinc-800" />
                      <div className="h-12 w-8 rounded-md bg-zinc-800" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-3/5 rounded bg-zinc-800" />
                        <div className="h-3 w-1/3 rounded bg-zinc-900" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-1">
                  {popularMovies.slice(0, 10).map((movie, idx) => {
                    const rank = idx + 1
                    const isFirst = rank === 1
                    return (
                      <button
                        key={movie.tmdb_id}
                        type="button"
                        onClick={() => handlePickMovie(movie.tmdb_id)}
                        className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-white/[0.08] transition-colors"
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                            isFirst
                              ? 'bg-blue-600 text-white'
                              : 'bg-zinc-800 text-zinc-300'
                          }`}
                        >
                          #{rank}
                        </span>

                        <div className="w-9 shrink-0 overflow-hidden rounded-md">
                          <MoviePoster
                            posterPath={movie.poster_path}
                            title={movie.title}
                            releaseYear={movie.release_year}
                            size="w185"
                            className="rounded-md"
                            imgClassName="group-hover:scale-105"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-zinc-100 group-hover:text-blue-400 transition-colors">
                            {movie.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500">
                            <span>{movie.release_year}</span>
                            <span>·</span>
                            <span>{movie.runtime} mnt</span>
                          </div>
                        </div>

                        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-zinc-900 border border-white/10 px-2.5 py-1 text-xs font-bold text-amber-300">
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
            <div className="py-10 text-center text-xs text-zinc-400">
              Mencari film &ldquo;{trimmed}&rdquo;...
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-sm font-semibold text-zinc-200">
                Film &ldquo;{trimmed}&rdquo; tidak ditemukan
              </p>
              <p className="text-xs text-zinc-500">
                Coba gunakan judul asli film dalam Bahasa Inggris atau ejaan lain.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((movie) => (
                <button
                  key={movie.tmdb_id}
                  type="button"
                  onClick={() => handlePickMovie(movie.tmdb_id)}
                  className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-white/[0.08] transition-colors"
                >
                  <div className="w-10 shrink-0 overflow-hidden rounded-md">
                    <MoviePoster
                      posterPath={movie.poster_path}
                      title={movie.title}
                      releaseYear={movie.release_year}
                      size="w185"
                      className="rounded-md"
                      imgClassName="group-hover:scale-105"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-zinc-100 group-hover:text-blue-400 transition-colors">
                      {movie.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500">
                      <span>{movie.release_year}</span>
                      <span>·</span>
                      <span>{movie.runtime} mnt</span>
                    </div>
                  </div>

                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-zinc-900 border border-white/10 px-2.5 py-1 text-xs font-bold text-amber-300">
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
