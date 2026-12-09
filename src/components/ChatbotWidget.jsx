import React, { useState, useEffect, useRef, useMemo } from 'react'
import {
  MessageCircle,
  X,
  RotateCcw,
  Send,
  Film,
  Bot,
  CheckCircle2,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import { sendChatMessage, resetChatSession } from '../lib/api'

function generateSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function formatFriendlyModelLabel(rawSource) {
  const s = String(rawSource || '').trim()
  if (!s) return 'MoviMood Buddy'
  const low = s.toLowerCase()
  if (low.includes('guardrail')) return 'Batas Topik Diskusi'
  if (low.includes('dst')) return 'Asisten Diskusi Film'
  if (low.includes('offline') || low.includes('lapis 6')) return 'Arsip Ringkasan Lokal'
  return (
    s
      .replace(/\s*\[Response Cache\]/gi, '')
      .replace(/\s*\([^)]*\)\s*$/g, '')
      .trim() || 'MoviMood Buddy'
  )
}

const INITIAL_BOT_MESSAGE = {
  id: 'welcome',
  role: 'ai',
  text: 'Halo! Aku **MoviMood Buddy**. Mau bahas alur cerita, sinopsis, tokoh, atau penjelasan ending film apa nih?',
  source: 'Asisten Diskusi Film',
}

function renderFormattedText(text) {
  const lines = String(text || '').split('\n')
  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\*\*.*?\*\*|\*[^*]+?\*)/g)
    return (
      <React.Fragment key={lineIdx}>
        {tokens.map((tok, i) => {
          if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
            return (
              <strong key={i} className="font-bold text-white">
                {tok.slice(2, -2)}
              </strong>
            )
          }
          if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
            return (
              <em key={i} className="italic text-blue-300">
                {tok.slice(1, -1)}
              </em>
            )
          }
          return <React.Fragment key={i}>{tok}</React.Fragment>
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    )
  })
}

export default function ChatbotWidget({
  isOpen,
  onOpenChange,
  pendingMovieToDiscuss,
  onClearPendingMovie,
  hideFloatingButton = false,
}) {
  const [sessionId] = useState(() => generateSessionId())
  const [messages, setMessages] = useState([INITIAL_BOT_MESSAGE])
  const [activeMovieInternal, setActiveMovieInternal] = useState(null)
  const [activeMovieDisplay, setActiveMovieDisplay] = useState(null)
  const [dismissedSuggestions, setDismissedSuggestions] = useState([])
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [resetting, setResetting] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const EMPTY_MOVIE_PROMPT = 'Aku mau bahas film [judul]'

  const allSuggestions = useMemo(() => {
    if (!activeMovieDisplay) {
      return [
        {
          key: 'pick-movie-template',
          text: EMPTY_MOVIE_PROMPT,
          mode: 'fill-template',
        },
      ]
    }
    return [
      { key: 'opening', text: 'Ceritain awal filmnya dong', mode: 'send' },
      { key: 'ending', text: 'Jelasin endingnya gimana', mode: 'send' },
      { key: 'synopsis', text: `Sinopsis ${activeMovieDisplay}`, mode: 'send' },
    ]
  }, [activeMovieDisplay])

  const visibleSuggestions = useMemo(
    () => allSuggestions.filter((item) => !dismissedSuggestions.includes(item.key)),
    [allSuggestions, dismissedSuggestions]
  )

  useEffect(() => {
    setDismissedSuggestions([])
  }, [activeMovieDisplay])

  // Kunci scroll latar belakang saat fullscreen (mobile selalu fullscreen saat terbuka, desktop saat isFullscreen)
  useEffect(() => {
    if (!isOpen) {
      setIsFullscreen(false)
      return
    }
    const updateBodyScroll = () => {
      const isMobileViewport = window.innerWidth < 768
      document.body.style.overflow = isMobileViewport || isFullscreen ? 'hidden' : ''
    }
    updateBodyScroll()
    window.addEventListener('resize', updateBodyScroll)
    return () => {
      window.removeEventListener('resize', updateBodyScroll)
      document.body.style.overflow = ''
    }
  }, [isOpen, isFullscreen])

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, sending, isOpen, isFullscreen])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (!pendingMovieToDiscuss || !isOpen) return
    const movieTitle = pendingMovieToDiscuss
    onClearPendingMovie?.()
    handleSendText(`aku baru selesai menonton film ${movieTitle}`)
  }, [pendingMovieToDiscuss, isOpen])

  const handleSendText = async (rawText) => {
    const trimmed = rawText.trim()
    if (!trimmed || sending) return

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: trimmed },
    ])
    setInput('')
    setSending(true)

    try {
      const res = await sendChatMessage({
        message: trimmed,
        session_id: sessionId,
        active_movie: activeMovieInternal,
      })
      if (res.active_movie !== undefined) {
        setActiveMovieInternal(res.active_movie || null)
        setActiveMovieDisplay(res.active_movie_display || res.active_movie || null)
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'ai',
          text: res.reply || 'Maaf, belum ada balasan dari asisten.',
          source: formatFriendlyModelLabel(res.source),
        },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'ai',
          text: `Maaf, koneksi ke asisten sedang terkendala (${err.message}). Silakan coba kirim ulang ya!`,
          source: 'Status Koneksi',
        },
      ])
    } finally {
      setSending(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    handleSendText(input)
  }

  const handleReset = async () => {
    if (resetting || sending) return
    setResetting(true)
    try {
      await resetChatSession(sessionId)
    } catch {
      // Tetap bersihkan percakapan di layar
    } finally {
      setActiveMovieInternal(null)
      setActiveMovieDisplay(null)
      setDismissedSuggestions([])
      setMessages([
        {
          id: `rst-${Date.now()}`,
          role: 'ai',
          text: 'Obrolan sudah direset. Mau bahas alur cerita, tokoh, atau ending film apa sekarang?',
          source: 'Asisten Diskusi Film',
        },
      ])
      setResetting(false)
    }
  }

  const handleSuggestionClick = (item) => {
    if (item.mode === 'fill-template') {
      const templateText = item.text
      const placeholder = '[judul]'
      const start = templateText.indexOf(placeholder)
      const end = start >= 0 ? start + placeholder.length : templateText.length
      setInput(templateText)
      if (inputRef.current) {
        inputRef.current.focus()
      }
      requestAnimationFrame(() => {
        const el = inputRef.current
        if (el) {
          el.focus()
          if (start >= 0) {
            el.setSelectionRange(start, end)
          }
        }
      })
      return
    }
    handleSendText(item.text)
  }

  const handleDismissSuggestion = (e, key) => {
    e.stopPropagation()
    setDismissedSuggestions((prev) => (prev.includes(key) ? prev : [...prev, key]))
  }

  if (!isOpen && hideFloatingButton) return null

  const showSuggestions = Boolean(!sending && visibleSuggestions.length > 0)

  // Mode tertutup: tombol ikon chat bulat melayang di pojok kanan bawah
  if (!isOpen) {
    return (
      <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50">
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Buka MoviMood Buddy"
          title="MoviMood Buddy"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 hover:bg-blue-500 border border-blue-400/40 text-white btn-electric-glow transition active:scale-95"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      </div>
    )
  }

  // Mode terbuka:
  // - Mobile (< md): selalu fullscreen 100dvh menutupi seluruh layar (z-[70])
  // - Desktop (md+): melayang pojok kanan bawah secara default, atau fullscreen penuh saat isFullscreen === true
  const windowPositionClass = isFullscreen
    ? 'fixed inset-0 w-full h-[100dvh] md:w-screen md:h-screen rounded-none border-0 z-[70]'
    : 'fixed inset-0 w-full h-[100dvh] rounded-none border-0 z-[70] md:inset-auto md:bottom-6 md:right-6 md:w-[400px] md:h-[min(80vh,590px)] md:rounded-3xl md:border md:border-white/15 md:z-50 md:shadow-[0_24px_80px_-12px_rgba(0,0,0,0.98)]'

  const innerContainerClass = isFullscreen ? 'md:max-w-4xl md:mx-auto w-full' : 'w-full'

  return (
    <div className={`flex flex-col overflow-hidden bg-black ${windowPositionClass}`}>
      {/* Header & Bar Film Dibahas menyatu dalam 1 warna abu gelap tanpa garis pemisah */}
      <div className="bg-[#141416] px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3 shrink-0">
        <div className={`${innerContainerClass} space-y-2.5`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-extrabold text-white">
                  MoviMood Buddy
                </h3>
                <p className="truncate text-[11px] font-medium text-blue-400">
                  Asisten Diskusi Film
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                disabled={resetting || sending}
                title="Reset Chat"
                className="inline-flex items-center gap-1 rounded-full bg-zinc-900 hover:bg-red-500/20 border border-white/10 hover:border-red-400/40 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-200 hover:text-red-200 transition disabled:opacity-50"
              >
                <RotateCcw className={`h-3 w-3 ${resetting ? 'animate-spin' : ''}`} />
                Reset Chat
              </button>

              {/* Toggle Fullscreen / Minimize khusus Desktop (disembunyikan di mobile) */}
              <button
                type="button"
                onClick={() => setIsFullscreen((v) => !v)}
                aria-label={isFullscreen ? 'Kecilkan jendela chat' : 'Perbesar layar penuh'}
                title={isFullscreen ? 'Kecilkan' : 'Layar Penuh'}
                className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white transition"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsFullscreen(false)
                  onOpenChange(false)
                }}
                aria-label="Tutup MoviMood Buddy"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] min-w-0">
            <Film className={`h-3.5 w-3.5 shrink-0 ${activeMovieDisplay ? 'text-blue-400' : 'text-zinc-500'}`} />
            <span className="text-zinc-400 shrink-0">Film dibahas:</span>
            <span
              className={`truncate font-bold ${
                activeMovieDisplay ? 'text-white' : 'text-zinc-500 italic font-normal'
              }`}
            >
              {activeMovieDisplay || 'Belum ada film dipilih'}
            </span>
          </div>
        </div>
      </div>

      {/* Area Percakapan + Saran Cepat Transparan Mengambang di Bawah Area Chat */}
      <div className="relative flex-1 min-h-0 bg-black flex flex-col">
        <div
          className={`flex-1 overflow-y-auto px-4 pt-4 bg-black ${
            showSuggestions ? 'pb-16' : 'pb-4'
          }`}
        >
          <div className={`${innerContainerClass} space-y-3.5`}>
            {messages.map((m) => {
              const isUser = m.role === 'user'
              return (
                <div
                  key={m.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] ${
                      isFullscreen ? 'md:max-w-[75%]' : ''
                    } rounded-2xl px-3.5 py-2.5 text-[13px] md:text-sm leading-relaxed ${
                      isUser
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : 'bg-[#18181b] text-zinc-100 border border-white/10 rounded-bl-sm'
                    }`}
                  >
                    <div>{renderFormattedText(m.text)}</div>

                    {!isUser && m.source && (
                      <div className="mt-2 pt-2 border-t border-white/10 flex items-center text-[10px] text-zinc-400">
                        <span className="inline-flex items-center gap-1 font-medium text-blue-400">
                          <CheckCircle2 className="h-3 w-3 shrink-0" />
                          {m.source}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm bg-[#18181b] border border-white/10 px-4 py-3 flex items-center gap-2 text-xs text-zinc-300">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce" />
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    Sedang menyiapkan jawaban...
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Barisan Saran Pertanyaan Cepat */}
        {showSuggestions && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-transparent px-3 pb-1.5 pt-1">
            <div className={`${innerContainerClass}`}>
              <div
                className={`pointer-events-auto flex items-center gap-2.5 pt-2 pb-2 px-1 ${
                  activeMovieDisplay ? 'overflow-x-auto thin-x-scrollbar' : 'overflow-x-visible'
                }`}
              >
                {visibleSuggestions.map((item) => (
                  <div key={item.key} className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSuggestionClick(item)}
                      className="rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/15 px-3.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:text-white transition-colors"
                    >
                      {item.text}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDismissSuggestion(e, item.key)}
                      aria-label={`Tutup saran ${item.text}`}
                      className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-800 hover:bg-zinc-700 border border-white/20 text-zinc-200 hover:text-white transition"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Pesan (minimal 16px text-base di mobile anti-zoom iOS Safari + safe-area bottom) */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#141416] px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0"
      >
        <div className={`${innerContainerClass} flex items-center gap-2`}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
            placeholder="Tanya sinopsis, awal, tokoh, atau ending film..."
            className="flex-1 rounded-full bg-black border border-white/10 px-4 py-2.5 text-base md:text-sm text-white placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 disabled:opacity-60 transition"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            aria-label="Kirim pesan"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition active:scale-95"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  )
}
