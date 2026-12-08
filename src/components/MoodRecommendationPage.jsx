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
  formatGenreToEnglish,
  formatGenresListEn,
  formatDurationLabel,
  formatEraLabel,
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

const BENTO_PILL_IDLE =
  'rounded-full px-3 py-2.5 text-xs sm:text-[13px] font-medium whitespace-nowrap text-center bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800 hover:text-white transition-colors'
const BENTO_PILL_ACTIVE =
  'rounded-full px-3 py-2.5 text-xs sm:text-[13px] font-semibold whitespace-nowrap text-center bg-blue-600 text-white border border-blue-600 transition-colors'

const BENTO_CARD =
  'bg-zinc-950/70 border border-white/10 rounded-2xl p-5 sm:p-6 text-left flex flex-col'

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
            genresEn: [],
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
        genresEn: selectedGenresApi.map((g) => formatGenreToEnglish(g)),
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
    <div className="mx-auto w-[94%] max-w-7xl px-2 sm:px-6 pt-24 sm:pt-28 pb-16 bg-black">
      {/* Header Halaman: sejajar tepi kiri Home, Navbar, dan Bento Grid */}
      <div className="mb-8 max-w-2xl text-left">
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
          Temukan Film yang Pas dengan Mood Kamu
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-zinc-400">
          Atur suasana hati, tujuan menonton, genre pilihan, durasi, dan era rilis untuk mendapatkan rekomendasi film terbaik.
        </p>
      </div>

      {/* BAGIAN ATAS: Bento Grid 5 Kotak Border Terpisah (280px Kiri + 1fr Grid 2x2 Kanan) */}
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4 items-stretch">
          {/* SISI KIRI (1 Kotak Tinggi Penuh 280px): Mood Kamu Saat Ini */}
          <div className={BENTO_CARD}>
            <p className="mb-4 text-left text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Mood Kamu Saat Ini
            </p>
            <div className="flex flex-col gap-2.5 flex-1 justify-between">
              {moods.map((m) => {
                const active = mood === m
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMood(m)}
                    className={`w-full rounded-xl px-4 py-3 text-left text-sm font-semibold border transition-colors ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-zinc-900 text-zinc-300 border-white/10 hover:bg-zinc-800 hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                )
              })}
            </div>
          </div>

          {/* SISI KANAN (Grid 2x2 = 4 Kotak Seimbang — 1fr lega) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Kotak 1 (Kanan Atas Kiri): Tujuan Menonton + Nuansa cerita */}
            <div className={BENTO_CARD}>
              <p className="mb-3.5 text-left text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Tujuan Menonton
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
                      className={`flex flex-col items-start rounded-xl px-3.5 py-3 text-left border transition-colors ${
                        active
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-zinc-900 border-white/10 text-zinc-200 hover:bg-zinc-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-zinc-400'}`} />
                        <span className="text-xs sm:text-sm font-bold leading-snug">{info.title}</span>
                      </div>
                      <span className={`mt-1 text-[11px] ${active ? 'text-blue-100' : 'text-zinc-400'}`}>
                        {info.sub}
                      </span>
                    </button>
                  )
                })}
              </div>

              {scenarioInfo.focus && (
                <p className="mt-3.5 text-xs leading-relaxed text-zinc-400 text-left">
                  <span className="font-semibold text-blue-400">Nuansa cerita:</span> {scenarioInfo.focus}
                </p>
              )}
            </div>

            {/* Kotak 2 (Kanan Atas Kanan): Genre (Multi-Select) */}
            <div className={BENTO_CARD}>
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 text-left">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Genre
                </p>
                {selectedGenresApi.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setSelectedGenresApi([])}
                    className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Hapus pilihan ({selectedGenresApi.length})
                  </button>
                ) : (
                  <span className="text-[11px] text-zinc-500">Boleh pilih lebih dari satu</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2 justify-start">
                {allowedGenresApi.map((apiGenre) => {
                  const labelEn = formatGenreToEnglish(apiGenre)
                  const checked = selectedGenresApi.includes(apiGenre)
                  return (
                    <button
                      key={apiGenre}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleGenre(apiGenre)}
                      className={checked ? PILL_ACTIVE : PILL_IDLE}
                    >
                      {labelEn}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Kotak 3 (Kanan Bawah Kiri): Durasi (Single-Select, lebar seragam 1 baris) */}
            <div className={BENTO_CARD}>
              <p className="mb-3.5 text-left text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Durasi
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {durationOptions.map((opt) => {
                  const active = duration === opt
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDuration(opt)}
                      className={`w-full ${active ? BENTO_PILL_ACTIVE : BENTO_PILL_IDLE}`}
                    >
                      {formatDurationLabel(opt)}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Kotak 4 (Kanan Bawah Kanan): Era Rilis (Baris 1-2 kiri-kanan, Baris 3 solo Klasik 2000 di tengah) */}
            <div className={BENTO_CARD}>
              <p className="mb-3.5 text-left text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Era Rilis
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {eraOptions.map((opt, idx) => {
                  const active = era === opt
                  const isLastOdd = idx === eraOptions.length - 1 && eraOptions.length % 2 === 1
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setEra(opt)}
                      className={`${isLastOdd ? 'col-span-2 w-1/2 mx-auto' : 'w-full'} ${
                        active ? BENTO_PILL_ACTIVE : BENTO_PILL_IDLE
                      }`}
                    >
                      {formatEraLabel(opt)}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Tombol Cari Rekomendasi Film di LUAR ke-5 kotak border, langsung di atas latar hitam pekat */}
        <div className="flex justify-center my-8">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-8 py-3.5 text-sm sm:text-base font-bold text-white shadow-electric transition active:scale-[0.99]"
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
        </div>
      </form>

      {/* BAGIAN BAWAH: Hasil Rekomendasi Film (Full Hitam, sejajar lebar Home & Bento Grid) */}
      <section className="mt-4 space-y-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Rekomendasi Film untuk Kamu
            </h2>
            {lastQueryMeta?.isInitial && !hasSearched && (
              <span className="rounded-full bg-zinc-900 border border-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
                Pilihan Awal
              </span>
            )}
          </div>
          {lastQueryMeta && (
            <p className="mt-1.5 text-xs sm:text-sm text-zinc-400">
              Suasana:{' '}
              <span className="font-semibold text-blue-400">
                {lastQueryMeta.mood} ({GOAL_META[lastQueryMeta.goal]?.sub || lastQueryMeta.goal})
              </span>{' '}
              · Durasi: {formatDurationLabel(lastQueryMeta.duration)} · Era:{' '}
              {formatEraLabel(lastQueryMeta.era)} · Genre:{' '}
              {lastQueryMeta.genresEn.length > 0
                ? lastQueryMeta.genresEn.join(', ')
                : 'Semua'}
            </p>
          )}
        </div>

        {isRelaxed && !loading && (
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300">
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
          <div className="space-y-8">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="flex gap-5 animate-pulse">
                <div className="w-28 sm:w-36 aspect-[2/3] rounded-xl bg-zinc-900 shrink-0" />
                <div className="flex-1 space-y-3 py-1">
                  <div className="h-6 w-2/3 rounded bg-zinc-900" />
                  <div className="h-4 w-1/3 rounded bg-zinc-900/70" />
                  <div className="h-14 w-full rounded bg-zinc-900/60" />
                  <div className="h-8 w-24 rounded-full bg-zinc-900" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-9 pt-1">
            {recommendations.map((movie, idx) => {
              const matchPct = Math.round(Number(movie.final_score || 0) * 100)
              const genreTagsEn = formatGenresListEn(movie.genres)

              return (
                <article
                  key={`${movie.tmdb_id}-${idx}`}
                  className="group relative flex flex-col sm:flex-row gap-5 sm:gap-6 items-start"
                >
                  {/* Poster + Nomor Peringkat + Badge Rating di Pojok Kanan Bawah Poster */}
                  <div className="relative w-32 sm:w-36 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(movie.tmdb_id)}
                      className="relative block w-full text-left overflow-hidden rounded-xl transition-transform duration-200 hover:scale-[1.04]"
                    >
                      <MoviePoster
                        posterPath={movie.poster_path}
                        title={movie.title}
                        releaseYear={movie.release_year}
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/80 backdrop-blur-md px-2 py-0.5 text-[11px] font-bold text-amber-300">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {Number(movie.vote_average || 0).toFixed(1)}
                      </span>
                    </button>
                    <div className="absolute -top-2 -left-2 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-extrabold text-white ring-2 ring-black">
                      {idx + 1}
                    </div>
                  </div>

                  {/* Informasi Film */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(movie.tmdb_id)}
                          className="text-left text-lg sm:text-xl font-extrabold text-white group-hover:text-blue-400 transition-colors leading-snug"
                        >
                          {movie.title}
                        </button>

                        <span className="shrink-0 rounded-full bg-blue-600/20 text-blue-400 px-3 py-1 text-xs font-bold">
                          Skor Kecocokan {matchPct}%
                        </span>
                      </div>

                      {/* [Calendar] Tahun · [Clock] Durasi */}
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-zinc-400">
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-300">
                          <Calendar className="h-3.5 w-3.5 text-blue-400" />
                          {movie.release_year}
                        </span>
                        <span className="text-zinc-600">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-blue-400" />
                          {movie.runtime} menit
                        </span>
                      </div>

                      {/* Genre Chips */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {genreTagsEn.map((g) => (
                          <span
                            key={g}
                            className="rounded-full bg-zinc-900 border border-white/10 px-2.5 py-0.5 text-xs font-medium text-zinc-300"
                          >
                            {g}
                          </span>
                        ))}
                      </div>

                      {/* Sinopsis */}
                      <p className="mt-3 text-xs sm:text-sm leading-relaxed text-zinc-300 line-clamp-3">
                        {movie.overview}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(movie.tmdb_id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 hover:bg-blue-500 px-4 py-1.5 text-xs font-bold text-white transition-colors"
                      >
                        <Info className="h-3.5 w-3.5" />
                        Detail
                      </button>

                      {movie.filter_relaxed && (
                        <span className="rounded-full bg-zinc-900 border border-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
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
      </section>
    </div>
  )
}
