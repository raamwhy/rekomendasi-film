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
        className={`relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-gradient-to-br from-zinc-900 via-[#111113] to-black border border-white/10 flex flex-col items-center justify-center p-4 text-center ${className}`}
      >
        <div className="relative z-10 flex flex-col items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-800/80 border border-white/10 text-blue-500">
            <Film className="h-5 w-5" />
          </div>
          <p className="line-clamp-3 text-xs font-semibold leading-snug text-zinc-200">
            {title || 'Film'}
          </p>
          {releaseYear && (
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
              {releaseYear}
            </span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-zinc-900 ${className}`}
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
