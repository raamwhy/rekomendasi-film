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
    <div className="min-h-screen bg-[#060913] text-[#f8fafc] flex flex-col pb-16 md:pb-0">
      {/* Navbar Desktop & Mobile */}
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        onOpenSearch={() => setSearchOpen(true)}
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
            onOpenDetail={handleOpenDetail}
          />
        )}
      </main>

      {/* Footer Super Minimalis (Teks Logo MoviMood + Copyright saja) */}
      <footer className="border-t border-white/10 bg-[#080d1a] py-6 px-4 sm:px-8">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-brand text-2xl tracking-wider leading-none text-[#3b82f6]">
            MoviMood
          </span>
          <p className="text-xs text-slate-500">© 2026 MoviMood</p>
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

      {/* Floating Chatbot MoviMood Buddy */}
      <ChatbotWidget
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        pendingMovieToDiscuss={pendingMovieToDiscuss}
        onClearPendingMovie={handleClearPendingMovie}
      />
    </div>
  )
}
