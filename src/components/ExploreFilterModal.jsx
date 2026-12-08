import React, { useState, useEffect } from 'react'
import { X, Filter, RotateCcw } from 'lucide-react'
import {
  EXPLORE_SORT_OPTIONS,
  EXPLORE_GENRES,
  EXPLORE_YEARS,
  DURATION_OPTIONS,
  formatDurationLabel,
} from '../lib/api'

export const DEFAULT_EXPLORE_FILTERS = {
  sortBy: 'latest',
  genre: 'Semua Genre',
  year: 'Semua Tahun',
  duration: 'Semua Durasi (0–1000 menit)',
}

const PILL_IDLE =
  'w-fit rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800 hover:text-white transition-colors'
const PILL_ACTIVE =
  'w-fit rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold bg-blue-600 text-white border border-blue-600 transition-colors'

export default function ExploreFilterModal({ isOpen, initialFilters, onClose, onApply }) {
  const [draft, setDraft] = useState(initialFilters || DEFAULT_EXPLORE_FILTERS)

  useEffect(() => {
    if (isOpen) {
      setDraft(initialFilters || DEFAULT_EXPLORE_FILTERS)
    }
  }, [isOpen, initialFilters])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleReset = () => {
    setDraft({ ...DEFAULT_EXPLORE_FILTERS })
  }

  const handleApply = () => {
    onApply(draft)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Filter"
      onClick={onClose}
    >
      {/* Modal Full Hitam Pekat (bg-black) tanpa garis horizontal pemisah */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl flex flex-col overflow-hidden rounded-3xl bg-black border border-white/10 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.98)]"
      >
        {/* Header Tetap di Atas (tanpa border-b) */}
        <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-3 bg-black shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900 border border-white/10 text-blue-400">
              <Filter className="h-4 w-4" />
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-white">Filter</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela filter"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Badan Modal: 1 Area Scroll Utuh */}
        <div className="max-h-[75vh] overflow-y-auto px-5 sm:px-6 py-4 space-y-6 bg-black">
          {/* 1. Urutkan Berdasarkan (Bawaan, Terbaru, Populer, Rating Tertinggi) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              Urutkan Berdasarkan
            </p>
            <div className="flex flex-wrap gap-2">
              {EXPLORE_SORT_OPTIONS.map((opt) => {
                const active = draft.sortBy === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft((d) => ({ ...d, sortBy: opt.value }))}
                    className={active ? PILL_ACTIVE : PILL_IDLE}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Genre (Semua + 16 genre Bahasa Inggris standar TMDb) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              Genre
            </p>
            <div className="flex flex-wrap gap-2">
              {EXPLORE_GENRES.map((g) => {
                const active = draft.genre === g
                const label = g === 'Semua Genre' ? 'Semua' : g
                return (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft((d) => ({ ...d, genre: g }))}
                    className={active ? PILL_ACTIVE : PILL_IDLE}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. Durasi (Semua + 3 rentang durasi) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              Durasi
            </p>
            <div className="flex flex-wrap gap-2">
              {DURATION_OPTIONS.map((opt) => {
                const active = draft.duration === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft((d) => ({ ...d, duration: opt }))}
                    className={active ? PILL_ACTIVE : PILL_IDLE}
                  >
                    {formatDurationLabel(opt)}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 4. Tahun Rilis (Semua + 2026 turun ke 2000) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              Tahun Rilis
            </p>
            <div className="flex flex-wrap gap-2">
              {EXPLORE_YEARS.map((y) => {
                const active = draft.year === y
                const label = y === 'Semua Tahun' ? 'Semua' : y
                return (
                  <button
                    key={y}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft((d) => ({ ...d, year: y }))}
                    className={active ? PILL_ACTIVE : PILL_IDLE}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Footer Tetap di Bawah (tanpa border-t) */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-black px-5 sm:px-6 pt-3 pb-5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 hover:text-white transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/10 px-4 py-2 text-xs sm:text-sm font-semibold text-zinc-200 transition"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="rounded-full bg-blue-600 hover:bg-blue-500 border border-blue-600 px-5 py-2 text-xs sm:text-sm font-bold text-white transition active:scale-[0.98]"
            >
              Terapkan
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
