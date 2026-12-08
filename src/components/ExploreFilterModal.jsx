import React, { useState, useEffect } from 'react'
import { X, Filter, RotateCcw } from 'lucide-react'
import {
  EXPLORE_SORT_OPTIONS,
  EXPLORE_GENRES,
  EXPLORE_YEARS,
  DURATION_OPTIONS,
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
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl flex flex-col overflow-hidden rounded-3xl bg-[#0e0e10] border border-white/10 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.98)]"
      >
        {/* Header Tetap di Atas */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 sm:px-6 py-4 bg-[#111113] shrink-0">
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

        {/* Badan Modal: 1 Area Scroll Utuh (Urutan: Urutkan -> Genre -> Durasi -> Tahun Rilis) */}
        <div className="max-h-[75vh] overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {/* 1. Urutkan Berdasarkan (single-select, pill w-fit, tanpa ceklis) */}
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

          {/* 2. Genre (single-select, pill w-fit, tanpa ceklis) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              Genre
            </p>
            <div className="flex flex-wrap gap-2">
              {EXPLORE_GENRES.map((g) => {
                const active = draft.genre === g
                return (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft((d) => ({ ...d, genre: g }))}
                    className={active ? PILL_ACTIVE : PILL_IDLE}
                  >
                    {g}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. Durasi (single-select, pill w-fit, tanpa ceklis) */}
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
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 4. Tahun Rilis (single-select, menyatu langsung tanpa kotak & tanpa scroll terpisah) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              Tahun Rilis
            </p>
            <div className="flex flex-wrap gap-2">
              {EXPLORE_YEARS.map((y) => {
                const active = draft.year === y
                return (
                  <button
                    key={y}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft((d) => ({ ...d, year: y }))}
                    className={active ? PILL_ACTIVE : PILL_IDLE}
                  >
                    {y}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Footer Tetap di Bawah: Reset, Batal, Terapkan */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#09090b] px-5 sm:px-6 py-4 shrink-0">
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
              className="rounded-full bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs sm:text-sm font-bold text-white transition active:scale-[0.98]"
            >
              Terapkan
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
