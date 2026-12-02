import React, { useState, useEffect, useMemo } from 'react'
import {
  Clock,
  Calendar,
  Star,
  Check,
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

  // Reset pilihan genre yang tidak lagi tersedia saat Mood atau Tujuan berubah
  useEffect(() => {
    setSelectedGenresApi((prev) => prev.filter((g) => allowedGenresApi.includes(g)))
  }, [scenarioKey, allowedGenresApi.join(',')])

  // Muat pratinjau awal agar sisi kanan langsung terisi rapi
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
    <div className="mx-auto max-w-7xl px-4 sm:px-8 pt-24 sm:pt-28 pb-16">
      {/* Header Halaman (Tanpa badge di atas judul) */}
      <div className="mb-8 max-w-2xl">
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
          Temukan Film yang Pas dengan Mood Kamu
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-400">
          Atur suasana hati, tujuan menonton, durasi, genre pilihan, dan era rilis untuk mendapatkan rekomendasi film terbaik.
        </p>
      </div>

      {/* Layout 2 Kolom Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* KOLOM KIRI: Panel Parameter (Tanpa Nomor 1.–5.) */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl bg-[#0d1426]/95 border border-white/10 p-5 sm:p-6 shadow-2xl space-y-5 lg:sticky lg:top-24"
        >
          {/* Mood Anda */}
          <div>
            <div className="mb-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-200">
              <span>Mood Anda</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {moods.map((m) => {
                const active = mood === m
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={`rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold border transition ${
                      active
                        ? 'bg-[#2563eb] border-[#38bdf8]/70 text-white shadow-electric-sm'
                        : 'bg-[#111827] border-white/10 text-slate-300 hover:border-blue-500/40 hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Tujuan Nonton */}
          <div>
            <div className="mb-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-200">
              <span>Tujuan Nonton</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {goals.map((g) => {
                const active = goal === g
                const info = GOAL_META[g] || { title: g, sub: '', icon: Compass }
                const Icon = info.icon
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGoal(g)}
                    className={`flex flex-col items-start rounded-xl p-3 text-left border transition ${
                      active
                        ? 'bg-[#2563eb]/20 border-[#3b82f6] text-white shadow-electric-sm'
                        : 'bg-[#111827] border-white/10 text-slate-300 hover:border-blue-500/40'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${active ? 'text-[#38bdf8]' : 'text-slate-400'}`} />
                      <span className="text-xs font-bold">{info.title}</span>
                    </div>
                    <span className="mt-1 text-[11px] text-slate-400">{info.sub}</span>
                  </button>
                )
              })}
            </div>

            {/* Nuansa cerita: tepat di bawah Tujuan Nonton, sebelum Durasi */}
            {scenarioInfo.focus && (
              <p className="mt-3 text-xs leading-relaxed text-slate-300 bg-[#0a0f1d] rounded-xl px-3.5 py-2.5 border border-blue-500/20">
                <span className="font-semibold text-[#38bdf8]">Nuansa cerita:</span> {scenarioInfo.focus}
              </p>
            )}
          </div>

          {/* Durasi (Checkbox/Card SINGLE-SELECT) */}
          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-200">
              <Clock className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span>Durasi</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {durationOptions.map((opt) => {
                const active = duration === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDuration(opt)}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold border transition ${
                      active
                        ? 'bg-[#2563eb]/20 border-[#38bdf8]/70 text-white'
                        : 'bg-[#111827] border-white/10 text-slate-300 hover:border-blue-500/40'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                        active
                          ? 'bg-[#2563eb] border-[#38bdf8] text-white'
                          : 'border-slate-500 bg-transparent'
                      }`}
                    >
                      {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Genre (MULTI-CHECKLIST Bahasa Indonesia Adaptif) */}
          <div className="rounded-xl bg-[#0a0f1d] border border-blue-500/20 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-100">
                Genre
              </span>
              <span className="rounded-full bg-[#2563eb]/20 border border-[#3b82f6]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#38bdf8]">
                {allowedGenresApi.length} Genre Sesuai Mood
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {allowedGenresApi.map((apiGenre) => {
                const labelId = translateGenreToId(apiGenre)
                const checked = selectedGenresApi.includes(apiGenre)
                return (
                  <button
                    key={apiGenre}
                    type="button"
                    onClick={() => toggleGenre(apiGenre)}
                    aria-pressed={checked}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold border transition ${
                      checked
                        ? 'bg-[#2563eb]/25 border-[#38bdf8]/70 text-white'
                        : 'bg-[#111827] border-white/10 text-slate-300 hover:border-blue-500/40'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition ${
                        checked
                          ? 'bg-[#2563eb] border-[#38bdf8] text-white'
                          : 'border-slate-500 bg-transparent'
                      }`}
                    >
                      {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span className="truncate">{labelId}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
              <span>
                {selectedGenresApi.length === 0
                  ? 'Opsional · boleh pilih lebih dari satu'
                  : `${selectedGenresApi.length} genre dipilih`}
              </span>
              {selectedGenresApi.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedGenresApi([])}
                  className="font-semibold text-[#38bdf8] hover:underline"
                >
                  Hapus pilihan
                </button>
              )}
            </div>
          </div>

          {/* Era Rilis (Checkbox/Card SINGLE-SELECT) */}
          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-200">
              <Calendar className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span>Era Rilis</span>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {eraOptions.map((opt) => {
                const active = era === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setEra(opt)}
                    className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold border transition ${
                      active
                        ? 'bg-[#2563eb]/20 border-[#38bdf8]/70 text-white'
                        : 'bg-[#111827] border-white/10 text-slate-300 hover:border-blue-500/40'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                        active
                          ? 'bg-[#2563eb] border-[#38bdf8] text-white'
                          : 'border-slate-500 bg-transparent'
                      }`}
                    >
                      {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span>{opt}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Tombol Cari Rekomendasi Film */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#3b82f6] hover:from-[#1d4ed8] hover:to-[#2563eb] disabled:opacity-60 px-5 py-3.5 text-sm font-extrabold text-white shadow-electric transition active:scale-[0.99]"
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
          <div className="rounded-2xl bg-[#0d1426]/85 border border-white/10 px-5 py-4">
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white">
                Rekomendasi Film untuk Kamu
              </h2>
              {lastQueryMeta?.isInitial && !hasSearched && (
                <span className="rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                  Pilihan Awal
                </span>
              )}
            </div>
            {lastQueryMeta && (
              <p className="mt-1 text-xs text-slate-400">
                Suasana:{' '}
                <span className="font-semibold text-[#38bdf8]">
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
            <div className="flex items-start gap-3 rounded-2xl bg-sky-500/10 border border-sky-400/30 px-4 py-3 text-xs text-sky-200">
              <Info className="h-4 w-4 shrink-0 text-[#38bdf8] mt-0.5" />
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
                  className="flex gap-4 rounded-2xl bg-[#111827]/70 border border-white/10 p-4 animate-pulse"
                >
                  <div className="w-24 sm:w-28 aspect-[2/3] rounded-xl bg-white/10 shrink-0" />
                  <div className="flex-1 space-y-3 py-1">
                    <div className="h-5 w-2/3 rounded bg-white/10" />
                    <div className="h-3.5 w-1/2 rounded bg-white/5" />
                    <div className="h-12 w-full rounded bg-white/5" />
                    <div className="h-8 w-24 rounded-lg bg-blue-600/20" />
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
                    className="group relative flex flex-col sm:flex-row gap-4 rounded-2xl bg-[#111827]/90 hover:bg-[#131c31] border border-white/10 hover:border-[#3b82f6]/50 p-4 transition-all duration-300 shadow-lg hover:shadow-electric-sm"
                  >
                    {/* Poster + Nomor Peringkat */}
                    <div className="relative w-28 sm:w-32 shrink-0 self-start">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(movie.tmdb_id)}
                        className="block w-full text-left"
                      >
                        <MoviePoster
                          posterPath={movie.poster_path}
                          title={movie.title}
                          releaseYear={movie.release_year}
                          imgClassName="group-hover:scale-105"
                        />
                      </button>
                      <div className="absolute -top-2 -left-2 flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb] to-[#38bdf8] text-xs font-extrabold text-white shadow-electric-sm ring-2 ring-[#060913]">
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
                            className="text-left text-base sm:text-lg font-extrabold text-white group-hover:text-[#38bdf8] transition leading-snug"
                          >
                            {movie.title}{' '}
                            <span className="font-semibold text-slate-400">
                              ({movie.release_year})
                            </span>
                          </button>

                          <span className="shrink-0 rounded-full bg-[#2563eb]/20 border border-[#38bdf8]/50 px-3 py-1 text-xs font-extrabold text-[#38bdf8]">
                            Skor Kecocokan {matchPct}%
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {Number(movie.vote_average || 0).toFixed(1)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#38bdf8]" />
                            {movie.runtime} menit
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {genreTagsId.map((g) => (
                            <span
                              key={g}
                              className="rounded-md bg-white/[0.05] border border-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                            >
                              {g}
                            </span>
                          ))}
                        </div>

                        <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-300 line-clamp-2">
                          {movie.overview}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(movie.tmdb_id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb]/15 hover:bg-[#2563eb] border border-[#3b82f6]/40 hover:border-[#3b82f6] px-4 py-2 text-xs font-bold text-[#38bdf8] hover:text-white transition"
                        >
                          <Info className="h-3.5 w-3.5" />
                          Detail
                        </button>

                        {movie.filter_relaxed && (
                          <span className="rounded-full bg-sky-500/10 border border-sky-400/30 px-2.5 py-0.5 text-[10px] font-semibold text-sky-300">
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
