import { useState, useMemo } from 'react'
import { Calendar, Pencil, Plus, Trash2, X } from 'lucide-react'
import { formatShortDate, getLocalDateStr } from '../data/store'

const MOODS = ['✨', '🌙', '💛', '🌊', '☕', '🎵', '📸', '🚀']

export default function MemoriesView({ memories, setMemories }) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(() => getLocalDateStr())
  const [mood, setMood] = useState('✨')
  const [note, setNote] = useState('')

  const sortedMemories = useMemo(
    () => [...memories].sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [memories]
  )

  function resetForm() {
    setEditingId(null)
    setTitle('')
    setDate(getLocalDateStr())
    setMood('✨')
    setNote('')
    setIsFormOpen(false)
  }

  function startEdit(memory) {
    setEditingId(memory.id)
    setTitle(memory.title)
    setDate(memory.date || getLocalDateStr())
    setMood(memory.mood || '✨')
    setNote(memory.note || '')
    setIsFormOpen(true)
  }

  function handleSave(e) {
    e.preventDefault()
    if (!title.trim() || !note.trim()) return

    if (editingId) {
      setMemories(
        memories
          .map((m) =>
            m.id === editingId
              ? { ...m, title: title.trim(), date, mood, note: note.trim() }
              : m
          )
          .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      )
    } else {
      const next = {
        id: crypto.randomUUID(),
        title: title.trim(),
        date,
        mood,
        note: note.trim(),
      }
      setMemories(
        [next, ...memories].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      )
    }
    resetForm()
  }

  function deleteMemory(id) {
    setMemories(memories.filter((m) => m.id !== id))
    if (editingId === id) resetForm()
  }

  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Anılar</h1>
          <p className="text-sm text-zinc-400">Özel günler ve unutmak istemediğin anlar.</p>
        </div>
        <button
          onClick={() => (isFormOpen ? resetForm() : setIsFormOpen(true))}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl accent-bg hover:opacity-90 text-sm font-medium transition-opacity cursor-pointer"
        >
          {isFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isFormOpen ? 'Vazgeç' : 'Anı Ekle'}
        </button>
      </div>

      {isFormOpen && (
        <form onSubmit={handleSave} className="glass-card p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Anı başlığı..."
              className="sm:col-span-2 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="O gün neler oldu? Küçük bir not bırak..."
            rows={3}
            className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none resize-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`w-9 h-9 rounded-xl text-base flex items-center justify-center transition-all border cursor-pointer ${
                    mood === m
                      ? 'accent-soft scale-105'
                      : 'bg-white/[0.04] border-white/[0.06] hover:bg-white/[0.08]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              {editingId ? 'Güncelle' : 'Kaydet'}
            </button>
          </div>
        </form>
      )}

      {/* Timeline */}
      <div className="relative space-y-4 pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-[var(--accent)]/60 before:via-zinc-700/60 before:to-transparent">
        {sortedMemories.map((memory) => (
          <div key={memory.id} className="relative glass-card glass-card-hover p-5">
            <span className="absolute -left-[22px] top-6 w-3 h-3 rounded-full accent-bg ring-4 ring-[var(--bg-base)]" />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center text-xl shrink-0">
                  {memory.mood}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-medium text-white">{memory.title}</h3>
                  <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    <span>{formatShortDate(memory.date)}</span>
                  </div>
                  <p className="text-sm text-zinc-300/90 mt-2.5 leading-relaxed whitespace-pre-line">
                    {memory.note}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => startEdit(memory)}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                  title="Düzenle"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteMemory(memory.id)}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {sortedMemories.length === 0 && (
          <div className="glass-card p-10 text-center text-sm text-zinc-500">
            Henüz kayıtlı bir anı yok. İlk anını ekleyerek başla.
          </div>
        )}
      </div>
    </div>
  )
}
