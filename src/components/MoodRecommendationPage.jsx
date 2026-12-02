import React, { useState, useEffect, useMemo } from 'react'
import {
  SlidersHorizontal,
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
  // Simpan kode genre standar API secara internal; tampilkan label Bahasa Indonesia di UI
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

  // Reset pilihan genre yang tidak lagi tersedia ketika Mood atau Tujuan berubah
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
      {/* Header Halaman */}
      <div className="mb-8 max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-600/15 border border-blue-500/30 px-3.5 py-1 text-xs font-semibold text-[#38bdf8]">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Rekomendasi Sesuai Suasana Hati
        </div>
        <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
          Temukan Film yang Pas dengan Mood Kamu
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-400">
          Atur suasana hati, tujuan menonton, durasi, genre pilihan, dan era rilis untuk mendapatkan 5 rekomendasi film terbaik.
        </p>
      </div>

      {/* Layout 2 Kolom Desktop (Kiri: 5 Parameter | Kanan: Top-5 Rekomendasi) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* KOLOM KIRI: Panel 5 Parameter */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl bg-[#0d1426]/95 border border-white/10 p-5 sm:p-6 shadow-2xl space-y-5 lg:sticky lg:top-24"
        >
          {/* Parameter 1: Mood Anda (6 Kategori) */}
          <div>
            <label className="mb-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-200">
              <span>1. Mood Anda</span>
              <span className="text-[11px] font-medium normal-case text-[#38bdf8]">6 Pilihan</span>
            </label>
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

          {/* Parameter 2: Tujuan Nonton (2 Kategori) */}
          <div>
            <label className="mb-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-200">
              <span>2. Tujuan Nonton</span>
              <span className="text-[11px] font-medium normal-case text-[#38bdf8]">2 Arah</span>
            </label>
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
          </div>

          {/* Parameter 3: Kategori Durasi (4 Opsi persis Tabel 4) */}
          <div>
            <label
              htmlFor="mood-duration-select"
              className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-200"
            >
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#38bdf8]" />
                3. Kategori Durasi
              </span>
              <span className="text-[11px] font-medium normal-case text-slate-400">4 Pilihan</span>
            </label>
            <select
              id="mood-duration-select"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-xl bg-[#111827] border border-white/10 px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#3b82f6] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 transition"
            >
              {durationOptions.map((opt) => (
                <option key={opt} value={opt} className="bg-[#0a0f1d] text-slate-100">
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Parameter 4: Filter Genre Adaptif (4–9 Opsi Bahasa Indonesia Dinamis) */}
          <div className="rounded-xl bg-[#0a0f1d] border border-blue-500/20 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-100">
                4. Filter Genre Pilihan
              </span>
              <span className="rounded-full bg-[#2563eb]/20 border border-[#3b82f6]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#38bdf8]">
                {allowedGenresApi.length} Genre Sesuai Mood
              </span>
            </div>

            {scenarioInfo.focus && (
              <p className="text-xs leading-relaxed text-slate-300 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                <span className="font-semibold text-[#38bdf8]">Nuansa cerita:</span> {scenarioInfo.focus}
              </p>
            )}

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
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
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
                  ? 'Opsional · biarkan kosong untuk semua genre sesuai mood'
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

          {/* Parameter 5: Era Rilis Film (5 Opsi persis Tabel 4) */}
          <div>
            <label
              htmlFor="mood-era-select"
              className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-200"
            >
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#38bdf8]" />
                5. Era Rilis Film
              </span>
              <span className="text-[11px] font-medium normal-case text-slate-400">5 Pilihan</span>
            </label>
            <select
              id="mood-era-select"
              value={era}
              onChange={(e) => setEra(e.target.value)}
              className="w-full rounded-xl bg-[#111827] border border-white/10 px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#3b82f6] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 transition"
            >
              {eraOptions.map((opt) => (
                <option key={opt} value={opt} className="bg-[#0a0f1d] text-slate-100">
                  {opt}
                </option>
              ))}
            </select>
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

        {/* KOLOM KANAN: Hasil Top-5 Rekomendasi */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-[#0d1426]/85 border border-white/10 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Top-5 Rekomendasi Film untuk Kamu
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
            <span className="rounded-xl bg-[#2563eb]/15 border border-[#3b82f6]/35 px-3 py-1.5 text-xs font-bold text-[#38bdf8]">
              Peringkat 1–{recommendations.length || 5}
            </span>
          </div>

          {/* Info Relaksasi Filter Alami */}
          {isRelaxed && !loading && (
            <div className="flex items-start gap-3 rounded-2xl bg-sky-500/10 border border-sky-400/30 px-4 py-3 text-xs text-sky-200">
              <Info className="h-4 w-4 shrink-0 text-[#38bdf8] mt-0.5" />
              <p>
                <strong className="text-white">Filter diperluas otomatis:</strong> Kombinasi durasi dan tahun yang dipilih terlalu sempit, sehingga kami melonggarkan rentang waktu agar tetap menyajikan 5 film yang cocok dengan suasana hatimu.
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
                    <div className="h-8 w-36 rounded-lg bg-blue-600/20" />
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
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb]/15 hover:bg-[#2563eb] border border-[#3b82f6]/40 hover:border-[#3b82f6] px-3.5 py-2 text-xs font-bold text-[#38bdf8] hover:text-white transition"
                        >
                          <Info className="h-3.5 w-3.5" />
                          Detail &amp; Film Serupa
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
