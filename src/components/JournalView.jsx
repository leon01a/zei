import { useState, useEffect, useMemo } from 'react'
import {
  BookHeart,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { MOOD_OPTIONS, formatShortDate, getLocalDateStr } from '../data/store'

const WEEKDAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pa']

const PROMPTS = [
  'Bugün seni en çok ne gülümsetti?',
  'Bugünü tek bir cümleyle nasıl özetlersin?',
  'Bugün kendine teşekkür etmek istediğin bir şey var mı?',
  'Yarın için aklında ne var?',
  'Bugünün en sakin anı hangisiydi?',
]

export default function JournalView({ journal, setJournal }) {
  const todayIso = getLocalDateStr()
  const now = new Date()

  const [selectedDate, setSelectedDate] = useState(todayIso)
  const [viewMonth, setViewMonth] = useState({
    year: now.getFullYear(),
    month: now.getMonth(),
  })
  const [mood, setMood] = useState('')
  const [text, setText] = useState('')
  const [highlight, setHighlight] = useState('')
  const [promptIdx, setPromptIdx] = useState(0)
  const [savedFlag, setSavedFlag] = useState(false)

  const entryMap = useMemo(() => {
    const map = new Map()
    for (const entry of journal) {
      if (entry?.date) map.set(entry.date, entry)
    }
    return map
  }, [journal])

  const activeEntry = entryMap.get(selectedDate)

  useEffect(() => {
    if (activeEntry) {
      setMood(activeEntry.mood || '')
      setText(activeEntry.text || '')
      setHighlight(activeEntry.highlight || '')
    } else {
      setMood('')
      setText('')
      setHighlight('')
    }
    setSavedFlag(false)
  }, [selectedDate, activeEntry?.id, activeEntry?.updatedAt])

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewMonth.year, viewMonth.month, 1)
    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate()
    const offset = (firstDay.getDay() + 6) % 7 // Monday = 0
    const cells = []
    for (let i = 0; i < offset; i++) cells.push(null)
    for (let day = 1; day <= daysInMonth; day++) {
      const m = String(viewMonth.month + 1).padStart(2, '0')
      const d = String(day).padStart(2, '0')
      const iso = `${viewMonth.year}-${m}-${d}`
      cells.push({ day, iso, entry: entryMap.get(iso), isFuture: iso > todayIso })
    }
    return cells
  }, [viewMonth, entryMap, todayIso])

  const monthLabel = new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString(
    'tr-TR',
    { month: 'long', year: 'numeric' }
  )

  const monthStats = useMemo(() => {
    const prefix = `${viewMonth.year}-${String(viewMonth.month + 1).padStart(2, '0')}-`
    const counts = {}
    let total = 0
    for (const entry of journal) {
      if (entry.date?.startsWith(prefix) && entry.mood) {
        counts[entry.mood] = (counts[entry.mood] || 0) + 1
        total++
      }
    }
    return { counts, total }
  }, [journal, viewMonth])

  const recentEntries = useMemo(
    () =>
      [...journal]
        .filter((e) => e.date)
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
        .slice(0, 6),
    [journal]
  )

  function goPrevMonth() {
    setViewMonth((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 }
    )
  }

  function goNextMonth() {
    setViewMonth((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 }
    )
  }

  function jumpToDate(iso) {
    setSelectedDate(iso)
    const [y, m] = iso.split('-').map(Number)
    if (y && m) setViewMonth({ year: y, month: m - 1 })
  }

  function handleSave(e) {
    e.preventDefault()
    if (!mood && !text.trim() && !highlight.trim()) return

    const updated = {
      id: activeEntry?.id || crypto.randomUUID(),
      date: selectedDate,
      mood: mood || 'good',
      text: text.trim(),
      highlight: highlight.trim(),
      updatedAt: new Date().toISOString(),
    }

    const others = journal.filter((item) => item.date !== selectedDate)
    setJournal(
      [updated, ...others].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    )
    setSavedFlag(true)
    setTimeout(() => setSavedFlag(false), 2200)
  }

  function handleDelete() {
    if (!activeEntry) return
    setJournal(journal.filter((item) => item.date !== selectedDate))
  }

  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Kısa Günlük & Ruh Hâli</h1>
          <p className="text-sm text-zinc-400">
            Her güne bir ruh hâli ve kısa bir not bırak, ay sonunda takvimde gör.
          </p>
        </div>
        <button
          onClick={() => jumpToDate(todayIso)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5 accent-text" />
          Bugüne Git
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Monthly Mood Calendar */}
        <section className="lg:col-span-3 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white capitalize">
              {monthLabel}
            </h2>
            <div className="flex items-center gap-1">
              <button
                onClick={goPrevMonth}
                className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.07] text-zinc-300 transition-colors cursor-pointer"
                aria-label="Önceki ay"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={goNextMonth}
                className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.07] text-zinc-300 transition-colors cursor-pointer"
                aria-label="Sonraki ay"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 py-1"
              >
                {wd}
              </div>
            ))}

            {calendarCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} />
              const isSelected = cell.iso === selectedDate
              const isToday = cell.iso === todayIso
              const moodMeta = cell.entry
                ? MOOD_OPTIONS.find((m) => m.id === cell.entry.mood)
                : null

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={cell.isFuture}
                  onClick={() => setSelectedDate(cell.iso)}
                  className={`relative h-12 sm:h-14 rounded-xl border flex flex-col items-center justify-center transition-all ${
                    cell.isFuture
                      ? 'opacity-30 border-transparent cursor-not-allowed text-zinc-500'
                      : isSelected
                      ? 'ring-2 ring-[var(--accent)] border-[var(--accent)] cursor-pointer'
                      : 'hover:border-white/25 cursor-pointer'
                  }`}
                  style={
                    moodMeta
                      ? { backgroundColor: moodMeta.bg, borderColor: isSelected ? 'var(--accent)' : moodMeta.border }
                      : {
                          backgroundColor: isSelected
                            ? 'var(--accent-soft)'
                            : 'rgba(255,255,255,0.025)',
                          borderColor: isSelected
                            ? 'var(--accent)'
                            : 'rgba(255,255,255,0.06)',
                        }
                  }
                >
                  <span
                    className={`text-[11px] font-medium leading-none ${
                      moodMeta ? 'text-white' : isToday ? 'accent-text' : 'text-zinc-300'
                    }`}
                  >
                    {cell.day}
                  </span>
                  {moodMeta ? (
                    <span className="text-sm sm:text-base leading-none mt-1">
                      {moodMeta.emoji}
                    </span>
                  ) : (
                    isToday && (
                      <span className="w-1.5 h-1.5 rounded-full accent-bg mt-1.5" />
                    )
                  )}
                </button>
              )
            })}
          </div>

          {/* Monthly Mood Summary */}
          <div className="pt-3 border-t border-white/[0.07] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Aylık ruh hâli dağılımı</span>
              <span className="font-mono text-zinc-300">{monthStats.total} kayıt</span>
            </div>

            {monthStats.total > 0 ? (
              <>
                <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-white/[0.05]">
                  {MOOD_OPTIONS.map((m) => {
                    const count = monthStats.counts[m.id] || 0
                    if (!count) return null
                    return (
                      <div
                        key={m.id}
                        style={{
                          width: `${(count / monthStats.total) * 100}%`,
                          backgroundColor: m.color,
                        }}
                        title={`${m.label}: ${count}`}
                      />
                    )
                  })}
                </div>
                <div className="flex flex-wrap gap-2">
                  {MOOD_OPTIONS.map((m) => {
                    const count = monthStats.counts[m.id] || 0
                    if (!count) return null
                    return (
                      <span
                        key={m.id}
                        className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg border"
                        style={{
                          backgroundColor: m.bg,
                          borderColor: m.border,
                          color: '#f4f4f5',
                        }}
                      >
                        <span>{m.emoji}</span>
                        <span>{m.label}</span>
                        <span className="font-mono font-semibold">{count}</span>
                      </span>
                    )
                  })}
                </div>
              </>
            ) : (
              <p className="text-xs text-zinc-500">
                Bu ay henüz kayıt yok. Bir güne dokunup ruh hâlini seçerek başla.
              </p>
            )}
          </div>
        </section>

        {/* Selected Day Editor */}
        <section className="lg:col-span-2 glass-card p-5 flex flex-col justify-between gap-4">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-semibold text-white">
                    {formatShortDate(selectedDate)}
                  </h2>
                  {selectedDate === todayIso && (
                    <span className="text-[10px] font-medium accent-soft border px-2 py-0.5 rounded-full">
                      Bugün
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  {activeEntry ? 'Kaydını güncelleyebilirsin.' : 'Bu gün için kısa bir not bırak.'}
                </p>
              </div>
              {activeEntry && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Kaydı sil"
                  aria-label="Günlük kaydını sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Mood Picker */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-zinc-300">Bugün nasıl hissediyorsun?</div>
              <div className="grid grid-cols-5 gap-1.5">
                {MOOD_OPTIONS.map((m) => {
                  const active = mood === m.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMood(m.id)}
                      className={`group flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl border transition-all cursor-pointer ${
                        active ? 'scale-[1.04] shadow-md' : 'opacity-75 hover:opacity-100'
                      }`}
                      style={
                        active
                          ? { backgroundColor: m.bg, borderColor: m.border }
                          : {
                              backgroundColor: 'rgba(255,255,255,0.03)',
                              borderColor: 'rgba(255,255,255,0.07)',
                            }
                      }
                    >
                      <span className="text-xl icon-pop">{m.emoji}</span>
                      <span className="text-[10px] font-medium text-zinc-200">
                        {m.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Highlight */}
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Günün öne çıkanı (opsiyonel)
              </label>
              <input
                type="text"
                value={highlight}
                onChange={(e) => setHighlight(e.target.value)}
                placeholder="Örn. Güzel bir kahve molası..."
                className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 outline-none"
              />
            </div>

            {/* Reflective Prompt + Note */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs text-zinc-400 truncate">
                  {PROMPTS[promptIdx]}
                </label>
                <button
                  type="button"
                  onClick={() => setPromptIdx((i) => (i + 1) % PROMPTS.length)}
                  className="p-1 rounded-md text-zinc-500 hover:text-white transition-colors cursor-pointer shrink-0"
                  title="Başka soru öner"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>
              <textarea
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Kısaca yaz..."
                className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-emerald-300 flex items-center gap-1 min-h-4">
                {savedFlag && (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Kaydedildi!
                  </>
                )}
              </span>
              <button
                type="submit"
                disabled={!mood && !text.trim() && !highlight.trim()}
                className="px-5 py-2 rounded-xl accent-bg text-xs font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer disabled:cursor-not-allowed"
              >
                {activeEntry ? 'Güncelle' : 'Kaydet'}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Recent Journal Entries */}
      <section className="glass-card p-5 space-y-3">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <BookHeart className="w-4 h-4 accent-text" />
          Son Günlük Kayıtları
        </h2>
        {recentEntries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentEntries.map((entry) => {
              const moodMeta = MOOD_OPTIONS.find((m) => m.id === entry.mood)
              return (
                <button
                  key={entry.id || entry.date}
                  type="button"
                  onClick={() => jumpToDate(entry.date)}
                  className="text-left rounded-xl p-4 bg-white/[0.03] border border-white/[0.07] hover:border-white/20 hover:bg-white/[0.06] transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-200">
                      {formatShortDate(entry.date)}
                    </span>
                    {moodMeta && (
                      <span
                        className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border"
                        style={{
                          backgroundColor: moodMeta.bg,
                          borderColor: moodMeta.border,
                        }}
                      >
                        {moodMeta.emoji} {moodMeta.label}
                      </span>
                    )}
                  </div>
                  {entry.highlight && (
                    <div className="text-xs font-medium accent-text truncate">
                      {entry.highlight}
                    </div>
                  )}
                  {entry.text && (
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {entry.text}
                    </p>
                  )}
                </button>
              )
            })}
          </div>
        ) : (
          <p className="text-xs text-zinc-500 py-2">
            Henüz günlük kaydı yok. Yukarıdan bugünün ruh hâlini seçip ilk kaydını ekleyebilirsin.
          </p>
        )}
      </section>
    </div>
  )
}
