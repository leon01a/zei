import { useState, useEffect, useMemo } from 'react'
import { Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react'

export default function CustomPageView({ page, onUpdatePage, onDeletePage }) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editingMeta, setEditingMeta] = useState(false)
  const [metaTitle, setMetaTitle] = useState(page.title)
  const [metaDesc, setMetaDesc] = useState(page.description || '')

  // Checklist state
  const [checkText, setCheckText] = useState('')
  const [checkNote, setCheckNote] = useState('')
  const [checkFilter, setCheckFilter] = useState('all') // all | open | done

  // Cards state
  const [cardQuery, setCardQuery] = useState('')
  const [cardFormOpen, setCardFormOpen] = useState(false)
  const [editingCardId, setEditingCardId] = useState(null)
  const [cardTitle, setCardTitle] = useState('')
  const [cardTag, setCardTag] = useState('')
  const [cardNote, setCardNote] = useState('')

  // Table state
  const [rowDraft, setRowDraft] = useState({})
  const [editingRowId, setEditingRowId] = useState(null)
  const [newColName, setNewColName] = useState('')

  useEffect(() => {
    setConfirmDelete(false)
    setEditingMeta(false)
    setMetaTitle(page.title)
    setMetaDesc(page.description || '')
    setEditingCardId(null)
    setCardFormOpen(false)
    setEditingRowId(null)
    setRowDraft({})
  }, [page.id])

  const items = Array.isArray(page.items) ? page.items : []
  const columns =
    Array.isArray(page.columns) && page.columns.length > 0
      ? page.columns
      : ['Başlık', 'Kategori', 'Not']

  function saveMeta(e) {
    e.preventDefault()
    if (!metaTitle.trim()) return
    onUpdatePage({ ...page, title: metaTitle.trim(), description: metaDesc.trim() })
    setEditingMeta(false)
  }

  // ===== CHECKLIST HANDLERS =====
  const checkFiltered = items.filter((it) =>
    checkFilter === 'open' ? !it.done : checkFilter === 'done' ? it.done : true
  )
  const checkDoneCount = items.filter((it) => it.done).length

  function addCheckItem(e) {
    e.preventDefault()
    if (!checkText.trim()) return
    onUpdatePage({
      ...page,
      items: [
        {
          id: crypto.randomUUID(),
          text: checkText.trim(),
          note: checkNote.trim(),
          done: false,
        },
        ...items,
      ],
    })
    setCheckText('')
    setCheckNote('')
  }

  // ===== CARDS HANDLERS =====
  const filteredCards = useMemo(() => {
    const q = cardQuery.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (c) =>
        (c.title || '').toLowerCase().includes(q) ||
        (c.tag || '').toLowerCase().includes(q) ||
        (c.note || '').toLowerCase().includes(q)
    )
  }, [items, cardQuery])

  function resetCardForm() {
    setEditingCardId(null)
    setCardTitle('')
    setCardTag('')
    setCardNote('')
    setCardFormOpen(false)
  }

  function saveCard(e) {
    e.preventDefault()
    if (!cardTitle.trim()) return
    const nextCard = {
      id: editingCardId || crypto.randomUUID(),
      title: cardTitle.trim(),
      tag: cardTag.trim() || 'Genel',
      note: cardNote.trim(),
    }
    const nextItems = editingCardId
      ? items.map((c) => (c.id === editingCardId ? nextCard : c))
      : [nextCard, ...items]
    onUpdatePage({ ...page, items: nextItems })
    resetCardForm()
  }

  // ===== TABLE HANDLERS =====
  function handleSaveRow(e) {
    e.preventDefault()
    const hasAny = columns.some((col) => (rowDraft[col] || '').trim())
    if (!hasAny) return
    const row = {
      id: editingRowId || crypto.randomUUID(),
      values: Object.fromEntries(
        columns.map((col) => [col, (rowDraft[col] || '').trim()])
      ),
    }
    const nextItems = editingRowId
      ? items.map((r) => (r.id === editingRowId ? row : r))
      : [...items, row]
    onUpdatePage({ ...page, items: nextItems })
    setRowDraft({})
    setEditingRowId(null)
  }

  function handleAddColumn(e) {
    e.preventDefault()
    const name = newColName.trim()
    if (!name || columns.includes(name)) return
    onUpdatePage({ ...page, columns: [...columns, name] })
    setNewColName('')
  }

  return (
    <div className="density-gap animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        {editingMeta ? (
          <form onSubmit={saveMeta} className="flex-1 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              className="bg-white/[0.04] border border-white/[0.12] rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
            <input
              type="text"
              value={metaDesc}
              onChange={(e) => setMetaDesc(e.target.value)}
              placeholder="Açıklama..."
              className="flex-1 bg-white/[0.04] border border-white/[0.12] rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl accent-bg text-xs font-semibold cursor-pointer"
            >
              Kaydet
            </button>
          </form>
        ) : (
          <div>
            <h1 className="text-2xl font-semibold text-white flex items-center gap-2.5">
              <span>{page.emoji}</span>
              <span>{page.title}</span>
              <span className="text-xs font-mono font-normal text-zinc-400 bg-white/[0.06] px-2 py-0.5 rounded-full">
                {items.length}
              </span>
            </h1>
            {page.description && (
              <p className="text-sm text-zinc-400 mt-1">{page.description}</p>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {!editingMeta && (
            <button
              onClick={() => setEditingMeta(true)}
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 cursor-pointer"
              title="Sayfayı düzenle"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}

          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-rose-500/15 border border-white/[0.08] text-xs text-zinc-400 hover:text-rose-300 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Sil
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onDeletePage(page.id)}
                className="px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-400/30 text-xs font-medium text-rose-300 cursor-pointer"
              >
                Emin misin?
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="p-2 rounded-xl bg-white/[0.05] text-zinc-400 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* TEMPLATE: CHECKLIST */}
      {page.template === 'checklist' && (
        <div className="space-y-4">
          {items.length > 0 && (
            <div className="glass-card p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">
                  {checkDoneCount} / {items.length} tamamlandı
                </span>
                <span className="font-mono accent-text">
                  %{Math.round((checkDoneCount / items.length) * 100)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/[0.07] overflow-hidden">
                <div
                  className="h-full accent-bg transition-all duration-500"
                  style={{ width: `${(checkDoneCount / items.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          <form onSubmit={addCheckItem} className="glass-card p-4 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={checkText}
              onChange={(e) => setCheckText(e.target.value)}
              placeholder="Madde ekle..."
              className="flex-1 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <input
              type="text"
              value={checkNote}
              onChange={(e) => setCheckNote(e.target.value)}
              placeholder="Not (opsiyonel)"
              className="sm:w-56 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl accent-bg text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Ekle
            </button>
          </form>

          <div className="flex gap-1.5">
            {[
              ['all', 'Tümü'],
              ['open', 'Bekleyen'],
              ['done', 'Tamamlanan'],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setCheckFilter(id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                  checkFilter === id
                    ? 'accent-soft'
                    : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {checkFiltered.map((it) => (
              <div
                key={it.id}
                className="glass-card px-4 py-3 flex items-center justify-between gap-3"
              >
                <button
                  onClick={() =>
                    onUpdatePage({
                      ...page,
                      items: items.map((x) =>
                        x.id === it.id ? { ...x, done: !x.done } : x
                      ),
                    })
                  }
                  className="flex items-start gap-3 flex-1 min-w-0 text-left cursor-pointer"
                >
                  <span
                    className={`mt-0.5 w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 ${
                      it.done ? 'accent-bg border-transparent' : 'border-zinc-600'
                    }`}
                  >
                    {it.done && <Check className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-sm ${
                        it.done ? 'line-through text-zinc-500' : 'text-white'
                      }`}
                    >
                      {it.text}
                    </div>
                    {it.note && (
                      <div className="text-xs text-zinc-400 mt-0.5">{it.note}</div>
                    )}
                  </div>
                </button>
                <button
                  onClick={() =>
                    onUpdatePage({
                      ...page,
                      items: items.filter((x) => x.id !== it.id),
                    })
                  }
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {checkFiltered.length === 0 && (
              <div className="glass-card p-8 text-center text-xs text-zinc-500">
                Bu listede madde bulunmuyor.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TEMPLATE: CARDS */}
      {page.template === 'cards' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={cardQuery}
                onChange={(e) => setCardQuery(e.target.value)}
                placeholder="Kartlarda ara..."
                className="w-full bg-white/[0.03] border border-white/[0.07] focus:border-white/25 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-zinc-500 outline-none"
              />
            </div>
            <button
              onClick={() => (cardFormOpen ? resetCardForm() : setCardFormOpen(true))}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl accent-bg text-xs font-semibold cursor-pointer"
            >
              {cardFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {cardFormOpen ? 'Vazgeç' : 'Yeni Kart'}
            </button>
          </div>

          {cardFormOpen && (
            <form onSubmit={saveCard} className="glass-card p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={cardTitle}
                  onChange={(e) => setCardTitle(e.target.value)}
                  placeholder="Başlık..."
                  className="sm:col-span-2 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <input
                  type="text"
                  value={cardTag}
                  onChange={(e) => setCardTag(e.target.value)}
                  placeholder="Etiket (ör. Favori)"
                  className="bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <textarea
                rows={3}
                value={cardNote}
                onChange={(e) => setCardNote(e.target.value)}
                placeholder="İçerik veya detay..."
                className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-semibold cursor-pointer"
                >
                  {editingCardId ? 'Güncelle' : 'Kaydet'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCards.map((c) => (
              <div key={c.id} className="glass-card glass-card-hover p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium accent-soft border px-2 py-0.5 rounded-md">
                    {c.tag || 'Genel'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingCardId(c.id)
                        setCardTitle(c.title)
                        setCardTag(c.tag || '')
                        setCardNote(c.note || '')
                        setCardFormOpen(true)
                      }}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        onUpdatePage({
                          ...page,
                          items: items.filter((x) => x.id !== c.id),
                        })
                      }
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <h3 className="text-base font-medium text-white">{c.title}</h3>
                {c.note && (
                  <p className="text-xs text-zinc-400 whitespace-pre-line leading-relaxed">
                    {c.note}
                  </p>
                )}
              </div>
            ))}
          </div>
          {filteredCards.length === 0 && (
            <div className="glass-card p-10 text-center text-sm text-zinc-500">
              Henüz kart eklenmedi.
            </div>
          )}
        </div>
      )}

      {/* TEMPLATE: TABLE */}
      {page.template === 'table' && (
        <div className="space-y-4">
          <form onSubmit={handleSaveRow} className="glass-card p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {columns.map((col) => (
                <input
                  key={col}
                  type="text"
                  value={rowDraft[col] || ''}
                  onChange={(e) =>
                    setRowDraft((prev) => ({ ...prev, [col]: e.target.value }))
                  }
                  placeholder={col}
                  className="bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 outline-none"
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="Yeni sütun..."
                  className="w-36 bg-white/[0.03] border border-white/[0.07] rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-500 outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddColumn}
                  className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs text-zinc-300 cursor-pointer"
                >
                  + Sütun
                </button>
              </div>
              <div className="flex gap-2">
                {editingRowId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRowId(null)
                      setRowDraft({})
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.05] text-xs text-zinc-300 cursor-pointer"
                  >
                    Vazgeç
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl accent-bg text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {editingRowId ? 'Satırı Güncelle' : 'Satır Ekle'}
                </button>
              </div>
            </div>
          </form>

          <div className="glass-card overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-zinc-400">
                  {columns.map((col) => (
                    <th key={col} className="py-3 px-4 font-medium whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                  <th className="py-3 px-4 w-20" />
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-white/[0.05] last:border-b-0 hover:bg-white/[0.03] transition-colors"
                  >
                    {columns.map((col) => (
                      <td key={col} className="py-3 px-4 text-zinc-200 text-xs sm:text-sm">
                        {row.values?.[col] || '—'}
                      </td>
                    ))}
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditingRowId(row.id)
                            setRowDraft({ ...(row.values || {}) })
                          }}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            onUpdatePage({
                              ...page,
                              items: items.filter((r) => r.id !== row.id),
                            })
                          }
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      className="py-8 px-4 text-center text-xs text-zinc-500"
                    >
                      Tablo boş. Yukarıdan ilk satırını ekle.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
