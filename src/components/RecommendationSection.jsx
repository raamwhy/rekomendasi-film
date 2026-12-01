import React, { useState, useEffect, useMemo } from 'react'
import {
  Sparkles,
  SlidersHorizontal,
  Clock,
  Calendar,
  Star,
  Check,
  ShieldAlert,
  Info,
  Loader2,
  RefreshCw,
  Compass,
  HeartHandshake,
  AlertCircle,
} from 'lucide-react'
import { fetchRecommendations } from '../lib/api'
import MoviePoster from './MoviePoster'

const GOAL_META = {
  'Change My Mood': {
    short: 'Change My Mood',
    sub: 'Mengubah Suasana Hati',
    icon: RefreshCw,
  },
  'Match My Mood': {
    short: 'Match My Mood',
    sub: 'Menyelaraskan Suasana Hati',
    icon: HeartHandshake,
  },
}

export default function RecommendationSection({ metadata, onOpenDetail }) {
  const moods = metadata?.mood_categories || ['Bosan', 'Stres', 'Sedih', 'Senang', 'Tegang', 'Lelah']
  const goals = metadata?.goal_options || ['Change My Mood', 'Match My Mood']
  const durationOptions = Object.keys(metadata?.duration_profiles || {})
  const eraOptions = metadata?.era_options || []

  const [mood, setMood] = useState('Sedih')
  const [goal, setGoal] = useState('Change My Mood')
  const [duration, setDuration] = useState('Semua Durasi (0–1000 menit)')
  const [selectedGenres, setSelectedGenres] = useState([])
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

  const allowedGenres = scenarioInfo.allowed_genres || []
  const forbiddenGenres = scenarioInfo.forbidden_genres || []

  // F2: Setiap Mood atau Tujuan berubah, reset centang genre yang tidak lagi berlaku di daftar adaptif
  useEffect(() => {
    setSelectedGenres((prev) => prev.filter((g) => allowedGenres.includes(g)))
  }, [scenarioKey, allowedGenres.join(',')])

  // Muat hasil rekomendasi awal agar sisi kanan langsung terisi rapi & informatif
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
            genres: [],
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

  const toggleGenre = (genreName) => {
    setSelectedGenres((prev) =>
      prev.includes(genreName) ? prev.filter((g) => g !== genreName) : [...prev, genreName]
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
        genres: selectedGenres,
        era_filter: era,
        top_k: 5,
      })
      setRecommendations(res.recommendations || [])
      setLastQueryMeta({
        mood,
        goal,
        duration,
        genres: [...selectedGenres],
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
    <section id="rekomendasi" className="relative py-10 sm:py-14 px-4 sm:px-6 lg:px-8 scroll-mt-24">
      <div className="mx-auto max-w-6xl">
        {/* Heading Seksi */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#38bdf8]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Content-Based Filtering Kontekstual
            </div>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Pencarian Rekomendasi 5 Parameter
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Padukan suasana hati dua arah, batas durasi, genre adaptif, dan era rilis dengan skor semantik Sentence-BERT (55% Afektif · 25% Genre · 20% Bayesian WR).
            </p>
          </div>
        </div>

        {/* Layout 2 Kolom Desktop (Kiri: 5 Parameter | Kanan: Top-5 Hasil) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          {/* KOLOM KIRI: Panel 5 Parameter */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 rounded-2xl bg-[#0d1426]/95 border border-white/10 p-5 sm:p-6 shadow-2xl space-y-5 lg:sticky lg:top-24"
          >
            {/* Parameter 1: Mood Anda (6 Kategori) */}
            <div>
              <label className="mb-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-200">
                <span>1. Mood Anda</span>
                <span className="text-[11px] font-medium normal-case text-[#38bdf8]">6 Kategori</span>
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
                <span className="text-[11px] font-medium normal-case text-[#38bdf8]">Regulasi 2 Arah</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {goals.map((g) => {
                  const active = goal === g
                  const info = GOAL_META[g] || { short: g, sub: '', icon: Compass }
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
                        <span className="text-xs font-bold">{info.short}</span>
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
                htmlFor="duration-select"
                className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-200"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#38bdf8]" />
                  3. Kategori Durasi
                </span>
                <span className="text-[11px] font-medium normal-case text-slate-400">4 Opsi</span>
              </label>
              <select
                id="duration-select"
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

            {/* Parameter 4: Filter Genre Adaptif Dinamis (4–9 Opsi — F2) */}
            <div className="rounded-xl bg-[#0a0f1d] border border-blue-500/20 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-100">
                  4. Filter Genre Adaptif
                </span>
                <span className="rounded-full bg-[#2563eb]/20 border border-[#3b82f6]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#38bdf8]">
                  {allowedGenres.length} Opsi Dinamis
                </span>
              </div>

              {scenarioInfo.focus && (
                <p className="text-xs leading-relaxed text-slate-300 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                  <span className="font-semibold text-[#38bdf8]">Fokus cerita:</span> {scenarioInfo.focus}
                </p>
              )}

              {/* Grid 2 Kolom Checkbox Bulat */}
              <div className="grid grid-cols-2 gap-2">
                {allowedGenres.map((genre) => {
                  const checked = selectedGenres.includes(genre)
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleGenre(genre)}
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
                      <span className="truncate">{genre}</span>
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
                <span>
                  {selectedGenres.length === 0
                    ? 'Opsional · kosongkan untuk skor otomatis'
                    : `${selectedGenres.length} genre dipilih`}
                </span>
                {selectedGenres.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedGenres([])}
                    className="font-semibold text-[#38bdf8] hover:underline"
                  >
                    Reset genre
                  </button>
                )}
              </div>

              {forbiddenGenres.length > 0 && (
                <div className="flex items-start gap-1.5 border-t border-white/5 pt-2 text-[11px] text-slate-400">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-blue-400/80 mt-0.5" />
                  <span>
                    <strong className="text-slate-300">Anti-Paradoks diblokir:</strong>{' '}
                    {forbiddenGenres.join(', ')}
                  </span>
                </div>
              )}
            </div>

            {/* Parameter 5: Era Rilis Film (5 Opsi persis Tabel 4) */}
            <div>
              <label
                htmlFor="era-select"
                className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-200"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#38bdf8]" />
                  5. Era Rilis Film
                </span>
                <span className="text-[11px] font-medium normal-case text-slate-400">5 Opsi</span>
              </label>
              <select
                id="era-select"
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

            {/* Tombol Utama Cari Rekomendasi */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#3b82f6] hover:from-[#1d4ed8] hover:to-[#2563eb] disabled:opacity-60 px-5 py-3.5 text-sm font-extrabold text-white shadow-electric transition active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menghitung Skor Semantik CBF...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Cari Rekomendasi Film
                </>
              )}
            </button>
          </form>

          {/* KOLOM KANAN: Hasil Rekomendasi Top-5 */}
          <div className="lg:col-span-7 space-y-4">
            {/* Bar Status Hasil */}
            <div className="rounded-2xl bg-[#0d1426]/85 border border-white/10 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Top-5 Rekomendasi Film Terbaik
                  </h3>
                  {lastQueryMeta?.isInitial && !hasSearched && (
                    <span className="rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                      Pratinjau Default
                    </span>
                  )}
                </div>
                {lastQueryMeta && (
                  <p className="mt-1 text-xs text-slate-400">
                    Skenario:{' '}
                    <span className="font-semibold text-[#38bdf8]">
                      {lastQueryMeta.mood} + {lastQueryMeta.goal}
                    </span>{' '}
                    · {lastQueryMeta.duration} ·{' '}
                    {lastQueryMeta.genres.length > 0
                      ? lastQueryMeta.genres.join(', ')
                      : 'Genre Otomatis Skenario'}
                  </p>
                )}
              </div>
              <span className="rounded-xl bg-[#2563eb]/15 border border-[#3b82f6]/35 px-3 py-1.5 text-xs font-bold text-[#38bdf8]">
                Peringkat 1–{recommendations.length || 5}
              </span>
            </div>

            {/* Banner Info Relaksasi Filter (WB-04) */}
            {isRelaxed && !loading && (
              <div className="flex items-start gap-3 rounded-2xl bg-sky-500/10 border border-sky-400/30 px-4 py-3 text-xs text-sky-200">
                <Info className="h-4 w-4 shrink-0 text-[#38bdf8] mt-0.5" />
                <p>
                  <strong className="text-white">Relaksasi Filter Aktif:</strong> Kombinasi durasi &amp; era yang dipilih terlalu sempit (0 film persis), sehingga sistem otomatis melonggarkan filter durasi/era sambil tetap menjaga aturan mood &amp; anti-paradoks agar tetap menyajikan 5 rekomendasi relevan.
                </p>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="flex items-start gap-3 rounded-2xl bg-red-500/10 border border-red-400/30 px-4 py-3.5 text-xs text-red-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                <div>
                  <p className="font-bold text-red-300">Gagal memuat rekomendasi</p>
                  <p className="mt-0.5">{error}</p>
                </div>
              </div>
            )}

            {/* Loading Skeletons */}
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
                  const scorePct = (Number(movie.final_score || 0) * 100).toFixed(1)
                  const affPct = (Number(movie.affective_score || 0) * 100).toFixed(1)
                  const genrePct = (Number(movie.genre_match_score || 0) * 100).toFixed(0)
                  const genreTags = String(movie.genres || '')
                    .split(',')
                    .map((g) => g.trim())
                    .filter(Boolean)

                  return (
                    <article
                      key={`${movie.tmdb_id}-${idx}`}
                      className="group relative flex flex-col sm:flex-row gap-4 rounded-2xl bg-[#111827]/90 hover:bg-[#131c31] border border-white/10 hover:border-[#3b82f6]/50 p-4 transition-all duration-300 shadow-lg hover:shadow-electric-sm"
                    >
                      {/* Poster Potret + Badge Peringkat */}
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
                          #{idx + 1}
                        </div>
                      </div>

                      {/* Informasi Kartu Film */}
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

                            <span className="shrink-0 rounded-full bg-[#2563eb]/20 border border-[#38bdf8]/50 px-3 py-1 text-xs font-extrabold text-[#38bdf8] shadow-electric-sm">
                              Skor {scorePct}%
                            </span>
                          </div>

                          {/* Metadata Rating, Durasi, Rincian Skor */}
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {Number(movie.vote_average || 0).toFixed(1)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-[#38bdf8]" />
                              {movie.runtime} menit
                            </span>
                            <span className="hidden sm:inline text-slate-600">|</span>
                            <span className="text-[11px] text-slate-400">
                              Afektif <strong className="text-slate-200">{affPct}%</strong> · Genre{' '}
                              <strong className="text-slate-200">{genrePct}%</strong>
                            </span>
                          </div>

                          {/* Genre Chips */}
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {genreTags.map((g) => (
                              <span
                                key={g}
                                className="rounded-md bg-white/[0.05] border border-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                              >
                                {g}
                              </span>
                            ))}
                          </div>

                          {/* Sinopsis Pra-Menonton */}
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
                              Filter Direlaksasi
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
    </section>
  )
}
