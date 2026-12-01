import React, { useState, useEffect } from 'react'
import { Film } from 'lucide-react'
import { getPosterUrl } from '../lib/api'

export default function MoviePoster({
  posterPath,
  title,
  releaseYear,
  className = '',
  imgClassName = '',
  size = 'w500',
}) {
  const [failed, setFailed] = useState(false)
  const src = getPosterUrl(posterPath, size)

  useEffect(() => {
    setFailed(false)
  }, [posterPath])

  if (!src || failed) {
    return (
      <div
        className={`relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#0e1b38] via-[#091124] to-[#050812] border border-blue-500/20 flex flex-col items-center justify-center p-4 text-center ${className}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(56,189,248,0.18),transparent_55%)]" />
        <div className="relative z-10 flex flex-col items-center gap-2.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 border border-blue-400/25 text-[#38bdf8]">
            <Film className="h-6 w-6" />
          </div>
          <p className="line-clamp-3 text-xs font-semibold leading-snug text-slate-200">
            {title || 'Film'}
          </p>
          {releaseYear && (
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400">
              {releaseYear}
            </span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-[#0d1527] ${className}`}
    >
      <img
        src={src}
        alt={title || 'Poster Film'}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-transform duration-500 ${imgClassName}`}
      />
    </div>
  )
}
