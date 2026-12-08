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
      {/* TOP NAVBAR: Transparan di scrollY===0, kapsul bulat penuh hitam buram saat di-scroll */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled || mobileMenuOpen ? 'pt-3' : 'pt-0'
        }`}
      >
        <div
          className={`mx-auto w-[94%] max-w-7xl transition-all duration-300 ${
            scrolled || mobileMenuOpen
              ? 'rounded-full bg-black/80 backdrop-blur-md border border-white/10 shadow-[0_14px_45px_-12px_rgba(0,0,0,0.95)] px-5 sm:px-6 py-2.5'
              : 'rounded-full bg-transparent border border-transparent px-4 sm:px-6 py-4'
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            {/* KIRI: Logo MoviMood (Oswald Bold mixed-case, full biru elektrik) + 3 Menu Rata Kiri */}
            <div className="flex items-center gap-6 lg:gap-8 min-w-0">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="shrink-0 text-left group focus:outline-none"
                aria-label="Beranda MoviMood"
              >
                <span className="block font-brand font-bold text-[28px] sm:text-[32px] tracking-tight leading-none text-[#3b82f6] group-hover:text-blue-400 transition-colors">
                  MoviMood
                </span>
              </button>

              {/* Desktop Menu dengan ikon di sebelah kiri teks (menyamai mobile) */}
              <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon
                  const isActive = activePage === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors duration-200 ${
                        isActive
                          ? 'bg-blue-600/20 text-blue-400'
                          : 'text-zinc-300 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* KANAN DESKTOP: Ikon Search Saja */}
            <div className="hidden md:flex items-center">
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Cari film"
                title="Cari Film"
                className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-200 hover:bg-white/15 hover:text-white transition-colors"
              >
                <Search className="h-[18px] w-[18px]" />
              </button>
            </div>

            {/* KANAN MOBILE: Ikon Search + Tombol Menu */}
            <div className="flex md:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onOpenSearch()
                }}
                aria-label="Cari film"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/15 text-zinc-200 transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Buka menu navigasi"
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                  mobileMenuOpen
                    ? 'bg-blue-600/20 text-blue-400'
                    : 'bg-white/[0.06] hover:bg-white/15 text-zinc-200'
                }`}
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer terpisah di bawah kapsul agar top bar tetap bulat penuh */}
        {mobileMenuOpen && (
          <div className="mx-auto mt-2 w-[94%] max-w-7xl md:hidden rounded-2xl bg-[#0e0e10]/95 backdrop-blur-md border border-white/10 p-3 shadow-2xl space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activePage === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-600/20 text-blue-400'
                      : 'text-zinc-300 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>
        )}
      </header>

      {/* MOBILE FIXED BOTTOM NAVIGATION BAR (Hitam Netral) */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-black/95 backdrop-blur-xl border-t border-white/10 px-2 pb-[env(safe-area-inset-bottom)]"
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
                className={`relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 transition-colors ${
                  isActive ? 'text-blue-500' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-10 rounded-full bg-blue-500" />
                )}
                <Icon className="h-5 w-5" />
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
