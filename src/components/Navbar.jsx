import React, { useState, useEffect } from 'react'
import {
  Search,
  X,
  Home,
  SlidersHorizontal,
  Compass,
  Menu,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'mood', label: 'Mood Recommendation', icon: SlidersHorizontal },
  { id: 'explore', label: 'Explore', icon: Compass },
]

export default function Navbar({
  activePage,
  onNavigate,
  onOpenSearch,
}) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleNavClick = (pageId) => {
    setMobileMenuOpen(false)
    onNavigate(pageId)
  }

  return (
    <>
      {/* TOP NAVBAR: Transparan penuh saat di atas, berubah gelap melayang saat di-scroll */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled || mobileMenuOpen ? 'px-3 sm:px-6 pt-2.5' : 'px-0 pt-0'
        }`}
      >
        <div
          className={`mx-auto transition-all duration-300 ${
            scrolled || mobileMenuOpen
              ? 'max-w-7xl rounded-2xl bg-[#0a0f1d]/90 backdrop-blur-md border border-white/10 shadow-[0_14px_45px_-12px_rgba(0,0,0,0.9)] px-4 sm:px-6 py-2.5'
              : 'max-w-7xl bg-transparent border border-transparent px-4 sm:px-8 py-4'
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            {/* KIRI: Logo Teks MoviMood (Full Biru Elektrik, Tanpa Kotak Ikon) + 3 Menu Rata Kiri */}
            <div className="flex items-center gap-6 lg:gap-8 min-w-0">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="shrink-0 text-left group focus:outline-none"
                aria-label="Beranda MoviMood"
              >
                <span className="block font-brand text-3xl sm:text-[34px] tracking-wider leading-none text-[#3b82f6] group-hover:text-[#60a5fa] transition-colors drop-shadow-[0_2px_12px_rgba(37,99,235,0.45)]">
                  MoviMood
                </span>
              </button>

              {/* Desktop Menu (rata kiri tepat di kanan logo; hanya menu aktif yang punya pill biru) */}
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

            {/* KANAN DESKTOP: Ikon Search Saja (membuka Popup Modal Cari Film ala IDLIX) */}
            <div className="hidden md:flex items-center">
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Cari film"
                title="Cari Film"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] hover:bg-blue-600/25 border border-white/10 hover:border-blue-500/40 text-slate-200 hover:text-[#38bdf8] transition"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>

            {/* KANAN MOBILE: Ikon Search + Tombol Menu */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onOpenSearch()
                }}
                aria-label="Cari film"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] hover:bg-blue-600/25 border border-white/10 text-slate-200 transition"
              >
                <Search className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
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
