import { useState, useEffect, useMemo } from 'react'
import { Calendar, Plus, Trash2, X } from 'lucide-react'
import { formatShortDate, getCountdownDiff, getLocalDateStr } from '../data/store'

const EMOJIS = ['🎆', '🎂', '✈️', '💍', '🎓', '☀️', '🎄', '🎯']

function getTomorrowStr() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return getLocalDateStr(d)
}

export default function CountdownsView({ countdowns, setCountdowns }) {
  const [, setTick] = useState(0)
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(() => getTomorrowStr())
  const [emoji, setEmoji] = useState('🎯')

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30_000)
    return () => clearInterval(id)
  }, [])

  const sorted = useMemo(() => {
    return countdowns
      .map((item) => {
        const diff = getCountdownDiff(item.date)
        return { item, diff }
      })
      .sort((a, b) => {
        if (a.diff.isToday !== b.diff.isToday) return a.diff.isToday ? -1 : 1
        if (a.diff.isPast !== b.diff.isPast) return a.diff.isPast ? 1 : -1
        if (!a.diff.isPast) {
          return (a.item.date || '').localeCompare(b.item.date || '')
        }
        return (b.item.date || '').localeCompare(a.item.date || '')
      })
  }, [countdowns])

  function handleSave(e) {
    e.preventDefault()
    if (!title.trim() || !date) return
    setCountdowns([
      ...countdowns,
      { id: crypto.randomUUID(), title: title.trim(), date, emoji },
    ])
    setTitle('')
    setDate(getTomorrowStr())
    setEmoji('🎯')
    setIsAdding(false)
  }

  function deleteItem(id) {
    setCountdowns(countdowns.filter((c) => c.id !== id))
  }

  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Geri Sayım</h1>
          <p className="text-sm text-zinc-400">
            Özel günlere ne kadar kaldığını veya üzerinden ne kadar geçtiğini takip et.
          </p>
        </div>
        <button
          onClick={() => setIsAdding((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl accent-bg text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
        >
          {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isAdding ? 'Vazgeç' : 'Tarih Ekle'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSave} className="glass-card p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Özel gün adı (ör. Tatil)"
              className="sm:col-span-2 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className={`w-9 h-9 rounded-xl text-base flex items-center justify-center transition-all border cursor-pointer ${
                    emoji === em
                      ? 'accent-soft scale-105'
                      : 'bg-white/[0.04] border-white/[0.06] hover:bg-white/[0.08]'
                  }`}
                >
                  {em}
                </button>
              ))}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sorted.map(({ item, diff }) => (
          <div
            key={item.id}
            className="glass-card glass-card-hover p-5 flex flex-col justify-between gap-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center text-xl shrink-0">
                  {item.emoji}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-medium text-white truncate">
                    {item.title}
                  </h3>
                  <div className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    <span>{formatShortDate(item.date)}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => deleteItem(item.id)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                title="Sil"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-end justify-between border-t border-white/[0.06] pt-4">
              <div>
                {diff.isToday ? (
                  <span className="text-2xl font-semibold accent-text">Bugün!</span>
                ) : (
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-semibold text-white tabular-nums">
                      {diff.days}
                    </span>
                    <span className="text-xs text-zinc-400">
                      gün {diff.isPast ? 'geçti' : 'kaldı'}
                    </span>
                  </div>
                )}
              </div>
              {!diff.isToday && (
                <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                  {diff.hours}s {diff.minutes}d
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {countdowns.length === 0 && (
        <div className="glass-card p-10 text-center text-sm text-zinc-500">
          Henüz geri sayım eklenmedi. Özel bir tarih ekleyerek başla.
        </div>
      )}
    </div>
  )
}
