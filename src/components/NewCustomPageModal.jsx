import { useState } from 'react'
import { CheckSquare, LayoutGrid, Table2, X } from 'lucide-react'

const EMOJIS = ['📌', '🛒', '🎮', '🍳', '✈️', '📚', '💼', '🎧', '💡', '🎯', '🏋️', '⭐']

const TEMPLATES = [
  { id: 'checklist', label: 'Kontrol Listesi', desc: 'İşaretlenebilir maddeler', icon: CheckSquare },
  { id: 'cards', label: 'Kart Koleksiyonu', desc: 'Etiketli & aranabilir kartlar', icon: LayoutGrid },
  { id: 'table', label: 'Özel Tablo', desc: 'Kendi sütunlarını belirle', icon: Table2 },
]

export default function NewCustomPageModal({ open, onClose, onCreate }) {
  const [title, setTitle] = useState('')
  const [emoji, setEmoji] = useState('📌')
  const [description, setDescription] = useState('')
  const [template, setTemplate] = useState('checklist')
  const [columnsInput, setColumnsInput] = useState('Başlık, Kategori, Not')

  if (!open) return null

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return

    const columns =
      template === 'table'
        ? columnsInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : []

    onCreate({
      id: crypto.randomUUID(),
      title: title.trim(),
      emoji,
      description: description.trim(),
      template,
      columns: columns.length > 0 ? columns : ['Başlık', 'Kategori', 'Not'],
      items: [],
      createdAt: new Date().toISOString(),
    })

    setTitle('')
    setEmoji('📌')
    setDescription('')
    setTemplate('checklist')
    setColumnsInput('Başlık, Kategori, Not')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="glass-card w-full max-w-lg p-6 space-y-5 border border-white/12 shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Yeni Özel Sayfa</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.07] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400">Simge</label>
            <div className="flex flex-wrap gap-1.5">
              {EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className={`w-9 h-9 rounded-xl text-base flex items-center justify-center border cursor-pointer transition-all ${
                    emoji === em
                      ? 'accent-soft scale-105'
                      : 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.08]'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Sayfa Adı</label>
              <input
                type="text"
                autoFocus
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn. Alınacaklar, Tarifler, Oyun Ayarları"
                className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Açıklama (opsiyonel)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Kısa açıklama..."
                className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs text-zinc-400">Şablon</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {TEMPLATES.map(({ id, label, desc, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTemplate(id)}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    template === id
                      ? 'accent-soft'
                      : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-1.5" />
                  <div className="text-xs font-semibold text-white">{label}</div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {template === 'table' && (
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Sütun Adları (virgülle ayır)
              </label>
              <input
                type="text"
                value={columnsInput}
                onChange={(e) => setColumnsInput(e.target.value)}
                placeholder="Başlık, Kategori, Not"
                className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 outline-none"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-medium text-zinc-300 cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl accent-bg text-xs font-semibold hover:opacity-90 cursor-pointer"
            >
              Oluştur
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
