import { useState, useEffect } from 'react'
import {
  ArrowUpRight,
  BookHeart,
  Check,
  Clock,
  Heart,
  Hourglass,
  Link2,
  Pin,
  Plus,
  StickyNote,
  Sparkles,
} from 'lucide-react'
import {
  MOOD_OPTIONS,
  formatRelativeDate,
  formatShortDate,
  getCountdownDiff,
  getLocalDateStr,
} from '../data/store'
import WeatherWidget from './WeatherWidget'

function getGreeting(hour) {
  if (hour >= 5 && hour < 12) return 'Günaydın'
  if (hour >= 12 && hour < 18) return 'İyi günler'
  if (hour >= 18 && hour < 23) return 'İyi akşamlar'
  return 'İyi geceler'
}

export default function Overview({
  profile,
  onUpdateProfile,
  notes,
  memories,
  journal,
  setJournal,
  countdowns,
  links,
  todos,
  setTodos,
  onNavigate,
}) {
  const [now, setNow] = useState(new Date())
  const [quickTodo, setQuickTodo] = useState('')

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const pinnedNotes = notes.filter((n) => n.pinned).slice(0, 2)
  const latestNotes = pinnedNotes.length > 0 ? pinnedNotes : notes.slice(0, 2)
  const latestMemory = [...memories].sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0]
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

  return (
    <div className="density-gap animate-fade-up">
      {/* Hero Banner */}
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
              {getGreeting(now.getHours())}{profile.displayName ? `, ${profile.displayName}` : ''}.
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

      {/* Quick Stats */}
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Pinned Notes + Latest Memory */}
        <div className="lg:col-span-2 space-y-5">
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

          {latestMemory && (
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
            </section>
          )}
        </div>

        {/* Weather + Today's Mood + Countdown + Quick Checklist + Shortcuts */}
        <div className="space-y-5">
          <WeatherWidget
            city={profile.city || 'İstanbul'}
            onChangeCity={(city) => onUpdateProfile?.({ city })}
          />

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
                    {todayJournal.highlight || todayJournal.text || 'Not eklemek için tıkla'}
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

          {nextCountdown && (
            <button
              onClick={() => onNavigate('countdowns')}
              className="w-full glass-card glass-card-hover rounded-2xl p-5 text-left cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                  <Hourglass className="w-3.5 h-3.5 accent-text" />
                  Yaklaşan Gün
                </span>
                <span className="text-base">{nextCountdown.emoji}</span>
              </div>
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
            </button>
          )}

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
                      todo.done
                        ? 'accent-bg border-transparent'
                        : 'border-zinc-600'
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
        </div>
      </div>
    </div>
  )
}
