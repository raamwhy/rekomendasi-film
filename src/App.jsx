import React, { useState, useEffect, useCallback } from 'react'
import { FALLBACK_METADATA, fetchMetadata } from './lib/api'
import Navbar from './components/Navbar'
import SearchModal from './components/SearchModal'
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
  const [searchOpen, setSearchOpen] = useState(false)
  const [exploreFilterOpen, setExploreFilterOpen] = useState(false)
  const [selectedMovieId, setSelectedMovieId] = useState(null)

  const [chatOpen, setChatOpen] = useState(false)
  const [pendingMovieToDiscuss, setPendingMovieToDiscuss] = useState(null)
  const hasOpenModal = Boolean(selectedMovieId) || searchOpen || exploreFilterOpen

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

  const handleExploreWithSort = useCallback(
    (sortKey) => {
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
    <div className="min-h-screen bg-black text-white flex flex-col pb-16 md:pb-0">
      {/* Navbar Desktop & Mobile */}
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* Konten 3 Halaman Terpisah */}
      <main className="flex-1 bg-black">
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
            onOpenDetail={handleOpenDetail}
            onFilterModalChange={setExploreFilterOpen}
          />
        )}
      </main>

      {/* Footer Menyatu Mulus dengan Latar Hitam Murni (tanpa garis pemisah) */}
      <footer className="bg-black py-7">
        <div className="mx-auto w-[94%] max-w-7xl px-2 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-brand font-bold text-2xl tracking-tight leading-none text-[#3b82f6]">
            MoviMood
          </span>
          <p className="text-xs text-zinc-500">© 2026 MoviMood</p>
        </div>
      </footer>

      {/* Modal Pencarian Melayang ala IDLIX */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectMovie={handleOpenDetail}
      />

      {/* Modal Detail Film & Film Serupa */}
      <MovieDetailModal
        tmdbId={selectedMovieId}
        onClose={handleCloseDetail}
        onSelectMovie={handleOpenDetail}
        onDiscussMovie={handleDiscussFromDetail}
      />

      {/* Floating Chatbot MoviMood Buddy (tombol disembunyikan saat modal terbuka) */}
      <ChatbotWidget
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        pendingMovieToDiscuss={pendingMovieToDiscuss}
        onClearPendingMovie={handleClearPendingMovie}
        hideFloatingButton={hasOpenModal}
      />
    </div>
  )
}
