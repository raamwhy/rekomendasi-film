import React, { useState, useEffect } from 'react'
import { Award, Flame, Clapperboard } from 'lucide-react'
import { fetchFeaturedMovies, fetchMovies } from '../lib/api'
import HeroBanner from './HeroBanner'
import MovieRow from './MovieRow'

export default function HomePage({ onOpenDetail, onGoToMood, onExploreWithSort }) {
  const [featured, setFeatured] = useState([])
  const [topRated, setTopRated] = useState([])
  const [popular, setPopular] = useState([])
  const [newest, setNewest] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function loadHome() {
      setLoading(true)
      try {
        const [featRes, topRes, popRes, newRes] = await Promise.all([
          fetchFeaturedMovies(6).catch(() => ({ movies: [] })),
          fetchMovies({ sort_by: 'top_rated', limit: 15 }).catch(() => ({ movies: [] })),
          fetchMovies({ sort_by: 'popular', limit: 15 }).catch(() => ({ movies: [] })),
          fetchMovies({ sort_by: 'newest', limit: 15 }).catch(() => ({ movies: [] })),
        ])
        if (!active) return
        setFeatured(featRes.movies || [])
        setTopRated(topRes.movies || [])
        setPopular(popRes.movies || [])
        setNewest(newRes.movies || [])
      } finally {
        if (active) setLoading(false)
      }
    }
    loadHome()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="pb-12">
      {/* Hero Banner Full-Bleed (KHUSUS halaman Home) */}
      <HeroBanner
        movies={featured}
        loading={loading}
        onOpenDetail={onOpenDetail}
        onGoToMood={onGoToMood}
      />

      {/* 3 Baris Film Scroll Horizontal ala IDLIX */}
      <div className="relative z-10 -mt-2 space-y-2">
        <MovieRow
          title="Film Terbaik"
          icon={Award}
          movies={topRated}
          loading={loading}
          onOpenDetail={onOpenDetail}
          onViewAll={() => onExploreWithSort('top_rated')}
        />
        <MovieRow
          title="Film Paling Populer"
          icon={Flame}
          movies={popular}
          loading={loading}
          onOpenDetail={onOpenDetail}
          onViewAll={() => onExploreWithSort('popular')}
        />
        <MovieRow
          title="Film Terbaru"
          icon={Clapperboard}
          movies={newest}
          loading={loading}
          onOpenDetail={onOpenDetail}
          onViewAll={() => onExploreWithSort('newest')}
        />
      </div>
    </div>
  )
}
