import { useState, useEffect, useRef } from 'react'
import { Check, Download, Plus, Trash2, Upload } from 'lucide-react'
import AmbientSound from './AmbientSound'
import MusicPlayer from './MusicPlayer'

export default function ToolsView({
  profile,
  onUpdateProfile,
  todos,
  setTodos,
  onExport,
  onImport,
}) {
  const [newTodo, setNewTodo] = useState('')
  const [importFeedback, setImportFeedback] = useState(null)
  const fileInputRef = useRef(null)
  const feedbackTimerRef = useRef(null)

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
            Yapılacaklar, ortam sesleri, müzik kutusu ve yedekleme.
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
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

        <AmbientSound />
      </div>

      <MusicPlayer
        musicUrl={profile?.musicUrl || ''}
        onChangeMusicUrl={(musicUrl) => onUpdateProfile?.({ musicUrl })}
      />
    </div>
  )
}
