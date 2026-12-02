import React, { useState, useEffect } from 'react'
import { X, Filter, RotateCcw, Check } from 'lucide-react'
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Filter"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[88vh] flex flex-col overflow-hidden rounded-3xl bg-[#0b1222] border border-white/15 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.95)]"
      >
        {/* Header: Judul "Filter" saja + Ikon Corong Filter */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 sm:px-6 py-4 bg-[#0d162a]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600/20 border border-blue-500/35 text-[#38bdf8]">
              <Filter className="h-4 w-4" />
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-white">Filter</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela filter"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-slate-300 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body: Semua kategori memakai Checkbox/Pill SINGLE-SELECT */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {/* 1. Urutkan Berdasarkan (4 opsi single-select) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-300">
              Urutkan Berdasarkan
            </p>
            <div className="grid grid-cols-2 gap-2">
              {EXPLORE_SORT_OPTIONS.map((opt) => {
                const active = draft.sortBy === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft((d) => ({ ...d, sortBy: opt.value }))}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left border transition ${
                      active
                        ? 'bg-blue-600/20 border-[#3b82f6] text-white shadow-electric-sm'
                        : 'bg-[#111827] border-white/10 text-slate-300 hover:border-blue-500/40'
                    }`}
                  >
                    <SingleSelectDot active={active} />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold leading-tight">{opt.label}</p>
                      <p className="text-[10.5px] text-slate-400 truncate mt-0.5">{opt.desc}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Genre (Semua Genre + 18 Genre Bahasa Indonesia — SINGLE-SELECT) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-300">
              Genre
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EXPLORE_GENRES.map((g) => {
                const active = draft.genre === g
                return (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft((d) => ({ ...d, genre: g }))}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold border transition ${
                      active
                        ? 'bg-blue-600/20 border-[#38bdf8]/70 text-white'
                        : 'bg-[#111827] border-white/10 text-slate-300 hover:border-blue-500/40'
                    }`}
                  >
                    <SingleSelectDot active={active} />
                    <span className="truncate">{g}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. Tahun Rilis (Semua Tahun + 2026 turun ke 2000 = 28 opsi — SINGLE-SELECT scrollable) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-300">
              Tahun Rilis
            </p>
            <div className="max-h-44 overflow-y-auto rounded-2xl bg-[#070c18] border border-white/10 p-2.5">
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {EXPLORE_YEARS.map((y) => {
                  const active = draft.year === y
                  const isAll = y === 'Semua Tahun'
                  return (
                    <button
                      key={y}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDraft((d) => ({ ...d, year: y }))}
                      className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold border transition ${
                        isAll ? 'col-span-3 sm:col-span-4' : ''
                      } ${
                        active
                          ? 'bg-blue-600/20 border-[#38bdf8]/70 text-white'
                          : 'bg-[#111827] border-white/10 text-slate-300 hover:border-blue-500/40'
                      }`}
                    >
                      <SingleSelectDot active={active} />
                      <span className="truncate">{y}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* 4. Durasi (4 opsi — SINGLE-SELECT) */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-300">
              Durasi
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DURATION_OPTIONS.map((opt) => {
                const active = draft.duration === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft((d) => ({ ...d, duration: opt }))}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold border transition ${
                      active
                        ? 'bg-blue-600/20 border-[#38bdf8]/70 text-white'
                        : 'bg-[#111827] border-white/10 text-slate-300 hover:border-blue-500/40'
                    }`}
                  >
                    <SingleSelectDot active={active} />
                    <span className="truncate">{opt}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Footer Tombol Reset, Batal, dan Terapkan */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#080e1b] px-5 sm:px-6 py-4">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 transition"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="rounded-xl bg-[#2563eb] hover:bg-[#3b82f6] px-5 py-2 text-xs sm:text-sm font-bold text-white shadow-electric-sm transition active:scale-[0.98]"
            >
              Terapkan
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SingleSelectDot({ active }) {
  return (
    <span
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
        active
          ? 'bg-[#2563eb] border-[#38bdf8] text-white'
          : 'border-slate-500 bg-transparent'
      }`}
    >
      {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
    </span>
  )
}
