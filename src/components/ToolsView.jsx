import { useState, useEffect, useRef } from 'react'
import {
  Check,
  Download,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react'
import AmbientSound from './AmbientSound'
import MusicPlayer from './MusicPlayer'

const MODES = [
  { id: 'focus', label: 'Odak', minutes: 25 },
  { id: 'short', label: 'Kısa Mola', minutes: 5 },
  { id: 'long', label: 'Uzun Mola', minutes: 15 },
]

export default function ToolsView({
  profile,
  onUpdateProfile,
  todos,
  setTodos,
  onExport,
  onImport,
}) {
  const [mode, setMode] = useState(MODES[0])
  const [secondsLeft, setSecondsLeft] = useState(MODES[0].minutes * 60)
  const [running, setRunning] = useState(false)
  const [newTodo, setNewTodo] = useState('')
  const [importFeedback, setImportFeedback] = useState(null)
  const fileInputRef = useRef(null)
  const feedbackTimerRef = useRef(null)
  const endTimeRef = useRef(null)

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current)
    }
  }, [])

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !onImport) return
    const result = await onImport(file)
    setImportFeedback(result)
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current)
    feedbackTimerRef.current = setTimeout(() => setImportFeedback(null), 4000)
  }

  function playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      const now = ctx.currentTime
      ;[523.25, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.001, now + i * 0.16)
        gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.16 + 0.03)
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.55)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now + i * 0.16)
        osc.stop(now + i * 0.16 + 0.6)
      })
      setTimeout(() => ctx.close().catch(() => {}), 1000)
    } catch {
      // ignore audio errors
    }
  }

  useEffect(() => {
    if (!running) {
      endTimeRef.current = null
      return
    }
    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + secondsLeft * 1000
    }
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000))
      setSecondsLeft(remaining)
      if (remaining <= 0) {
        setRunning(false)
        endTimeRef.current = null
        playChime()
      }
    }, 250)
    return () => clearInterval(id)
  }, [running])

  function switchMode(nextMode) {
    endTimeRef.current = null
    setRunning(false)
    setMode(nextMode)
    setSecondsLeft(nextMode.minutes * 60)
  }

  function toggleTimer() {
    if (secondsLeft === 0) {
      const full = mode.minutes * 60
      setSecondsLeft(full)
      endTimeRef.current = Date.now() + full * 1000
      setRunning(true)
      return
    }
    if (!running) {
      endTimeRef.current = Date.now() + secondsLeft * 1000
    } else {
      endTimeRef.current = null
    }
    setRunning((r) => !r)
  }

  function resetTimer() {
    endTimeRef.current = null
    setRunning(false)
    setSecondsLeft(mode.minutes * 60)
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const progress = 1 - secondsLeft / (mode.minutes * 60)

  function handleAddTodo(e) {
    e.preventDefault()
    if (!newTodo.trim()) return
    setTodos([{ id: crypto.randomUUID(), text: newTodo.trim(), done: false }, ...todos])
    setNewTodo('')
  }

  function toggleTodo(id) {
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  function deleteTodo(id) {
    setTodos(todos.filter((t) => t.id !== id))
  }

  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Araçlar</h1>
          <p className="text-sm text-zinc-400">
            Odak zamanlayıcısı, ortam sesleri, müzik kutusu ve yedekleme.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Yedek Yükle
          </button>
          <button
            onClick={onExport}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Verileri İndir (JSON)
          </button>
        </div>
      </div>

      {importFeedback && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-medium border animate-fade-up ${
            importFeedback.ok
              ? 'bg-emerald-500/10 border-emerald-400/25 text-emerald-300'
              : 'bg-rose-500/10 border-rose-400/25 text-rose-300'
          }`}
        >
          {importFeedback.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pomodoro Timer */}
        <section className="glass-card rounded-2xl p-6 flex flex-col items-center text-center">
          <div className="inline-flex p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] mb-6">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => switchMode(m)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  mode.id === m.id
                    ? 'accent-bg'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="font-mono text-6xl md:text-7xl font-medium tracking-tight text-white tabular-nums mb-4">
            {mm}:{ss}
          </div>

          <div className="w-full max-w-xs h-1.5 rounded-full bg-white/[0.07] overflow-hidden mb-6">
            <div
              className="h-full accent-bg transition-all duration-500"
              style={{ width: `${Math.min(100, progress * 100)}%` }}
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTimer}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-sm font-semibold transition-colors cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Duraklat' : secondsLeft === 0 ? 'Tekrar Başlat' : 'Başlat'}
            </button>
            <button
              onClick={resetTimer}
              className="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 transition-colors cursor-pointer"
              title="Sıfırla"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Full Todo Manager */}
        <section className="glass-card rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Yapılacaklar Listesi</h2>
            <span className="text-xs text-zinc-400">
              {todos.filter((t) => t.done).length} / {todos.length} tamamlandı
            </span>
          </div>

          <form onSubmit={handleAddTodo} className="flex gap-2 mb-4">
            <input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="Yeni görev yaz..."
              className="flex-1 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <button
              type="submit"
              className="px-3.5 rounded-xl accent-bg hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {todos.map((todo) => (
              <div
                key={todo.id}
                className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:border-white/[0.1] transition-colors"
              >
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <span
                    className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      todo.done
                        ? 'accent-bg border-transparent'
                        : 'border-zinc-600'
                    }`}
                  >
                    {todo.done && <Check className="w-3 h-3" />}
                  </span>
                  <span
                    className={`text-sm truncate ${
                      todo.done ? 'line-through text-zinc-500' : 'text-zinc-100'
                    }`}
                  >
                    {todo.text}
                  </span>
                </button>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {todos.length === 0 && (
              <p className="text-xs text-zinc-500 text-center py-6">
                Tüm görevler tamamlandı!
              </p>
            )}
          </div>
        </section>
      </div>

      <AmbientSound />
      <MusicPlayer
        musicUrl={profile?.musicUrl || ''}
        onChangeMusicUrl={(musicUrl) => onUpdateProfile?.({ musicUrl })}
      />
    </div>
  )
}
