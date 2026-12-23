import { useState } from 'react'
import { Plus, Star, Trash2, X } from 'lucide-react'

const TYPES = ['Film', 'Dizi', 'Kitap', 'Oyun']
const STATUSES = ['Listede', 'Devam', 'Bitti']

export default function MediaView({ media, setMedia }) {
  const [filterType, setFilterType] = useState('Tümü')
  const [filterStatus, setFilterStatus] = useState('Tümü')
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [type, setType] = useState('Film')
  const [status, setStatus] = useState('Listede')
  const [rating, setRating] = useState(0)
  const [note, setNote] = useState('')

  const filtered = media
    .filter((m) => (filterType === 'Tümü' ? true : m.type === filterType))
    .filter((m) => (filterStatus === 'Tümü' ? true : m.status === filterStatus))

  function handleSave(e) {
    e.preventDefault()
    if (!title.trim()) return
    setMedia([
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        type,
        status,
        rating,
        note: note.trim(),
      },
      ...media,
    ])
    setTitle('')
    setNote('')
    setRating(0)
    setStatus('Listede')
    setIsAdding(false)
  }

  function cycleStatus(id) {
    setMedia(
      media.map((m) => {
        if (m.id !== id) return m
        const idx = STATUSES.indexOf(m.status)
        return { ...m, status: STATUSES[(idx + 1) % STATUSES.length] }
      })
    )
  }

  function setItemRating(id, nextRating) {
    setMedia(
      media.map((m) =>
        m.id === id ? { ...m, rating: m.rating === nextRating ? 0 : nextRating } : m
      )
    )
  }

  function deleteItem(id) {
    setMedia(media.filter((m) => m.id !== id))
  }

  const statusBadge = {
    Listede: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/20',
    Devam: 'bg-amber-500/15 text-amber-300 border-amber-400/25',
    Bitti: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">İzleme & Okuma Listesi</h1>
          <p className="text-sm text-zinc-400">
            Film, dizi, kitap ve oyunlarını puanlayarak takip et.
          </p>
        </div>
        <button
          onClick={() => setIsAdding((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl accent-bg text-white text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
        >
          {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isAdding ? 'Vazgeç' : 'Öğe Ekle'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSave} className="glass-card rounded-2xl p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Başlık..."
              className="sm:col-span-2 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="bg-zinc-900 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Kısa yorum veya not (opsiyonel)..."
            className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex gap-1.5">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      status === s
                        ? 'accent-soft'
                        : 'bg-white/[0.04] text-zinc-400 border-white/[0.06] hover:text-white'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(rating === n ? 0 : n)}
                    className="p-0.5 cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        n <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-zinc-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {['Tümü', ...TYPES].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterType === t
                  ? 'bg-white/10 text-white border border-white/15'
                  : 'bg-white/[0.03] text-zinc-400 border border-white/[0.06] hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {['Tümü', ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filterStatus === s
                  ? 'accent-soft border'
                  : 'bg-white/[0.03] text-zinc-400 border border-white/[0.06] hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium accent-soft border px-2 py-0.5 rounded-md">
                    {item.type}
                  </span>
                  <button
                    onClick={() => cycleStatus(item.id)}
                    className={`text-[11px] font-medium border px-2 py-0.5 rounded-md cursor-pointer transition-opacity hover:opacity-80 ${
                      statusBadge[item.status]
                    }`}
                    title="Durumu değiştirmek için tıkla"
                  >
                    {item.status}
                  </button>
                </div>
                <button
                  onClick={() => deleteItem(item.id)}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Sil"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <h3 className="text-base font-medium text-white">{item.title}</h3>
              {item.note && (
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                  {item.note}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1 pt-2 border-t border-white/[0.05]">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setItemRating(item.id, n)}
                  className="p-0.5 cursor-pointer"
                  title={`${n} yıldız`}
                >
                  <Star
                    className={`w-3.5 h-3.5 transition-colors ${
                      n <= item.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-zinc-700 hover:text-zinc-500'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="glass-card rounded-2xl p-10 text-center text-sm text-zinc-500">
          Bu filtrede öğe bulunamadı.
        </div>
      )}
    </div>
  )
}
