import { useState, useEffect, useMemo } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookHeart,
  Check,
  Clapperboard,
  Clock,
  Columns2,
  CreditCard,
  EyeOff,
  GripVertical,
  Heart,
  Hourglass,
  LayoutGrid,
  Link2,
  Pin,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  StickyNote,
} from 'lucide-react'
import {
  MOOD_OPTIONS,
  formatRelativeDate,
  formatShortDate,
  getCountdownDiff,
  getLocalDateStr,
} from '../data/store'
import {
  DEFAULT_HOME_LAYOUT,
  HOME_LAYOUT_PRESETS,
  WIDGET_MAP,
  ZONE_LABELS,
  normalizeHomeLayout,
} from '../data/homeLayout'
import WeatherWidget from './WeatherWidget'
import MarketsWidget from './MarketsWidget'

function getGreeting(hour) {
  if (hour >= 5 && hour < 12) return 'Günaydın'
  if (hour >= 12 && hour < 18) return 'İyi günler'
  if (hour >= 18 && hour < 23) return 'İyi akşamlar'
  return 'İyi geceler'
}

function formatMoney(amount, currency) {
  const formatted = Number(amount || 0).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return currency === '₺' ? `${formatted} ₺` : `${currency}${formatted}`
}

export default function Overview({
  profile,
  onUpdateProfile,
  notes,
  memories,
  journal,
  setJournal,
  countdowns,
  media = [],
  subscriptions = [],
  links,
  todos,
  setTodos,
  onNavigate,
}) {
  const [now, setNow] = useState(new Date())
  const [quickTodo, setQuickTodo] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [dragId, setDragId] = useState(null)
  const [dragOverId, setDragOverId] = useState(null)
  const [dragOverZone, setDragOverZone] = useState(null)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const layout = useMemo(
    () => normalizeHomeLayout(profile.homeLayout),
    [profile.homeLayout]
  )

  const hiddenWidgets = useMemo(
    () => layout.filter((w) => !w.visible),
    [layout]
  )
  const topWidgets = useMemo(
    () => layout.filter((w) => w.visible && w.zone === 'top'),
    [layout]
  )
  const mainWidgets = useMemo(
    () => layout.filter((w) => w.visible && w.zone === 'main'),
    [layout]
  )
  const sideWidgets = useMemo(
    () => layout.filter((w) => w.visible && w.zone === 'side'),
    [layout]
  )

  const visibleCount = topWidgets.length + mainWidgets.length + sideWidgets.length

  function updateLayout(nextLayout) {
    onUpdateProfile?.({ homeLayout: normalizeHomeLayout(nextLayout) })
  }

  function toggleWidget(id) {
    updateLayout(layout.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)))
  }

  function moveWidgetInZone(id, direction) {
    const item = layout.find((w) => w.id === id)
    if (!item) return
    const zoneIndices = []
    layout.forEach((w, idx) => {
      if (w.visible && w.zone === item.zone) zoneIndices.push(idx)
    })
    const pos = zoneIndices.findIndex((idx) => layout[idx].id === id)
    const targetPos = pos + direction
    if (pos === -1 || targetPos < 0 || targetPos >= zoneIndices.length) return

    const next = [...layout]
    const fromIdx = zoneIndices[pos]
    const toIdx = zoneIndices[targetPos]
    ;[next[fromIdx], next[toIdx]] = [next[toIdx], next[fromIdx]]
    updateLayout(next)
  }

  function cycleWidgetZone(id) {
    const meta = WIDGET_MAP[id]
    if (!meta || meta.allowedZones.length <= 1) return
    updateLayout(
      layout.map((w) => {
        if (w.id !== id) return w
        const idx = meta.allowedZones.indexOf(w.zone)
        const nextZone = meta.allowedZones[(idx + 1) % meta.allowedZones.length]
        return { ...w, zone: nextZone }
      })
    )
  }

  function clearDragState() {
    setDragId(null)
    setDragOverId(null)
    setDragOverZone(null)
  }

  function handleDropOnWidget(sourceId, targetId) {
    clearDragState()
    if (!sourceId || !targetId || sourceId === targetId) return
    const sourceMeta = WIDGET_MAP[sourceId]
    const source = layout.find((w) => w.id === sourceId)
    const target = layout.find((w) => w.id === targetId)
    if (!sourceMeta || !source || !target) return

    const canChangeZone = sourceMeta.allowedZones.includes(target.zone)
    if (!canChangeZone && source.zone !== target.zone) return

    const withoutSource = layout.filter((w) => w.id !== sourceId)
    const targetIdx = withoutSource.findIndex((w) => w.id === targetId)
    if (targetIdx === -1) return

    const moved = {
      ...source,
      zone: canChangeZone ? target.zone : source.zone,
    }
    const next = [...withoutSource]
    next.splice(targetIdx, 0, moved)
    updateLayout(next)
  }

  function handleDropOnZone(sourceId, targetZone) {
    clearDragState()
    if (!sourceId) return
    const sourceMeta = WIDGET_MAP[sourceId]
    const source = layout.find((w) => w.id === sourceId)
    if (!sourceMeta || !source || !sourceMeta.allowedZones.includes(targetZone)) return

    const withoutSource = layout.filter((w) => w.id !== sourceId)
    withoutSource.push({ ...source, zone: targetZone })
    updateLayout(withoutSource)
  }

  const pinnedNotes = notes.filter((n) => n.pinned).slice(0, 2)
  const latestNotes = pinnedNotes.length > 0 ? pinnedNotes : notes.slice(0, 2)
  const latestMemory = [...memories].sort((a, b) =>
    (b.date || '').localeCompare(a.date || '')
  )[0]
  const doneCount = todos.filter((t) => t.done).length
  const todayIso = getLocalDateStr(now)
  const todayJournal = (journal || []).find((j) => j.date === todayIso)
  const todayMoodMeta = todayJournal
    ? MOOD_OPTIONS.find((m) => m.id === todayJournal.mood)
    : null

  const nextCountdown = countdowns
    .map((c) => {
      const [y, m, d] = (c.date || '').split('-').map(Number)
      return {
        ...c,
        diff: getCountdownDiff(c.date),
        targetTs: y && m && d ? new Date(y, m - 1, d).getTime() : Number.MAX_SAFE_INTEGER,
      }
    })
    .filter((c) => !c.diff.isPast)
    .sort((a, b) => {
      if (a.diff.isToday !== b.diff.isToday) return a.diff.isToday ? -1 : 1
      return a.targetTs - b.targetTs
    })[0]

  const featuredMedia = useMemo(() => {
    const active = media.filter((m) => m.status === 'Devam')
    if (active.length > 0) return active.slice(0, 3)
    const queued = media.filter((m) => m.status === 'Listede')
    if (queued.length > 0) return queued.slice(0, 3)
    return media.slice(0, 3)
  }, [media])

  const subSummary = useMemo(() => {
    const byCurrency = {}
    for (const sub of subscriptions) {
      const cur = sub.currency || '₺'
      const num = Number(sub.price) || 0
      byCurrency[cur] = (byCurrency[cur] || 0) + (sub.cycle === 'yearly' ? num / 12 : num)
    }
    const todayDay = now.getDate()
    const nextBilling = [...subscriptions].sort((a, b) => {
      const da = Number(a.billingDay) || 1
      const db = Number(b.billingDay) || 1
      const distA = da >= todayDay ? da - todayDay : da + 31 - todayDay
      const distB = db >= todayDay ? db - todayDay : db + 31 - todayDay
      return distA - distB
    })[0]
    return { entries: Object.entries(byCurrency), nextBilling }
  }, [subscriptions, now])

  function handleQuickMood(moodId) {
    if (!setJournal) return
    const nextEntry = {
      id: todayJournal?.id || crypto.randomUUID(),
      date: todayIso,
      mood: moodId,
      text: todayJournal?.text || '',
      highlight: todayJournal?.highlight || '',
      updatedAt: new Date().toISOString(),
    }
    const others = (journal || []).filter((j) => j.date !== todayIso)
    setJournal(
      [nextEntry, ...others].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    )
  }

  function handleAddTodo(e) {
    e.preventDefault()
    const trimmed = quickTodo.trim()
    if (!trimmed) return
    setTodos([{ id: crypto.randomUUID(), text: trimmed, done: false }, ...todos])
    setQuickTodo('')
  }

  function toggleTodo(id) {
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  const timeStr = now.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  })
  const dateStr = now.toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const statusBadge = {
    Listede: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/20',
    Devam: 'bg-amber-500/15 text-amber-300 border-amber-400/25',
    Bitti: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
  }

  function renderWidgetContent(id) {
    switch (id) {
      case 'hero':
        return (
          <section className="glass-card rounded-2xl p-6 md:p-8 relative overflow-hidden">
            <div
              className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl pointer-events-none"
              style={{ background: 'var(--glow-1)' }}
            />
            <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-medium accent-soft border rounded-full px-3 py-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{profile.siteName} • özel alan</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-white">
                  {getGreeting(now.getHours())}
                  {profile.displayName ? `, ${profile.displayName}` : ''}.
                </h1>
                <p className="text-zinc-400 text-sm md:text-base max-w-xl">
                  {profile.subtitle}
                </p>
              </div>
              <div className="md:text-right shrink-0">
                <div className="font-mono text-4xl md:text-5xl font-medium tracking-tight text-white tabular-nums">
                  {timeStr}
                </div>
                <div className="text-xs md:text-sm text-zinc-400 mt-1 capitalize">
                  {dateStr}
                </div>
              </div>
            </div>
          </section>
        )

      case 'stats':
        return (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <button
              onClick={() => onNavigate('notes')}
              className="group glass-card glass-card-hover rounded-2xl p-4 text-left cursor-pointer"
            >
              <div className="flex items-center justify-between text-zinc-400 mb-3">
                <span className="text-xs font-medium">Notlar</span>
                <StickyNote className="w-4 h-4 accent-text icon-pop" />
              </div>
              <div className="text-2xl font-semibold text-white">{notes.length}</div>
              <div className="text-[11px] text-zinc-500 mt-1">
                {notes.filter((n) => n.pinned).length} sabitlenmiş
              </div>
            </button>

            <button
              onClick={() => onNavigate('memories')}
              className="group glass-card glass-card-hover rounded-2xl p-4 text-left cursor-pointer"
            >
              <div className="flex items-center justify-between text-zinc-400 mb-3">
                <span className="text-xs font-medium">Anılar</span>
                <Heart className="w-4 h-4 text-rose-400 icon-pop" />
              </div>
              <div className="text-2xl font-semibold text-white">{memories.length}</div>
              <div className="text-[11px] text-zinc-500 mt-1">Kayıtlı özel an</div>
            </button>

            <button
              onClick={() => onNavigate('links')}
              className="group glass-card glass-card-hover rounded-2xl p-4 text-left cursor-pointer"
            >
              <div className="flex items-center justify-between text-zinc-400 mb-3">
                <span className="text-xs font-medium">Linkler</span>
                <Link2 className="w-4 h-4 text-emerald-400 icon-pop" />
              </div>
              <div className="text-2xl font-semibold text-white">{links.length}</div>
              <div className="text-[11px] text-zinc-500 mt-1">Hızlı kısayol</div>
            </button>

            <button
              onClick={() => onNavigate('tools')}
              className="group glass-card glass-card-hover rounded-2xl p-4 text-left cursor-pointer"
            >
              <div className="flex items-center justify-between text-zinc-400 mb-3">
                <span className="text-xs font-medium">Yapılacaklar</span>
                <Clock className="w-4 h-4 text-amber-400 icon-pop" />
              </div>
              <div className="text-2xl font-semibold text-white">
                {doneCount}/{todos.length}
              </div>
              <div className="text-[11px] text-zinc-500 mt-1">Tamamlandı</div>
            </button>
          </section>
        )

      case 'notes':
        return (
          <section className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <Pin className="w-4 h-4 accent-text" />
                Öne Çıkan Notlar
              </h2>
              <button
                onClick={() => onNavigate('notes')}
                className="text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
              >
                Tümünü gör <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {latestNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => onNavigate('notes')}
                  className="rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] p-4 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-medium accent-soft border px-2 py-0.5 rounded-md">
                      {note.tag}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {formatRelativeDate(note.updatedAt)}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium text-white truncate">
                    {note.title}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1.5 line-clamp-3 whitespace-pre-line leading-relaxed">
                    {note.content}
                  </p>
                </div>
              ))}
              {latestNotes.length === 0 && (
                <p className="text-xs text-zinc-500 py-4">Henüz not eklenmedi.</p>
              )}
            </div>
          </section>
        )

      case 'memory':
        if (!latestMemory && !isEditing) return null
        return (
          <section className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-400" />
                Son Anı
              </h2>
              <button
                onClick={() => onNavigate('memories')}
                className="text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
              >
                Zaman çizelgesi <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {latestMemory ? (
              <div className="rounded-xl bg-gradient-to-br from-rose-500/[0.07] to-purple-500/[0.04] border border-white/[0.06] p-4 flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-white/[0.06] flex items-center justify-center text-xl shrink-0">
                  {latestMemory.mood}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium text-white">
                      {latestMemory.title}
                    </h3>
                    <span className="text-[11px] text-zinc-400">
                      • {formatShortDate(latestMemory.date)}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300/90 mt-1.5 leading-relaxed">
                    {latestMemory.note}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-zinc-500 py-3">Henüz kayıtlı bir anı yok.</p>
            )}
          </section>
        )

      case 'media':
        return (
          <section className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <Clapperboard className="w-4 h-4 accent-text" />
                İzleme & Okuma
              </h2>
              <button
                onClick={() => onNavigate('media')}
                className="text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
              >
                Tümünü gör <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {featuredMedia.length > 0 ? (
              <div className="space-y-2.5">
                {featuredMedia.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onNavigate('media')}
                    className="w-full text-left rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.14] px-4 py-3 flex items-center justify-between gap-3 transition-all cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-medium accent-soft border px-1.5 py-0.5 rounded">
                          {item.type}
                        </span>
                        <span
                          className={`text-[10px] font-medium border px-1.5 py-0.5 rounded ${
                            statusBadge[item.status] || statusBadge.Listede
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-white truncate">
                        {item.title}
                      </div>
                    </div>
                    {item.rating > 0 && (
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-mono text-xs text-zinc-300">
                          {item.rating}
                        </span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 py-3">Listede henüz öğe yok.</p>
            )}
          </section>
        )

      case 'subscriptions':
        return (
          <section className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 accent-text" />
                Abonelik Özeti
              </span>
              <button
                onClick={() => onNavigate('subscriptions')}
                className="text-[11px] text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Detaylar
              </button>
            </div>
            {subSummary.entries.length > 0 ? (
              <div className="space-y-1">
                {subSummary.entries.map(([cur, monthly]) => (
                  <div
                    key={cur}
                    className="font-mono text-xl font-semibold text-white tabular-nums"
                  >
                    {formatMoney(monthly, cur)}
                    <span className="text-[11px] font-sans font-normal text-zinc-500 ml-1">
                      / ay
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-zinc-500">Kayıtlı abonelik yok.</div>
            )}
            {subSummary.nextBilling && (
              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
                <span className="text-zinc-400 truncate">
                  Sıradaki: <strong className="text-zinc-200">{subSummary.nextBilling.name}</strong>
                </span>
                <span className="accent-text font-mono shrink-0 ml-2">
                  Her ayın {subSummary.nextBilling.billingDay}&apos;i
                </span>
              </div>
            )}
          </section>
        )

      case 'markets':
        return <MarketsWidget onOpenMarkets={() => onNavigate('markets')} />

      case 'weather':
        return (
          <WeatherWidget
            city={profile.city || 'İstanbul'}
            onChangeCity={(city) => onUpdateProfile?.({ city })}
          />
        )

      case 'mood':
        return (
          <section className="glass-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                <BookHeart className="w-3.5 h-3.5 accent-text" />
                Bugünün Modu
              </span>
              <button
                onClick={() => onNavigate('journal')}
                className="text-[11px] text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Günlüğü aç
              </button>
            </div>
            {todayMoodMeta ? (
              <button
                onClick={() => onNavigate('journal')}
                className="w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-all hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: todayMoodMeta.bg,
                  borderColor: todayMoodMeta.border,
                }}
              >
                <span className="text-2xl">{todayMoodMeta.emoji}</span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-white">
                    {todayMoodMeta.label}
                  </div>
                  <div className="text-[11px] text-zinc-300/90 truncate">
                    {todayJournal.highlight ||
                      todayJournal.text ||
                      'Not eklemek için tıkla'}
                  </div>
                </div>
              </button>
            ) : (
              <div className="grid grid-cols-5 gap-1.5">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleQuickMood(m.id)}
                    className="group flex flex-col items-center gap-1 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/25 hover:bg-white/[0.08] transition-all cursor-pointer"
                    title={m.label}
                  >
                    <span className="text-lg icon-pop">{m.emoji}</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        )

      case 'countdown':
        if (!nextCountdown && !isEditing) return null
        return (
          <button
            onClick={() => onNavigate('countdowns')}
            className="w-full glass-card glass-card-hover rounded-2xl p-5 text-left cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                <Hourglass className="w-3.5 h-3.5 accent-text" />
                Yaklaşan Gün
              </span>
              <span className="text-base">{nextCountdown?.emoji || '🎯'}</span>
            </div>
            {nextCountdown ? (
              <>
                <div className="flex items-baseline justify-between gap-2">
                  <div className="text-sm font-medium text-white truncate">
                    {nextCountdown.title}
                  </div>
                  <div className="font-mono text-lg font-semibold accent-text shrink-0 tabular-nums">
                    {nextCountdown.diff.isToday
                      ? 'Bugün'
                      : `${nextCountdown.diff.days}g`}
                  </div>
                </div>
                <div className="text-[11px] text-zinc-500 mt-1">
                  {formatShortDate(nextCountdown.date)}
                </div>
              </>
            ) : (
              <div className="text-xs text-zinc-500 py-1">Yaklaşan gün yok.</div>
            )}
          </button>
        )

      case 'todos':
        return (
          <section className="glass-card rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-zinc-100 mb-3">
              Hızlı Yapılacaklar
            </h2>
            <form onSubmit={handleAddTodo} className="flex gap-2 mb-3">
              <input
                type="text"
                value={quickTodo}
                onChange={(e) => setQuickTodo(e.target.value)}
                placeholder="Görev ekle..."
                className="flex-1 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-lg px-3 py-2 text-xs text-white placeholder:text-zinc-500 outline-none transition-colors"
              />
              <button
                type="submit"
                className="p-2 rounded-lg accent-bg hover:opacity-90 transition-opacity cursor-pointer"
                aria-label="Görev ekle"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {todos.slice(0, 6).map((todo) => (
                <button
                  key={todo.id}
                  onClick={() => toggleTodo(todo.id)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/[0.04] transition-colors text-left cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      todo.done ? 'accent-bg border-transparent' : 'border-zinc-600'
                    }`}
                  >
                    {todo.done && <Check className="w-3 h-3" />}
                  </span>
                  <span
                    className={`text-xs truncate ${
                      todo.done ? 'line-through text-zinc-500' : 'text-zinc-200'
                    }`}
                  >
                    {todo.text}
                  </span>
                </button>
              ))}
              {todos.length === 0 && (
                <p className="text-xs text-zinc-500 py-2">Liste tertemiz!</p>
              )}
            </div>
          </section>
        )

      case 'links':
        return (
          <section className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-zinc-100">Hızlı Linkler</h2>
              <button
                onClick={() => onNavigate('links')}
                className="text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Düzenle
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {links.slice(0, 6).map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.15] hover:bg-white/[0.06] transition-all text-xs text-zinc-200"
                >
                  <span className="truncate font-medium">{link.name}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                </a>
              ))}
            </div>
          </section>
        )

      default:
        return null
    }
  }

  function renderSlot(item, indexInZone, zoneCount) {
    const content = renderWidgetContent(item.id)
    if (!content) return null
    if (!isEditing) return <div key={item.id}>{content}</div>

    const meta = WIDGET_MAP[item.id]
    const isDragging = dragId === item.id
    const isOver = dragOverId === item.id && dragId && dragId !== item.id
    const canCycleZone = meta && meta.allowedZones.length > 1

    return (
      <div
        key={item.id}
        draggable
        onDragStart={(e) => {
          setDragId(item.id)
          e.dataTransfer.effectAllowed = 'move'
          e.dataTransfer.setData('text/plain', item.id)
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.stopPropagation()
          if (dragOverId !== item.id) setDragOverId(item.id)
        }}
        onDragLeave={() => {
          if (dragOverId === item.id) setDragOverId(null)
        }}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          const sourceId = dragId || e.dataTransfer.getData('text/plain')
          handleDropOnWidget(sourceId, item.id)
        }}
        onDragEnd={clearDragState}
        className={`rounded-2xl border border-dashed p-2.5 transition-all ${
          isDragging
            ? 'opacity-45 border-[var(--accent)] scale-[0.99]'
            : isOver
            ? 'border-[var(--accent)] ring-2 ring-[var(--accent)] bg-[var(--accent-soft)]'
            : 'border-white/20 bg-white/[0.015]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2 mb-2 border-b border-white/[0.07]">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200 cursor-grab active:cursor-grabbing">
            <GripVertical className="w-3.5 h-3.5 accent-text shrink-0" />
            <span>{meta?.label || item.id}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => moveWidgetInZone(item.id, -1)}
              disabled={indexInZone === 0}
              className="p-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] disabled:opacity-30 text-zinc-300 cursor-pointer disabled:cursor-not-allowed"
              title="Yukarı taşı"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => moveWidgetInZone(item.id, 1)}
              disabled={indexInZone === zoneCount - 1}
              className="p-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] disabled:opacity-30 text-zinc-300 cursor-pointer disabled:cursor-not-allowed"
              title="Aşağı taşı"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            {canCycleZone && (
              <button
                type="button"
                onClick={() => cycleWidgetZone(item.id)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] text-[10px] font-medium text-zinc-300 cursor-pointer"
                title="Alanı değiştir"
              >
                <Columns2 className="w-3 h-3 accent-text" />
                <span className="hidden sm:inline">{ZONE_LABELS[item.zone]}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => toggleWidget(item.id)}
              className="p-1 rounded-lg bg-white/[0.05] hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 cursor-pointer"
              title="Gizle"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="pointer-events-none select-none opacity-95">{content}</div>
      </div>
    )
  }

  function renderZoneContainer(zoneId, widgets, className, emptyLabel) {
    const isDropHighlight = dragOverZone === zoneId && dragId && !dragOverId
    return (
      <div
        onDragOver={
          isEditing
            ? (e) => {
                e.preventDefault()
                if (dragOverZone !== zoneId) setDragOverZone(zoneId)
              }
            : undefined
        }
        onDragLeave={
          isEditing
            ? () => {
                if (dragOverZone === zoneId) setDragOverZone(null)
              }
            : undefined
        }
        onDrop={
          isEditing
            ? (e) => {
                e.preventDefault()
                const sourceId = dragId || e.dataTransfer.getData('text/plain')
                handleDropOnZone(sourceId, zoneId)
              }
            : undefined
        }
        className={`${className} space-y-5 transition-all ${
          isEditing
            ? `rounded-2xl p-2 border border-dashed ${
                isDropHighlight
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-white/10'
              }`
            : ''
        }`}
      >
        {isEditing && (
          <div className="px-2 pt-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
            {ZONE_LABELS[zoneId]}
          </div>
        )}
        {widgets.map((w, i) => renderSlot(w, i, widgets.length))}
        {isEditing && widgets.length === 0 && (
          <div className="py-8 px-4 text-center text-xs text-zinc-500 border border-dashed border-white/10 rounded-xl">
            {emptyLabel}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="density-gap animate-fade-up">
      {/* Top Edit Control Bar */}
      {!isEditing ? (
        <div className="flex justify-end -mb-2">
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-xs font-medium text-zinc-300 hover:text-white transition-all cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 accent-text" />
            Ana Sayfayı Düzenle
          </button>
        </div>
      ) : (
        <section className="glass-card p-4 sm:p-5 space-y-4 border border-[var(--accent-border)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 accent-text" />
                Ana Sayfa Düzenleyici
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Kartları sürükle, sırala, alanını değiştir veya istemediklerini gizle.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => updateLayout(DEFAULT_HOME_LAYOUT)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs text-zinc-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Sıfırla
              </button>
              <button
                type="button"
                onClick={() => {
                  clearDragState()
                  setIsEditing(false)
                }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl accent-bg text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Bitti
              </button>
            </div>
          </div>

          {/* Layout Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-zinc-400">Hazır düzenler:</span>
            {HOME_LAYOUT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => updateLayout(preset.layout)}
                className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Hidden / Addable Widgets */}
          <div className="pt-3 border-t border-white/[0.07] space-y-2">
            <span className="text-[11px] font-medium text-zinc-400">
              Gizli / Eklenebilir Widget&apos;lar
            </span>
            {hiddenWidgets.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {hiddenWidgets.map((hw) => {
                  const meta = WIDGET_MAP[hw.id]
                  return (
                    <button
                      key={hw.id}
                      type="button"
                      onClick={() => toggleWidget(hw.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-[var(--accent-soft)] border border-white/[0.1] hover:border-[var(--accent-border)] text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 accent-text" />
                      {meta?.label || hw.id}
                    </button>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs text-emerald-300/80">Tüm widget&apos;lar görünür.</p>
            )}
          </div>
        </section>
      )}

      {/* All Hidden Fallback */}
      {!isEditing && visibleCount === 0 && (
        <section className="glass-card p-10 text-center space-y-3">
          <p className="text-sm text-zinc-400">
            Tüm ana sayfa kartları gizlenmiş durumda.
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 rounded-xl accent-bg text-xs font-semibold hover:opacity-90 cursor-pointer"
            >
              Düzenle
            </button>
            <button
              onClick={() => updateLayout(DEFAULT_HOME_LAYOUT)}
              className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-zinc-200 cursor-pointer"
            >
              Varsayılana Sıfırla
            </button>
          </div>
        </section>
      )}

      {/* Top Zone (Full Width) */}
      {(topWidgets.length > 0 || isEditing) &&
        renderZoneContainer(
          'top',
          topWidgets,
          '',
          'Tam genişlikte göstermek için bir widget sürükle'
        )}

      {/* Main & Side Zones */}
      {(mainWidgets.length > 0 || sideWidgets.length > 0 || isEditing) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {(mainWidgets.length > 0 || isEditing) &&
            renderZoneContainer(
              'main',
              mainWidgets,
              !isEditing && sideWidgets.length === 0 ? 'lg:col-span-3' : 'lg:col-span-2',
              'Sol geniş alana bir widget sürükle'
            )}

          {(sideWidgets.length > 0 || isEditing) &&
            renderZoneContainer(
              'side',
              sideWidgets,
              !isEditing && mainWidgets.length === 0 ? 'lg:col-span-3' : 'lg:col-span-1',
              'Sağ alana bir widget sürükle'
            )}
        </div>
      )}
    </div>
  )
}
