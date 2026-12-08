import React, { useState, useEffect, useMemo } from 'react'
import {
  Clock,
  Calendar,
  Star,
  Info,
  Loader2,
  RefreshCw,
  Heart,
  AlertCircle,
  Compass,
} from 'lucide-react'
import {
  fetchRecommendations,
  translateGenreToId,
  formatGenresListId,
} from '../lib/api'
import MoviePoster from './MoviePoster'

const GOAL_META = {
  'Change My Mood': {
    title: 'Change My Mood',
    sub: 'Ubah Suasana Hati',
    icon: RefreshCw,
  },
  'Match My Mood': {
    title: 'Match My Mood',
    sub: 'Selaraskan Suasana Hati',
    icon: Heart,
  },
}

const PILL_IDLE =
  'w-fit rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800 hover:text-white transition-colors'
const PILL_ACTIVE =
  'w-fit rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold bg-blue-600 text-white border border-blue-600 transition-colors'

export default function MoodRecommendationPage({ metadata, onOpenDetail }) {
  const moods = metadata?.mood_categories || ['Bosan', 'Stres', 'Sedih', 'Senang', 'Tegang', 'Lelah']
  const goals = metadata?.goal_options || ['Change My Mood', 'Match My Mood']
  const durationOptions = Object.keys(metadata?.duration_profiles || {})
  const eraOptions = metadata?.era_options || []

  const [mood, setMood] = useState('Sedih')
  const [goal, setGoal] = useState('Change My Mood')
  const [duration, setDuration] = useState('Semua Durasi (0–1000 menit)')
  const [selectedGenresApi, setSelectedGenresApi] = useState([])
  const [era, setEra] = useState('Semua Tahun (Januari 2000–Oktober 2026)')

  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [lastQueryMeta, setLastQueryMeta] = useState(null)

  const scenarioKey = `${mood} || ${goal}`
  const scenarioInfo = useMemo(() => {
    return (
      metadata?.mood_goal_mapping?.[scenarioKey] || {
        allowed_genres: [],
        forbidden_genres: [],
        focus: '',
      }
    )
  }, [metadata, scenarioKey])

  const allowedGenresApi = scenarioInfo.allowed_genres || []

  useEffect(() => {
    setSelectedGenresApi((prev) => prev.filter((g) => allowedGenresApi.includes(g)))
  }, [scenarioKey, allowedGenresApi.join(',')])

  useEffect(() => {
    let active = true
    async function loadInitial() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetchRecommendations({
          mood: 'Sedih',
          goal: 'Change My Mood',
          duration_category: 'Semua Durasi (0–1000 menit)',
          genres: [],
          era_filter: 'Semua Tahun (Januari 2000–Oktober 2026)',
          top_k: 5,
        })
        if (active) {
          setRecommendations(res.recommendations || [])
          setLastQueryMeta({
            mood: 'Sedih',
            goal: 'Change My Mood',
            duration: 'Semua Durasi (0–1000 menit)',
            genresId: [],
            era: 'Semua Tahun (Januari 2000–Oktober 2026)',
            isInitial: true,
          })
        }
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat rekomendasi awal.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadInitial()
    return () => {
      active = false
    }
  }, [])

  const toggleGenre = (apiGenre) => {
    setSelectedGenresApi((prev) =>
      prev.includes(apiGenre) ? prev.filter((g) => g !== apiGenre) : [...prev, apiGenre]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setHasSearched(true)
    try {
      const res = await fetchRecommendations({
        mood,
        goal,
        duration_category: duration,
        genres: selectedGenresApi,
        era_filter: era,
        top_k: 5,
      })
      setRecommendations(res.recommendations || [])
      setLastQueryMeta({
        mood,
        goal,
        duration,
        genresId: selectedGenresApi.map(translateGenreToId),
        era,
        isInitial: false,
      })
    } catch (err) {
      setError(err.message || 'Terjadi kendala saat menghubungi server rekomendasi.')
    } finally {
      setLoading(false)
    }
  }

  const isRelaxed = recommendations.some((r) => r.filter_relaxed === true)

  return (
    <div className="mx-auto w-[94%] max-w-7xl px-2 sm:px-6 pt-24 sm:pt-28 pb-16">
      {/* Header Halaman */}
      <div className="mb-8 max-w-2xl">
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
          Temukan Film yang Pas dengan Mood Kamu
        </h1>
        <p className="mt-2 text-sm sm:text-base text-zinc-400">
          Atur suasana hati, tujuan menonton, genre pilihan, durasi, dan era rilis untuk mendapatkan rekomendasi film terbaik.
        </p>
      </div>

      {/* Layout 2 Kolom Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* KOLOM KIRI: Panel Parameter Menyatu Rata Hitam/Abu-Hitam (Tanpa Ceklis & Tanpa Kotak Beda Warna) */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl bg-[#111113] border border-white/10 p-5 sm:p-6 space-y-6 lg:sticky lg:top-24"
        >
          {/* 1. Mood Anda (single-select, pill w-fit) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-300">
              Mood Anda
            </p>
            <div className="flex flex-wrap gap-2">
              {moods.map((m) => {
                const active = mood === m
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMood(m)}
                    className={active ? PILL_ACTIVE : PILL_IDLE}
                  >
                    {m}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Tujuan Nonton (single-select) + Nuansa cerita (teks langsung tanpa kotak) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-300">
              Tujuan Nonton
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {goals.map((g) => {
                const active = goal === g
                const info = GOAL_META[g] || { title: g, sub: '', icon: Compass }
                const Icon = info.icon
                return (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGoal(g)}
                    className={`flex flex-col items-start rounded-2xl p-3 text-left border transition-colors ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-zinc-900 border-white/10 text-zinc-200 hover:bg-zinc-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-zinc-400'}`} />
                      <span className="text-xs font-bold">{info.title}</span>
                    </div>
                    <span className={`mt-1 text-[11px] ${active ? 'text-blue-100' : 'text-zinc-400'}`}>
                      {info.sub}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Nuansa cerita: teks langsung rapi menyatu tanpa kotak */}
            {scenarioInfo.focus && (
              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                <span className="font-semibold text-blue-400">Nuansa cerita:</span> {scenarioInfo.focus}
              </p>
            )}
          </div>

          {/* 3. Genre (MULTI-SELECT, tanpa kotak terpisah, tanpa ceklis, pill w-fit) */}
          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Genre
              </p>
              {selectedGenresApi.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSelectedGenresApi([])}
                  className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Hapus pilihan ({selectedGenresApi.length})
                </button>
              ) : (
                <span className="text-[11px] text-zinc-500">Boleh pilih lebih dari satu</span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {allowedGenresApi.map((apiGenre) => {
                const labelId = translateGenreToId(apiGenre)
                const checked = selectedGenresApi.includes(apiGenre)
                return (
                  <button
                    key={apiGenre}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleGenre(apiGenre)}
                    className={checked ? PILL_ACTIVE : PILL_IDLE}
                  >
                    {labelId}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 4. Durasi (SINGLE-SELECT, tanpa ceklis, pill w-fit) */}
          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-300">
              <Clock className="h-3.5 w-3.5 text-blue-400" />
              <span>Durasi</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {durationOptions.map((opt) => {
                const active = duration === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDuration(opt)}
                    className={active ? PILL_ACTIVE : PILL_IDLE}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 5. Era Rilis (SINGLE-SELECT, tanpa ceklis, pill w-fit) */}
          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-300">
              <Calendar className="h-3.5 w-3.5 text-blue-400" />
              <span>Era Rilis</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {eraOptions.map((opt) => {
                const active = era === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setEra(opt)}
                    className={active ? PILL_ACTIVE : PILL_IDLE}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Tombol Cari Rekomendasi Film */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-5 py-3.5 text-sm font-bold text-white shadow-electric transition active:scale-[0.99]"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Mencari Rekomendasi Terbaik...
              </>
            ) : (
              <>
                <Compass className="h-4 w-4" />
                Cari Rekomendasi Film
              </>
            )}
          </button>
        </form>

        {/* KOLOM KANAN: Hasil Rekomendasi Film */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-[#111113] border border-white/10 px-5 py-4">
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white">
                Rekomendasi Film untuk Kamu
              </h2>
              {lastQueryMeta?.isInitial && !hasSearched && (
                <span className="rounded-full bg-zinc-900 border border-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-300">
                  Pilihan Awal
                </span>
              )}
            </div>
            {lastQueryMeta && (
              <p className="mt-1 text-xs text-zinc-400">
                Suasana:{' '}
                <span className="font-semibold text-blue-400">
                  {lastQueryMeta.mood} ({GOAL_META[lastQueryMeta.goal]?.sub || lastQueryMeta.goal})
                </span>{' '}
                · {lastQueryMeta.duration} ·{' '}
                {lastQueryMeta.genresId.length > 0
                  ? lastQueryMeta.genresId.join(', ')
                  : 'Semua Genre Sesuai Mood'}
              </p>
            )}
          </div>

          {isRelaxed && !loading && (
            <div className="flex items-start gap-3 rounded-2xl bg-zinc-900 border border-blue-500/30 px-4 py-3 text-xs text-zinc-300">
              <Info className="h-4 w-4 shrink-0 text-blue-400 mt-0.5" />
              <p>
                <strong className="text-white">Filter diperluas otomatis:</strong> Kombinasi durasi dan tahun yang dipilih terlalu sempit, sehingga kami melonggarkan rentang waktu agar tetap menyajikan film yang cocok dengan suasana hatimu.
              </p>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 rounded-2xl bg-red-500/10 border border-red-400/30 px-4 py-3.5 text-xs text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
              <div>
                <p className="font-bold text-red-300">Gagal memuat rekomendasi</p>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="flex gap-4 rounded-2xl bg-[#111113] border border-white/10 p-4 animate-pulse"
                >
                  <div className="w-24 sm:w-28 aspect-[2/3] rounded-xl bg-zinc-900 shrink-0" />
                  <div className="flex-1 space-y-3 py-1">
                    <div className="h-5 w-2/3 rounded bg-zinc-900" />
                    <div className="h-3.5 w-1/2 rounded bg-zinc-900/70" />
                    <div className="h-12 w-full rounded bg-zinc-900/60" />
                    <div className="h-8 w-24 rounded-full bg-zinc-900" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {recommendations.map((movie, idx) => {
                const matchPct = Math.round(Number(movie.final_score || 0) * 100)
                const genreTagsId = formatGenresListId(movie.genres)

                return (
                  <article
                    key={`${movie.tmdb_id}-${idx}`}
                    className="group relative flex flex-col sm:flex-row gap-4 rounded-2xl bg-[#111113] hover:bg-[#161618] border border-white/10 p-4 transition-colors duration-300"
                  >
                    {/* Poster + Nomor Peringkat (tanpa border hover pada poster) */}
                    <div className="relative w-28 sm:w-32 shrink-0 self-start">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(movie.tmdb_id)}
                        className="block w-full text-left overflow-hidden rounded-xl"
                      >
                        <MoviePoster
                          posterPath={movie.poster_path}
                          title={movie.title}
                          releaseYear={movie.release_year}
                          imgClassName="group-hover:scale-105"
                        />
                      </button>
                      <div className="absolute -top-2 -left-2 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-extrabold text-white ring-2 ring-black">
                        {idx + 1}
                      </div>
                    </div>

                    {/* Informasi Film */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenDetail(movie.tmdb_id)}
                            className="text-left text-base sm:text-lg font-extrabold text-white group-hover:text-blue-400 group-hover:scale-[1.02] origin-left transition-all duration-300 leading-snug"
                          >
                            {movie.title}{' '}
                            <span className="font-semibold text-zinc-400">
                              ({movie.release_year})
                            </span>
                          </button>

                          <span className="shrink-0 rounded-full bg-blue-600/20 text-blue-400 px-3 py-1 text-xs font-bold">
                            Skor Kecocokan {matchPct}%
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {Number(movie.vote_average || 0).toFixed(1)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-blue-400" />
                            {movie.runtime} menit
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {genreTagsId.map((g) => (
                            <span
                              key={g}
                              className="rounded-full bg-zinc-900 border border-white/10 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300"
                            >
                              {g}
                            </span>
                          ))}
                        </div>

                        <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-zinc-300 line-clamp-2">
                          {movie.overview}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(movie.tmdb_id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 hover:bg-blue-500 px-4 py-1.5 text-xs font-bold text-white transition-colors"
                        >
                          <Info className="h-3.5 w-3.5" />
                          Detail
                        </button>

                        {movie.filter_relaxed && (
                          <span className="rounded-full bg-zinc-900 border border-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-300">
                            Rentang Diperluas
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
