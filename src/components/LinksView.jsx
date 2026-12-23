import { useState } from 'react'
import { ArrowUpRight, Pencil, Plus, Trash2, X } from 'lucide-react'

const CATEGORIES = ['Geliştirme', 'Medya', 'Üretkenlik', 'Diğer']
const GRADIENTS = [
  'from-indigo-500/20 to-violet-700/10',
  'from-emerald-500/20 to-teal-700/10',
  'from-rose-500/20 to-red-700/10',
  'from-amber-500/20 to-orange-700/10',
  'from-sky-500/20 to-blue-700/10',
]

function normalizeSafeUrl(raw) {
  const trimmed = (raw || '').trim()
  if (!trimmed) return null
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    return parsed.href
  } catch {
    return null
  }
}

export default function LinksView({ links, setLinks }) {
  const [activeCategory, setActiveCategory] = useState('Tümü')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState('Üretkenlik')
  const [error, setError] = useState('')

  const filtered = links.filter((l) =>
    activeCategory === 'Tümü' ? true : l.category === activeCategory
  )

  function resetForm() {
    setEditingId(null)
    setName('')
    setUrl('')
    setCategory('Üretkenlik')
    setError('')
    setIsFormOpen(false)
  }

  function startEdit(link) {
    setEditingId(link.id)
    setName(link.name)
    setUrl(link.url)
    setCategory(link.category || 'Diğer')
    setError('')
    setIsFormOpen(true)
  }

  function handleSave(e) {
    e.preventDefault()
    if (!name.trim() || !url.trim()) return
    const safeUrl = normalizeSafeUrl(url)
    if (!safeUrl) {
      setError('Geçerli bir http:// veya https:// adresi gir.')
      return
    }

    if (editingId) {
      setLinks(
        links.map((l) =>
          l.id === editingId
            ? { ...l, name: name.trim(), url: safeUrl, category }
            : l
        )
      )
    } else {
      const next = {
        id: crypto.randomUUID(),
        name: name.trim(),
        url: safeUrl,
        category,
        color: GRADIENTS[links.length % GRADIENTS.length],
      }
      setLinks([...links, next])
    }
    resetForm()
  }

  function deleteLink(id) {
    setLinks(links.filter((l) => l.id !== id))
    if (editingId === id) resetForm()
  }

  function getDomain(raw) {
    try {
      return new URL(raw).hostname.replace(/^www\./, '')
    } catch {
      return raw
    }
  }

  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Hızlı Linkler</h1>
          <p className="text-sm text-zinc-400">Sık kullandığın sitelere tek tıkla ulaş.</p>
        </div>
        <button
          onClick={() => (isFormOpen ? resetForm() : setIsFormOpen(true))}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl accent-bg hover:opacity-90 text-sm font-medium transition-opacity cursor-pointer"
        >
          {isFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isFormOpen ? 'Vazgeç' : 'Link Ekle'}
        </button>
      </div>

      {isFormOpen && (
        <form onSubmit={handleSave} className="glass-card p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Başlık (ör. Figma)"
              className="bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <input
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                if (error) setError('')
              }}
              placeholder="https://..."
              className="sm:col-span-2 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
          </div>
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    category === c
                      ? 'accent-soft'
                      : 'bg-white/[0.04] text-zinc-400 border-white/[0.06] hover:text-white'
                  }`}
                >
                  {c}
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

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {['Tümü', ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setActiveCategory(c)}
            className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeCategory === c
                ? 'accent-soft border'
                : 'bg-white/[0.03] text-zinc-400 border border-white/[0.06] hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((link) => (
          <div
            key={link.id}
            className={`glass-card glass-card-hover p-5 bg-gradient-to-br ${link.color} flex flex-col justify-between gap-4`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-medium text-zinc-300 bg-black/25 px-2.5 py-0.5 rounded-md">
                {link.category}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => startEdit(link)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-black/30 transition-colors cursor-pointer"
                  title="Düzenle"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteLink(link.id)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-black/30 transition-colors cursor-pointer"
                  title="Sil"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="group flex items-end justify-between gap-3"
            >
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-white truncate">
                  {link.name}
                </h3>
                <p className="text-xs text-zinc-400 truncate mt-0.5">
                  {getDomain(link.url)}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-white/[0.08] group-hover:bg-white/[0.16] flex items-center justify-center transition-colors shrink-0">
                <ArrowUpRight className="w-4 h-4 text-white" />
              </div>
            </a>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="glass-card p-10 text-center text-sm text-zinc-500">
          Bu kategoride henüz link yok.
        </div>
      )}
    </div>
  )
}
