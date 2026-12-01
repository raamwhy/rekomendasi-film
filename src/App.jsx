import React, { useState, useEffect, useCallback } from 'react'
import { Film, ShieldCheck, Cpu } from 'lucide-react'
import {
  FALLBACK_METADATA,
  fetchMetadata,
  fetchMovies,
} from './lib/api'
import Navbar from './components/Navbar'
import HeroBanner from './components/HeroBanner'
import RecommendationSection from './components/RecommendationSection'
import CatalogSection from './components/CatalogSection'
import MovieDetailModal from './components/MovieDetailModal'
import ChatbotWidget from './components/ChatbotWidget'

export default function App() {
  const [metadata, setMetadata] = useState(FALLBACK_METADATA)
  const [heroMovies, setHeroMovies] = useState([])
  const [heroLoading, setHeroLoading] = useState(true)
  const [catalogSearch, setCatalogSearch] = useState('')
  const [selectedMovieId, setSelectedMovieId] = useState(null)

  const [chatOpen, setChatOpen] = useState(false)
  const [pendingMovieToDiscuss, setPendingMovieToDiscuss] = useState(null)

  useEffect(() => {
    let active = true

    async function bootstrap() {
      try {
        const [metaRes, moviesRes] = await Promise.all([
          fetchMetadata().catch(() => null),
          fetchMovies({ limit: 12, offset: 0 }).catch(() => null),
        ])
        if (!active) return
        if (metaRes && metaRes.mood_goal_mapping) {
          setMetadata(metaRes)
        }
        if (moviesRes && Array.isArray(moviesRes.movies)) {
          // Pilih film dengan poster valid & rating tinggi untuk Hero Banner
          const withPoster = moviesRes.movies.filter((m) => m.poster_path)
          setHeroMovies(withPoster.length >= 3 ? withPoster : moviesRes.movies)
        }
      } finally {
        if (active) setHeroLoading(false)
      }
    }

    bootstrap()
    return () => {
      active = false
    }
  }, [])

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
    <div className="min-h-screen bg-[#060913] text-[#f8fafc] flex flex-col">
      {/* Floating Translucent Pill Navbar (Tanpa Login/Account/TV/Games/Toggle Tema) */}
      <Navbar
        totalMovies={metadata.total_movies || 5305}
        onQuickSearchSubmit={setCatalogSearch}
        onSelectMovie={handleOpenDetail}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* 1. Hero Banner Sinematik */}
        <HeroBanner
          movies={heroMovies}
          loading={heroLoading}
          onOpenDetail={handleOpenDetail}
        />

        {/* 2. Pencarian Rekomendasi Kontekstual 5 Parameter (Gambar 6 — F2 & F3) */}
        <RecommendationSection
          metadata={metadata}
          onOpenDetail={handleOpenDetail}
        />

        {/* 3. Dashboard Eksplorasi Katalog 5.305 Film (F1) */}
        <CatalogSection
          externalSearch={catalogSearch}
          onOpenDetail={handleOpenDetail}
        />
      </main>

      {/* Footer Ringkas */}
      <footer className="mt-10 border-t border-white/10 bg-[#0a0f1d]/80 py-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563eb] to-[#38bdf8] text-white">
              <Film className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="font-bold text-slate-200">
                CineMood AI — Sistem Rekomendasi Film CBF Kontekstual &amp; Asisten Diskusi Alur RAG
              </p>
              <p className="text-[11px] text-slate-500">
                5.305 Film Terkurasi (Januari 2000–Oktober 2026) · TMDB &amp; Wikipedia via Wikidata
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] border border-white/10 px-2.5 py-1 text-slate-300">
              <Cpu className="h-3 w-3 text-[#38bdf8]" />
              Sentence-BERT 384-d &amp; FAISS
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] border border-white/10 px-2.5 py-1 text-slate-300">
              <ShieldCheck className="h-3 w-3 text-[#38bdf8]" />
              4 Guardrails · DRP 5 Model
            </span>
          </div>
        </div>
      </footer>

      {/* Modal Detail Film & 5 Film Serupa (Gambar 7 — F4) */}
      <MovieDetailModal
        tmdbId={selectedMovieId}
        onClose={handleCloseDetail}
        onSelectMovie={handleOpenDetail}
        onDiscussMovie={handleDiscussFromDetail}
      />

      {/* Floating Widget Chatbot AI Movie Buddy (Gambar 8 — F5 & F6) */}
      <ChatbotWidget
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        pendingMovieToDiscuss={pendingMovieToDiscuss}
        onClearPendingMovie={handleClearPendingMovie}
      />
    </div>
  )
}
