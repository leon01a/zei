import { useState } from 'react'
import { Pencil, Pin, Plus, Search, Trash2, X } from 'lucide-react'
import { formatRelativeDate } from '../data/store'

const TAGS = ['Genel', 'Plan', 'Fikir', 'Özel']

export default function NotesView({ notes, setNotes }) {
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState('Tümü')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tag, setTag] = useState('Genel')

  const filtered = notes
    .filter((n) => (activeTag === 'Tümü' ? true : n.tag === activeTag))
    .filter(
      (n) =>
        n.title.toLowerCase().includes(query.toLowerCase()) ||
        n.content.toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))

  function resetForm() {
    setEditingId(null)
    setTitle('')
    setContent('')
    setTag('Genel')
    setIsFormOpen(false)
  }

  function startEdit(note) {
    setEditingId(note.id)
    setTitle(note.title)
    setContent(note.content)
    setTag(note.tag || 'Genel')
    setIsFormOpen(true)
  }

  function handleSave(e) {
    e.preventDefault()
    if (!title.trim() && !content.trim()) return
    const now = new Date().toISOString()

    if (editingId) {
      setNotes(
        notes.map((n) =>
          n.id === editingId
            ? {
                ...n,
                title: title.trim() || 'Başlıksız not',
                content: content.trim(),
                tag,
                updatedAt: now,
              }
            : n
        )
      )
    } else {
      const next = {
        id: crypto.randomUUID(),
        title: title.trim() || 'Başlıksız not',
        content: content.trim(),
        tag,
        pinned: false,
        updatedAt: now,
      }
      setNotes([next, ...notes])
    }
    resetForm()
  }

  function togglePin(id) {
    setNotes(notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)))
  }

  function deleteNote(id) {
    setNotes(notes.filter((n) => n.id !== id))
    if (editingId === id) resetForm()
  }

  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Notlar</h1>
          <p className="text-sm text-zinc-400">Düşüncelerini ve planlarını tek yerde sakla.</p>
        </div>
        <button
          onClick={() => (isFormOpen ? resetForm() : setIsFormOpen(true))}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl accent-bg hover:opacity-90 text-sm font-medium transition-opacity cursor-pointer"
        >
          {isFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isFormOpen ? 'Vazgeç' : 'Yeni Not'}
        </button>
      </div>

      {isFormOpen && (
        <form onSubmit={handleSave} className="glass-card rounded-2xl p-5 space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Not başlığı..."
            className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Notunu buraya yaz..."
            rows={4}
            className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none resize-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTag(t)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    tag === t
                      ? 'accent-soft'
                      : 'bg-white/[0.04] text-zinc-400 border-white/[0.06] hover:text-white'
                  }`}
                >
                  {t}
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

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Notlarda ara..."
            className="w-full bg-white/[0.03] border border-white/[0.07] focus:border-white/25 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-zinc-500 outline-none"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {['Tümü', ...TAGS].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTag(t)}
              className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeTag === t
                  ? 'bg-white/10 text-white border border-white/15'
                  : 'bg-white/[0.03] text-zinc-400 border border-white/[0.06] hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((note) => (
          <article
            key={note.id}
            className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-medium accent-soft border px-2.5 py-0.5 rounded-md">
                  {note.tag}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => startEdit(note)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                    title="Düzenle"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => togglePin(note.id)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      note.pinned
                        ? 'accent-soft'
                        : 'text-zinc-500 hover:text-white hover:bg-white/[0.06]'
                    }`}
                    title="Sabitle"
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="text-base font-medium text-white mb-2">{note.title}</h3>
              <p className="text-xs text-zinc-400 whitespace-pre-line leading-relaxed">
                {note.content}
              </p>
            </div>
            <div className="text-[11px] text-zinc-500 pt-2 border-t border-white/[0.05]">
              {formatRelativeDate(note.updatedAt)}
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="glass-card rounded-2xl p-10 text-center text-sm text-zinc-500">
          Aradığınız kritere uygun not bulunamadı.
        </div>
      )}
    </div>
  )
}
