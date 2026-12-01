import React, { useState, useEffect, useRef } from 'react'
import {
  MessageSquareText,
  X,
  RotateCcw,
  Send,
  Lock,
  Sparkles,
  Bot,
  Cpu,
  ShieldCheck,
} from 'lucide-react'
import { sendChatMessage, resetChatSession } from '../lib/api'

function generateStatelessSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

const INITIAL_BOT_MESSAGE = {
  id: 'welcome',
  role: 'ai',
  text: 'Halo! Aku **AI Movie Buddy**. Mau bahas alur cerita, sinopsis, nasib tokoh, atau penjelasan ending film apa nih dari korpus 5.305 film kita?',
  source: 'AI Movie Buddy (RAG DRP 5 Model)',
  fromCache: false,
}

// Renderer aman untuk **bold**, *italic*, dan baris baru tanpa dangerouslySetInnerHTML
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
              <em key={i} className="italic text-sky-200">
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

export default function ChatbotWidget({ isOpen, onOpenChange, pendingMovieToDiscuss, onClearPendingMovie }) {
  // Sesi 100% stateless di memori React (otomatis terhapus saat reload, TANPA localStorage)
  const [sessionId] = useState(() => generateStatelessSessionId())
  const [messages, setMessages] = useState([INITIAL_BOT_MESSAGE])
  const [activeMovie, setActiveMovie] = useState(null)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [resetting, setResetting] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, sending, isOpen])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  // Jika dibuka dari tombol "Diskusikan Alur di AI Movie Buddy" di Detail Film
  useEffect(() => {
    if (!pendingMovieToDiscuss || !isOpen) return
    const movieTitle = pendingMovieToDiscuss
    onClearPendingMovie?.()
    handleSendText(`aku baru selesai menonton film ${movieTitle}`)
  }, [pendingMovieToDiscuss, isOpen])

  const handleSendText = async (rawText) => {
    const trimmed = rawText.trim()
    if (!trimmed || sending) return

    const userMsgObj = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    }
    setMessages((prev) => [...prev, userMsgObj])
    setInput('')
    setSending(true)

    try {
      const res = await sendChatMessage({
        message: trimmed,
        session_id: sessionId,
        active_movie: activeMovie,
      })
      if (res.active_movie !== undefined) {
        setActiveMovie(res.active_movie || null)
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'ai',
          text: res.reply || 'Maaf, tidak ada respons dari asisten.',
          source: res.source || 'AI Movie Buddy',
          path: res.path || '',
          fromCache: Boolean(res.from_cache),
        },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'ai',
          text: `Maaf, koneksi ke server chatbot sedang terkendala (${err.message}). Silakan coba kirim ulang pesan kamu ya!`,
          source: 'Status Koneksi',
          fromCache: false,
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
      // Tetap reset state lokal meskipun server sedang sibuk
    } finally {
      setActiveMovie(null)
      setMessages([
        {
          id: `rst-${Date.now()}`,
          role: 'ai',
          text: 'Riwayat chat telah direset. Mau bahas alur cerita, tokoh, atau ending film apa nih sekarang?',
          source: 'Sesi Direset (Stateless)',
          fromCache: false,
        },
      ])
      setResetting(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      {/* Jendela Chatbot Terbuka (Wireframe Gambar 8) */}
      {isOpen && (
        <div className="mb-3 flex flex-col w-[calc(100vw-2rem)] sm:w-[410px] h-[min(78vh,580px)] overflow-hidden rounded-3xl bg-[#0a0f1d]/95 backdrop-blur-xl border border-blue-500/30 shadow-[0_24px_80px_-12px_rgba(0,0,0,0.95)]">
          {/* Header Biru-Gelap */}
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#0f1d3d] via-[#102247] to-[#0c1630] border-b border-white/10 px-4 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#38bdf8] text-white shadow-electric-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-extrabold text-white">
                  AI Movie Buddy
                </h3>
                <p className="truncate text-[11px] font-medium text-[#38bdf8]">
                  Asisten RAG · 4 Guardrails &amp; DRP 5 Model
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                disabled={resetting || sending}
                title="Reset Chat"
                className="inline-flex items-center gap-1 rounded-xl bg-white/[0.07] hover:bg-red-500/20 border border-white/10 hover:border-red-400/40 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:text-red-200 transition disabled:opacity-50"
              >
                <RotateCcw className={`h-3 w-3 ${resetting ? 'animate-spin' : ''}`} />
                Reset Chat
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Tutup jendela chatbot"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.07] hover:bg-white/[0.15] border border-white/10 text-slate-300 hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Bar Status Konteks Film Terkunci (DST) & Sesi Stateless (Gambar 8) */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#060913]/90 border-b border-white/10 px-4 py-2 text-[11px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <Lock className={`h-3.5 w-3.5 shrink-0 ${activeMovie ? 'text-[#38bdf8]' : 'text-slate-500'}`} />
              <span className="text-slate-400 shrink-0">Konteks DST:</span>
              <span
                className={`truncate font-bold ${
                  activeMovie ? 'text-white' : 'text-slate-500 italic font-normal'
                }`}
              >
                {activeMovie || 'Belum ada film terkunci'}
              </span>
            </div>
            <span className="shrink-0 rounded-full bg-white/[0.04] border border-white/10 px-2 py-0.5 text-[10px] text-slate-400">
              Sesi Stateless · Reset saat Reload
            </span>
          </div>

          {/* Area Percakapan */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#060913]/40">
            {messages.map((m) => {
              const isUser = m.role === 'user'
              const isGuardrail = String(m.source || '').toLowerCase().includes('guardrail')
              return (
                <div
                  key={m.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      isUser
                        ? 'bg-[#2563eb] text-white rounded-br-sm shadow-electric-sm'
                        : 'bg-[#111827] text-slate-100 border border-white/10 rounded-bl-sm'
                    }`}
                  >
                    <div>{renderFormattedText(m.text)}</div>

                    {/* Footer Model Aktif & Sumber Plot Wikipedia */}
                    {!isUser && m.source && (
                      <div className="mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-1.5 text-[10px] text-slate-400">
                        <span className="inline-flex items-center gap-1 font-medium text-[#38bdf8]">
                          {isGuardrail ? (
                            <ShieldCheck className="h-3 w-3 shrink-0" />
                          ) : (
                            <Cpu className="h-3 w-3 shrink-0" />
                          )}
                          Model Aktif: {m.source}
                        </span>
                        <span className="text-slate-500">Sumber: Plot Wikipedia</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {/* Indikator Loading Animasi */}
            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm bg-[#111827] border border-white/10 px-4 py-3 flex items-center gap-2 text-xs text-slate-300">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] animate-bounce" />
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Menelusuri indeks FAISS &amp; menyusun jawaban...
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Saran Cepat saat ada film terkunci */}
          {activeMovie && !sending && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-white/5 bg-[#0a0f1d] px-3 py-2">
              {[
                'Ceritain awal filmnya dong',
                'Jelasin endingnya gimana',
                `Sinopsis ${activeMovie}`,
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSendText(chip)}
                  className="shrink-0 rounded-full bg-white/[0.05] hover:bg-[#2563eb]/25 border border-white/10 hover:border-[#38bdf8]/40 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white transition"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Input Pesan */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-white/10 bg-[#0d1426] px-3 py-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              placeholder="Tanya sinopsis, awal, tokoh, atau ending film..."
              className="flex-1 rounded-xl bg-[#060913] border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-[#3b82f6] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 disabled:opacity-60 transition"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Kirim pesan"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563eb] hover:bg-[#3b82f6] disabled:opacity-40 text-white shadow-electric-sm transition active:scale-95"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Tombol Floating Pojok Kanan Bawah */}
      <button
        type="button"
        onClick={() => onOpenChange(!isOpen)}
        aria-label={isOpen ? 'Tutup AI Movie Buddy' : 'Buka AI Movie Buddy'}
        className={`group flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#3b82f6] hover:from-[#1d4ed8] hover:to-[#2563eb] border border-[#38bdf8]/50 px-5 py-3.5 text-sm font-extrabold text-white transition active:scale-95 ${
          isOpen ? 'shadow-electric-sm' : 'btn-electric-glow'
        }`}
      >
        {isOpen ? (
          <>
            <X className="h-4 w-4" />
            <span>Tutup Chat</span>
          </>
        ) : (
          <>
            <MessageSquareText className="h-4 w-4" />
            <span>AI Movie Buddy</span>
            <Sparkles className="h-3.5 w-3.5 text-sky-200" />
          </>
        )}
      </button>
    </div>
  )
}
