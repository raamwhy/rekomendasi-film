import React, { useState, useEffect, useCallback } from 'react'
import { Film } from 'lucide-react'
import { FALLBACK_METADATA, fetchMetadata } from './lib/api'
import Navbar from './components/Navbar'
import HomePage from './components/HomePage'
import MoodRecommendationPage from './components/MoodRecommendationPage'
import ExplorePage from './components/ExplorePage'
import MovieDetailModal from './components/MovieDetailModal'
import ChatbotWidget from './components/ChatbotWidget'

function getPageFromPath(pathname) {
  const clean = String(pathname || '/').replace(/\/+$/, '').toLowerCase()
  if (clean === '/mood' || clean === '/mood-recommendation') return 'mood'
  if (clean === '/explore') return 'explore'
  return 'home'
}

function getPathFromPage(page) {
  if (page === 'mood') return '/mood'
  if (page === 'explore') return '/explore'
  return '/'
}

export default function App() {
  const [activePage, setActivePage] = useState(() => getPageFromPath(window.location.pathname))
  const [metadata, setMetadata] = useState(FALLBACK_METADATA)
  const [exploreSort, setExploreSort] = useState('latest')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMovieId, setSelectedMovieId] = useState(null)

  const [chatOpen, setChatOpen] = useState(false)
  const [pendingMovieToDiscuss, setPendingMovieToDiscuss] = useState(null)

  // Muat metadata parameter Mood & Tujuan dari API
  useEffect(() => {
    let active = true
    fetchMetadata()
      .then((res) => {
        if (active && res && res.mood_goal_mapping) {
          setMetadata(res)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  // Sinkronkan tombol Back/Forward browser
  useEffect(() => {
    const onPopState = () => {
      setActivePage(getPageFromPath(window.location.pathname))
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigateTo = useCallback((page) => {
    setActivePage(page)
    const nextPath = getPathFromPage(page)
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const handleQuickSearchSubmit = useCallback(
    (q) => {
      setSearchQuery(q)
      if (q) {
        setExploreSort('latest')
        navigateTo('explore')
      }
    },
    [navigateTo]
  )

  const handleExploreWithSort = useCallback(
    (sortKey) => {
      setSearchQuery('')
      setExploreSort(sortKey || 'latest')
      navigateTo('explore')
    },
    [navigateTo]
  )

  const handleOpenDetail = useCallback((tmdbId) => {
    setSelectedMovieId(tmdbId)
  }, [])

  const handleCloseDetail = useCallback(() => {
    setSelectedMovieId(null)
  }, [])

  const handleDiscussFromDetail = useCallback((movieTitle) => {
    setSelectedMovieId(null)
    setPendingMovieToDiscuss(movieTitle)
    setChatOpen(true)
  }, [])

  const handleClearPendingMovie = useCallback(() => {
    setPendingMovieToDiscuss(null)
  }, [])

  return (
    <div className="min-h-screen bg-[#060913] text-[#f8fafc] flex flex-col pb-16 md:pb-0">
      {/* Navbar Desktop & Mobile */}
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        onQuickSearchSubmit={handleQuickSearchSubmit}
        onSelectMovie={handleOpenDetail}
      />

      {/* Konten 3 Halaman Terpisah */}
      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            onOpenDetail={handleOpenDetail}
            onGoToMood={() => navigateTo('mood')}
            onExploreWithSort={handleExploreWithSort}
          />
        )}

        {activePage === 'mood' && (
          <MoodRecommendationPage
            metadata={metadata}
            onOpenDetail={handleOpenDetail}
          />
        )}

        {activePage === 'explore' && (
          <ExplorePage
            initialSort={exploreSort}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            onOpenDetail={handleOpenDetail}
          />
        )}
      </main>

      {/* Footer Bersih Tanpa Istilah Teknis */}
      <footer className="border-t border-white/10 bg-[#080d1a] py-7 px-4 sm:px-8">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563eb] to-[#38bdf8] text-white">
              <Film className="h-3.5 w-3.5" />
            </div>
            <p className="font-semibold text-slate-200">
              CineMood — Rekomendasi Film &amp; Asisten Diskusi Alur
            </p>
          </div>
          <p className="text-[11px] text-slate-500">
            5.305 film pilihan tahun 2000–2026 · Akses langsung tanpa akun
          </p>
        </div>
      </footer>

      {/* Modal Detail Film & 5 Film Serupa */}
      <MovieDetailModal
        tmdbId={selectedMovieId}
        onClose={handleCloseDetail}
        onSelectMovie={handleOpenDetail}
        onDiscussMovie={handleDiscussFromDetail}
      />

      {/* Floating Chatbot AI Movie Buddy */}
      <ChatbotWidget
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        pendingMovieToDiscuss={pendingMovieToDiscuss}
        onClearPendingMovie={handleClearPendingMovie}
      />
    </div>
  )
}
