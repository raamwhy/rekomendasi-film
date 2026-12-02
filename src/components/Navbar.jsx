import React, { useState, useEffect, useRef } from 'react'
import {
  Film,
  Search,
  Star,
  X,
  Loader2,
  Home,
  SlidersHorizontal,
  Compass,
  Menu,
} from 'lucide-react'
import { fetchMovies } from '../lib/api'
import MoviePoster from './MoviePoster'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'mood', label: 'Mood Recommendation', icon: SlidersHorizontal },
  { id: 'explore', label: 'Explore', icon: Compass },
]

export default function Navbar({
  activePage,
  onNavigate,
  onQuickSearchSubmit,
  onSelectMovie,
}) {
  const [scrolled, setScrolled] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const desktopSearchRef = useRef(null)
  const mobileSearchRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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
        const data = await fetchMovies({ limit: 6, offset: 0, search: trimmed })
        if (active) {
          setResults(data.movies || [])
          setDropdownOpen(true)
        }
      } catch {
        if (active) setResults([])
      } finally {
        if (active) setSearching(false)
      }
    }, 260)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  useEffect(() => {
    const handleOutside = (e) => {
      const inDesktop = desktopSearchRef.current && desktopSearchRef.current.contains(e.target)
      const inMobile = mobileSearchRef.current && mobileSearchRef.current.contains(e.target)
      if (!inDesktop && !inMobile) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = query.trim()
    setDropdownOpen(false)
    setMobileSearchOpen(false)
    setMobileMenuOpen(false)
    onQuickSearchSubmit(trimmed)
  }

  const handleClearSearch = () => {
    setQuery('')
    setResults([])
    setDropdownOpen(false)
    onQuickSearchSubmit('')
  }

  const handleNavClick = (pageId) => {
    setMobileMenuOpen(false)
    setMobileSearchOpen(false)
    setDropdownOpen(false)
    onNavigate(pageId)
  }

  return (
    <>
      {/* TOP NAVBAR: Transparan penuh di scrollY===0, gelap melayang saat discroll */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled || mobileSearchOpen || mobileMenuOpen
            ? 'px-3 sm:px-6 pt-2.5'
            : 'px-0 pt-0'
        }`}
      >
        <div
          className={`mx-auto transition-all duration-300 ${
            scrolled || mobileSearchOpen || mobileMenuOpen
              ? 'max-w-7xl rounded-2xl bg-[#0a0f1d]/90 backdrop-blur-md border border-white/10 shadow-[0_14px_45px_-12px_rgba(0,0,0,0.9)] px-4 sm:px-6 py-2.5'
              : 'max-w-7xl bg-transparent border border-transparent px-4 sm:px-8 py-4'
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            {/* KIRI: Logo + 3 Menu Rata Kiri (Desktop) */}
            <div className="flex items-center gap-6 lg:gap-8 min-w-0">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="flex items-center gap-2.5 group shrink-0 text-left"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb] to-[#38bdf8] text-white shadow-electric-sm transition-transform duration-300 group-hover:scale-105">
                  <Film className="h-4 w-4" />
                </div>
                <span className="text-lg font-extrabold tracking-tight text-white">
                  Cine<span className="text-[#38bdf8]">Mood</span>
                </span>
              </button>

              {/* Desktop Menu (rata kiri tepat di sebelah logo; hanya menu aktif yang punya pill biru) */}
              <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const isActive = activePage === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                          : 'text-slate-300 hover:text-white border border-transparent'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* KANAN DESKTOP: Hanya Search (100% tanpa Login/Account/Toggle Tema) */}
            <div ref={desktopSearchRef} className="hidden md:block relative w-64 lg:w-72 shrink-0">
              <form onSubmit={handleSubmit} className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => results.length > 0 && setDropdownOpen(true)}
                  placeholder="Cari judul film..."
                  aria-label="Cari judul film"
                  className="w-full rounded-full bg-[#111827]/80 border border-white/10 pl-10 pr-8 py-2 text-sm text-white placeholder:text-slate-400 focus:border-[#3b82f6] focus:bg-[#0d1426] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 transition"
                />
                {searching ? (
                  <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-[#38bdf8]" />
                ) : query ? (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Hapus pencarian"
                    className="absolute right-3 text-slate-400 hover:text-white transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </form>

              {dropdownOpen && query.trim().length >= 2 && (
                <SearchDropdown
                  query={query}
                  results={results}
                  searching={searching}
                  onSelectMovie={(id) => {
                    setDropdownOpen(false)
                    onSelectMovie(id)
                  }}
                  onSubmitAll={handleSubmit}
                />
              )}
            </div>

            {/* KANAN MOBILE: Tombol Search + Tombol Menu */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen((v) => !v)
                  setMobileMenuOpen(false)
                }}
                aria-label="Cari judul film"
                className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                  mobileSearchOpen
                    ? 'bg-blue-600/20 border-blue-500/40 text-blue-400'
                    : 'bg-white/[0.06] border-white/10 text-slate-200'
                }`}
              >
                {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen((v) => !v)
                  setMobileSearchOpen(false)
                }}
                aria-label="Buka menu navigasi"
                className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                  mobileMenuOpen
                    ? 'bg-blue-600/20 border-blue-500/40 text-blue-400'
                    : 'bg-white/[0.06] border-white/10 text-slate-200'
                }`}
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar Drawer */}
          {mobileSearchOpen && (
            <div ref={mobileSearchRef} className="mt-3 pt-3 border-t border-white/10 md:hidden relative">
              <form onSubmit={handleSubmit} className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => results.length > 0 && setDropdownOpen(true)}
                  placeholder="Cari judul film..."
                  aria-label="Cari judul film"
                  className="w-full rounded-xl bg-[#060913] border border-white/15 pl-10 pr-9 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#3b82f6] focus:outline-none"
                />
                {searching ? (
                  <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-[#38bdf8]" />
                ) : query ? (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Hapus pencarian"
                    className="absolute right-3 text-slate-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </form>

              {dropdownOpen && query.trim().length >= 2 && (
                <SearchDropdown
                  query={query}
                  results={results}
                  searching={searching}
                  onSelectMovie={(id) => {
                    setDropdownOpen(false)
                    setMobileSearchOpen(false)
                    onSelectMovie(id)
                  }}
                  onSubmitAll={handleSubmit}
                />
              )}
            </div>
          )}

          {/* Mobile Menu Drawer */}
          {mobileMenuOpen && (
            <div className="mt-3 pt-3 border-t border-white/10 md:hidden space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = activePage === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                        : 'text-slate-300 hover:bg-white/[0.05] hover:text-white border border-transparent'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                )
              })}
              <p className="px-3.5 pt-2 text-[11px] text-slate-400">
                5.305 film pilihan tahun 2000–2026 · Akses langsung tanpa akun
              </p>
            </div>
          )}
        </div>
      </header>

      {/* MOBILE FIXED BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#070c18]/95 backdrop-blur-xl border-t border-white/10 px-2 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 transition ${
                  isActive ? 'text-[#3b82f6]' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-10 rounded-full bg-gradient-to-r from-[#2563eb] to-[#38bdf8]" />
                )}
                <Icon className={`h-5 w-5 ${isActive ? 'text-[#38bdf8]' : ''}`} />
                <span className="text-[10.5px] font-semibold leading-tight text-center truncate max-w-full">
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}

function SearchDropdown({ query, results, searching, onSelectMovie, onSubmitAll }) {
  return (
    <div className="absolute right-0 left-0 md:left-auto md:w-80 mt-2 overflow-hidden rounded-2xl bg-[#0b1222]/95 backdrop-blur-xl border border-white/15 shadow-2xl z-50">
      {results.length === 0 && !searching ? (
        <p className="px-4 py-3.5 text-xs text-slate-400">
          Judul &ldquo;{query}&rdquo; tidak ditemukan di katalog film.
        </p>
      ) : (
        <div className="divide-y divide-white/5">
          {results.map((movie) => (
            <button
              key={movie.tmdb_id}
              type="button"
              onClick={() => onSelectMovie(movie.tmdb_id)}
              className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-blue-600/15"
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
                <p className="truncate text-xs font-semibold text-white">{movie.title}</p>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                  <span>{movie.release_year}</span>
                  <span>·</span>
                  <span>{movie.runtime} mnt</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold">
                    <Star className="h-3 w-3 fill-amber-400" />
                    {Number(movie.vote_average || 0).toFixed(1)}
                  </span>
                </div>
              </div>
            </button>
          ))}
          <button
            type="button"
            onClick={onSubmitAll}
            className="w-full bg-blue-600/15 px-3.5 py-2.5 text-center text-xs font-semibold text-[#38bdf8] hover:bg-blue-600/25 transition"
          >
            Lihat semua hasil di Explore →
          </button>
        </div>
      )}
    </div>
  )
}
