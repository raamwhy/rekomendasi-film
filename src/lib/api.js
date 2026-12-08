export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://raamwhy-api-rekomendasi-film.hf.space'
).replace(/\/+$/, '')

export function getPosterUrl(posterPath, size = 'w500') {
  if (!posterPath || typeof posterPath !== 'string') return null
  const clean = posterPath.trim()
  if (!clean || clean === 'nan' || clean === 'None') return null
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean
  return `https://image.tmdb.org/t/p/${size}${clean.startsWith('/') ? clean : `/${clean}`}`
}

// Pemetaan nama genre standar API -> Bahasa Indonesia untuk UI (100% sinkron dengan korpus CSV)
export const GENRE_EN_TO_ID = {
  Action: 'Aksi',
  Adventure: 'Petualangan',
  Animation: 'Animasi',
  Comedy: 'Komedi',
  Crime: 'Kejahatan',
  Documentary: 'Dokumenter',
  Drama: 'Drama',
  Family: 'Keluarga',
  Fantasy: 'Fantasi',
  History: 'Sejarah',
  Horror: 'Kengerian',
  Music: 'Musik',
  Mystery: 'Misteri',
  Romance: 'Percintaan',
  'Science Fiction': 'Cerita Fiksi',
  Thriller: 'Cerita Seru',
  War: 'Perang',
  Western: 'Barat',
  'TV Movie': 'Film TV',
}

export function translateGenreToId(genreName) {
  if (!genreName) return ''
  const trimmed = String(genreName).trim()
  return GENRE_EN_TO_ID[trimmed] || trimmed
}

export function formatGenresListId(genresStr) {
  return String(genresStr || '')
    .split(',')
    .map((g) => translateGenreToId(g.trim()))
    .filter(Boolean)
}

// 18 genre Bahasa Indonesia persis kolom genres CSV untuk modal Filter Explore
export const EXPLORE_GENRES = [
  'Semua Genre',
  'Aksi',
  'Animasi',
  'Barat',
  'Cerita Fiksi',
  'Cerita Seru',
  'Dokumenter',
  'Drama',
  'Fantasi',
  'Film TV',
  'Kejahatan',
  'Keluarga',
  'Kengerian',
  'Komedi',
  'Misteri',
  'Musik',
  'Percintaan',
  'Petualangan',
  'Sejarah',
]

// 28 opsi tahun rilis: Semua Tahun + 2026 turun ke 2000
export const EXPLORE_YEARS = [
  'Semua Tahun',
  ...Array.from({ length: 27 }, (_, i) => String(2026 - i)),
]

// 4 opsi durasi persis Tabel 4 (value standar API + label singkat UI)
export const DURATION_OPTIONS = [
  'Semua Durasi (0–1000 menit)',
  'Singkat (< 90 menit)',
  'Standar (90–120 menit)',
  'Panjang (> 120 menit)',
]

export const DURATION_DISPLAY_MAP = {
  'Semua Durasi (0–1000 menit)': 'Semua',
  'Singkat (< 90 menit)': 'Singkat (< 90 menit)',
  'Standar (90–120 menit)': 'Standar (90–120 menit)',
  'Panjang (> 120 menit)': 'Panjang (> 120 menit)',
}

export function formatDurationLabel(apiValue) {
  return DURATION_DISPLAY_MAP[apiValue] || apiValue
}

// 5 opsi era rilis persis Tabel 4 (value standar API + label singkat UI)
export const ERA_DISPLAY_MAP = {
  'Semua Tahun (Januari 2000–Oktober 2026)': 'Semua',
  'Terbaru (Januari 2020–Oktober 2026)': 'Terbaru (2020–2026)',
  'Satu Dekade (Januari 2016–Oktober 2026)': '1 Dekade (2016–2026)',
  'Era 2010-an (2010–2019)': 'Era 2010 (2010–2019)',
  'Klasik 2000-an (2000–2010)': 'Klasik 2000 (2000–2010)',
}

export function formatEraLabel(apiValue) {
  return ERA_DISPLAY_MAP[apiValue] || apiValue
}

// 4 opsi pengurutan Explore (value API "latest" ditampilkan sebagai "Bawaan")
export const EXPLORE_SORT_OPTIONS = [
  { value: 'latest', label: 'Bawaan', desc: 'Urutan katalog standar' },
  { value: 'newest', label: 'Terbaru', desc: 'Tanggal rilis paling baru' },
  { value: 'popular', label: 'Populer', desc: 'Jumlah suara terbanyak' },
  { value: 'top_rated', label: 'Rating Tertinggi', desc: 'Penilaian tertinggi' },
]

// Fallback metadata persis Tabel 3 & Tabel 4 agar UI langsung responsif saat memuat /api/metadata
export const FALLBACK_METADATA = {
  total_movies: 5305,
  mood_categories: ['Bosan', 'Stres', 'Sedih', 'Senang', 'Tegang', 'Lelah'],
  goal_options: ['Change My Mood', 'Match My Mood'],
  duration_profiles: {
    'Semua Durasi (0–1000 menit)': { min_m: 0, max_m: 1000 },
    'Singkat (< 90 menit)': { min_m: 0, max_m: 89 },
    'Standar (90–120 menit)': { min_m: 90, max_m: 120 },
    'Panjang (> 120 menit)': { min_m: 121, max_m: 1000 },
  },
  era_options: [
    'Semua Tahun (Januari 2000–Oktober 2026)',
    'Terbaru (Januari 2020–Oktober 2026)',
    'Satu Dekade (Januari 2016–Oktober 2026)',
    'Era 2010-an (2010–2019)',
    'Klasik 2000-an (2000–2010)',
  ],
  mood_goal_mapping: {
    'Bosan || Change My Mood': {
      allowed_genres: ['Action', 'Science Fiction', 'Thriller', 'Mystery', 'Crime', 'Adventure', 'Fantasy', 'Horror'],
      forbidden_genres: ['Documentary'],
      focus: 'Cerita cepat, menegangkan, dan penuh aksi atau misteri.',
    },
    'Bosan || Match My Mood': {
      allowed_genres: ['Documentary', 'Drama', 'History', 'Mystery', 'Crime', 'Adventure'],
      forbidden_genres: ['Horror', 'Action'],
      focus: 'Tontonan tenang, observasional, dan berwawasan sejarah.',
    },
    'Stres || Change My Mood': {
      allowed_genres: ['Comedy', 'Animation', 'Family', 'Fantasy', 'Adventure', 'Romance', 'Music'],
      forbidden_genres: ['Horror', 'Thriller', 'War', 'Crime'],
      focus: 'Hiburan ringan, jenaka, dan menghangatkan suasana.',
    },
    'Stres || Match My Mood': {
      allowed_genres: ['Drama', 'Documentary', 'Romance', 'History'],
      forbidden_genres: ['Horror', 'Action', 'Science Fiction'],
      focus: 'Drama kontemplatif yang tenang dan reflektif.',
    },
    'Sedih || Change My Mood': {
      allowed_genres: ['Comedy', 'Animation', 'Family', 'Adventure', 'Romance', 'Music', 'Fantasy'],
      forbidden_genres: ['Horror', 'War', 'Thriller', 'Crime'],
      focus: 'Cerita ceria, persahabatan, dan membangkitkan semangat.',
    },
    'Sedih || Match My Mood': {
      allowed_genres: ['Drama', 'Romance', 'Family', 'History', 'Music'],
      forbidden_genres: ['Horror', 'Action', 'Comedy'],
      focus: 'Drama emosional yang menyentuh perasaan dan empati.',
    },
    'Senang || Match My Mood': {
      allowed_genres: ['Action', 'Adventure', 'Comedy', 'Animation', 'Fantasy', 'Family', 'Romance', 'Music', 'Science Fiction'],
      forbidden_genres: ['Horror', 'War'],
      focus: 'Petualangan seru, komedi meriah, dan aksi menghibur.',
    },
    'Senang || Change My Mood': {
      allowed_genres: ['Documentary', 'Drama', 'Romance', 'History', 'Mystery'],
      forbidden_genres: ['Action', 'Horror', 'Comedy'],
      focus: 'Tontonan teduh, mendalam, dan menenangkan pikiran.',
    },
    'Tegang || Match My Mood': {
      allowed_genres: ['Horror', 'Thriller', 'Mystery', 'Crime', 'Science Fiction', 'Action'],
      forbidden_genres: ['Comedy', 'Family', 'Animation', 'Music'],
      focus: 'Ketegangan intens, teka-teki misteri, dan bertahan hidup.',
    },
    'Tegang || Change My Mood': {
      allowed_genres: ['Comedy', 'Romance', 'Animation', 'Family', 'Music', 'Fantasy'],
      forbidden_genres: ['Horror', 'Thriller', 'Crime', 'War'],
      focus: 'Cerita aman, nyaman, romantis, dan meredakan cemas.',
    },
    'Lelah || Change My Mood': {
      allowed_genres: ['Comedy', 'Animation', 'Family', 'Fantasy', 'Adventure', 'Music', 'Romance'],
      forbidden_genres: ['Horror', 'Thriller', 'War', 'Crime', 'Mystery'],
      focus: 'Animasi penuh warna dan komedi ringan tanpa beban mikir.',
    },
    'Lelah || Match My Mood': {
      allowed_genres: ['Documentary', 'Drama', 'Family', 'Romance', 'History'],
      forbidden_genres: ['Action', 'Horror', 'Thriller', 'Science Fiction', 'War'],
      focus: 'Alur cerita lambat, damai, dan menenangkan.',
    },
  },
}

async function apiRequest(path, options = {}) {
  const { timeoutMs = 25000, ...fetchOptions } = options
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(fetchOptions.headers || {}),
      },
      ...fetchOptions,
      signal: controller.signal,
    })
    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      throw new Error(`HTTP ${res.status}: ${errText || res.statusText}`)
    }
    return res.json()
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('Waktu tunggu habis. Silakan coba kirim ulang ya.')
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}

export function fetchMetadata() {
  return apiRequest('/api/metadata')
}

export async function fetchFeaturedMovies(limit = 6) {
  try {
    return await apiRequest(`/api/featured?limit=${limit}`)
  } catch {
    // Fallback aman bila backend belum selesai restart/update di HF Space
    const fallback = await fetchMovies({ limit, offset: 0, sort_by: 'popular' })
    return { movies: fallback.movies || [], count: (fallback.movies || []).length }
  }
}

export function fetchMovies({
  limit = 24,
  offset = 0,
  search = '',
  sort_by = 'latest',
  genre = '',
  year = '',
  duration = '',
} = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  })
  if (search && search.trim()) params.set('search', search.trim())
  if (sort_by && sort_by !== 'latest') params.set('sort_by', sort_by)
  if (genre && genre !== 'Semua Genre') params.set('genre', genre)
  if (year && year !== 'Semua Tahun') params.set('year', String(year))
  if (duration && duration !== 'Semua Durasi (0–1000 menit)') params.set('duration', duration)
  return apiRequest(`/api/movies?${params.toString()}`)
}

export function fetchMovieDetail(tmdbId) {
  return apiRequest(`/api/movies/${tmdbId}`)
}

export function fetchRecommendations({
  mood,
  goal,
  duration_category,
  genres,
  era_filter,
  top_k = 5,
}) {
  return apiRequest('/api/recommend', {
    method: 'POST',
    body: JSON.stringify({
      mood,
      goal,
      duration_category,
      genres: genres && genres.length > 0 ? genres : [],
      era_filter,
      top_k,
    }),
  })
}

export function sendChatMessage({ message, session_id, active_movie = null }) {
  return apiRequest('/api/chat', {
    method: 'POST',
    timeoutMs: 65000,
    body: JSON.stringify({
      message,
      session_id,
      active_movie,
    }),
  })
}

export function resetChatSession(session_id) {
  return apiRequest('/api/chat/reset', {
    method: 'POST',
    body: JSON.stringify({ session_id }),
  })
}
