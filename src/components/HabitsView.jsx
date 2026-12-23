import { useState } from 'react'
import { Check, Flame, Plus, Trash2, X } from 'lucide-react'
import { getHabitStreak, getLastNDays } from '../data/store'

const EMOJIS = ['💧', '📚', '🏃', '🧘', '✍️', '🎧', '🍎', '😴']

export default function HabitsView({ habits, setHabits }) {
  const [isAdding, setIsAdding] = useState(false)
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('💧')
  const days = getLastNDays(7)
  const todayIso = days[days.length - 1].iso

  const completedToday = habits.filter((h) => h.history?.includes(todayIso)).length

  function handleAdd(e) {
    e.preventDefault()
    if (!name.trim()) return
    setHabits([
      ...habits,
      { id: crypto.randomUUID(), name: name.trim(), emoji, history: [] },
    ])
    setName('')
    setEmoji('💧')
    setIsAdding(false)
  }

  function toggleDay(habitId, iso) {
    setHabits(
      habits.map((h) => {
        if (h.id !== habitId) return h
        const hist = h.history || []
        const exists = hist.includes(iso)
        return {
          ...h,
          history: exists ? hist.filter((d) => d !== iso) : [...hist, iso],
        }
      })
    )
  }

  function deleteHabit(id) {
    setHabits(habits.filter((h) => h.id !== id))
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Alışkanlıklar</h1>
          <p className="text-sm text-zinc-400">
            Bugün {completedToday}/{habits.length} alışkanlık tamamlandı. Zinciri kırma!
          </p>
        </div>
        <button
          onClick={() => setIsAdding((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl accent-bg text-white text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
        >
          {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isAdding ? 'Vazgeç' : 'Alışkanlık Ekle'}
        </button>
      </div>

      {/* Daily Progress Bar */}
      {habits.length > 0 && (
        <div className="glass-card rounded-2xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl accent-soft border flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-zinc-300 font-medium">Günlük ilerleme</span>
              <span className="font-mono accent-text">
                %{Math.round((completedToday / habits.length) * 100)}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className="h-full accent-bg rounded-full transition-all duration-500"
                style={{ width: `${(completedToday / habits.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {isAdding && (
        <form onSubmit={handleAdd} className="glass-card rounded-2xl p-5 space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alışkanlık adı (ör. 10.000 adım)"
            className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className={`w-9 h-9 rounded-xl text-base flex items-center justify-center transition-all cursor-pointer ${
                    emoji === em
                      ? 'accent-soft border scale-105'
                      : 'bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08]'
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

      {/* Habit Rows */}
      <div className="space-y-3">
        {habits.map((habit) => {
          const streak = getHabitStreak(habit.history)
          return (
            <div
              key={habit.id}
              className="glass-card glass-card-hover rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center justify-between sm:justify-start gap-3 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center text-xl shrink-0">
                    {habit.emoji}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-medium text-white truncate">
                      {habit.name}
                    </h3>
                    <div className="inline-flex items-center gap-1 text-[11px] text-amber-300/90 mt-0.5">
                      <Flame className="w-3 h-3" />
                      <span>{streak} günlük seri</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => deleteHabit(habit.id)}
                  className="sm:hidden p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto pb-0.5">
                {days.map((day) => {
                  const done = habit.history?.includes(day.iso)
                  return (
                    <button
                      key={day.iso}
                      onClick={() => toggleDay(habit.id, day.iso)}
                      className={`flex flex-col items-center justify-center w-10 h-12 rounded-xl border transition-all cursor-pointer shrink-0 ${
                        done
                          ? 'accent-bg border-transparent text-white shadow-md scale-[1.03]'
                          : day.isToday
                          ? 'bg-white/[0.06] border-white/25 text-zinc-200 hover:bg-white/[0.1]'
                          : 'bg-white/[0.02] border-white/[0.06] text-zinc-500 hover:bg-white/[0.06]'
                      }`}
                      title={day.iso}
                    >
                      <span className="text-[9px] uppercase font-medium opacity-80">
                        {day.label}
                      </span>
                      <span className="mt-0.5">
                        {done ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <span className="block w-1.5 h-1.5 rounded-full bg-current opacity-40" />
                        )}
                      </span>
                    </button>
                  )
                })}
                <button
                  onClick={() => deleteHabit(habit.id)}
                  className="hidden sm:flex p-2 ml-1 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )
        })}

        {habits.length === 0 && (
          <div className="glass-card rounded-2xl p-10 text-center text-sm text-zinc-500">
            Henüz alışkanlık eklenmedi. İlk rutinini oluşturarak başla.
          </div>
        )}
      </div>
    </div>
  )
}
