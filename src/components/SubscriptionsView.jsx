import { useState, useMemo } from 'react'
import { CalendarDays, CreditCard, Pencil, Plus, Trash2, X } from 'lucide-react'

const CATEGORIES = ['Eğlence', 'Bulut', 'Üretkenlik', 'Diğer']
const CURRENCIES = ['₺', '$', '€']

function formatMoney(amount, currency) {
  const formatted = Number(amount || 0).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return currency === '₺' ? `${formatted} ₺` : `${currency}${formatted}`
}

export default function SubscriptionsView({ subscriptions, setSubscriptions }) {
  const [activeCategory, setActiveCategory] = useState('Tümü')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [currency, setCurrency] = useState('₺')
  const [cycle, setCycle] = useState('monthly')
  const [billingDay, setBillingDay] = useState('1')
  const [category, setCategory] = useState('Eğlence')

  const filtered = useMemo(
    () =>
      subscriptions
        .filter((s) => (activeCategory === 'Tümü' ? true : s.category === activeCategory))
        .sort((a, b) => {
          const dayDiff = (Number(a.billingDay) || 1) - (Number(b.billingDay) || 1)
          if (dayDiff !== 0) return dayDiff
          return (a.name || '').localeCompare(b.name || '', 'tr-TR')
        }),
    [subscriptions, activeCategory]
  )

  const totalsByCurrency = subscriptions.reduce((acc, sub) => {
    const cur = sub.currency || '₺'
    const numPrice = Number(sub.price) || 0
    if (!acc[cur]) acc[cur] = { monthly: 0, yearly: 0 }
    acc[cur].monthly += sub.cycle === 'yearly' ? numPrice / 12 : numPrice
    acc[cur].yearly += sub.cycle === 'yearly' ? numPrice : numPrice * 12
    return acc
  }, {})

  const currencyEntries = Object.entries(totalsByCurrency)

  function resetForm() {
    setEditingId(null)
    setName('')
    setPrice('')
    setCurrency('₺')
    setBillingDay('1')
    setCycle('monthly')
    setCategory('Eğlence')
    setIsFormOpen(false)
  }

  function startEdit(sub) {
    setEditingId(sub.id)
    setName(sub.name)
    setPrice(String(sub.price))
    setCurrency(sub.currency || '₺')
    setCycle(sub.cycle || 'monthly')
    setBillingDay(String(sub.billingDay || 1))
    setCategory(sub.category || 'Diğer')
    setIsFormOpen(true)
  }

  function handleSave(e) {
    e.preventDefault()
    const numPrice = Number(price)
    if (!name.trim() || Number.isNaN(numPrice) || numPrice < 0 || price === '') return
    const day = Math.min(31, Math.max(1, Number(billingDay) || 1))

    if (editingId) {
      setSubscriptions(
        subscriptions.map((s) =>
          s.id === editingId
            ? {
                ...s,
                name: name.trim(),
                price: numPrice,
                currency,
                cycle,
                billingDay: day,
                category,
              }
            : s
        )
      )
    } else {
      setSubscriptions([
        ...subscriptions,
        {
          id: crypto.randomUUID(),
          name: name.trim(),
          price: numPrice,
          currency,
          cycle,
          billingDay: day,
          category,
        },
      ])
    }
    resetForm()
  }

  function deleteItem(id) {
    setSubscriptions(subscriptions.filter((s) => s.id !== id))
    if (editingId === id) resetForm()
  }

  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Abonelikler</h1>
          <p className="text-sm text-zinc-400">
            Aylık ve yıllık düzenli ödemelerini tek yerde takip et.
          </p>
        </div>
        <button
          onClick={() => (isFormOpen ? resetForm() : setIsFormOpen(true))}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl accent-bg text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
        >
          {isFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isFormOpen ? 'Vazgeç' : 'Abonelik Ekle'}
        </button>
      </div>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <div className="text-xs font-medium text-zinc-400 mb-2">Aylık Tahmini</div>
          {currencyEntries.length > 0 ? (
            <div className="space-y-1">
              {currencyEntries.map(([cur, vals]) => (
                <div
                  key={cur}
                  className="font-mono text-2xl font-semibold text-white tabular-nums"
                >
                  {formatMoney(vals.monthly, cur)}
                </div>
              ))}
            </div>
          ) : (
            <div className="font-mono text-2xl font-semibold text-zinc-500">0,00 ₺</div>
          )}
          <div className="text-[11px] text-zinc-500 mt-2">
            {subscriptions.length} aktif abonelik
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="text-xs font-medium text-zinc-400 mb-2">Yıllık Tahmini</div>
          {currencyEntries.length > 0 ? (
            <div className="space-y-1">
              {currencyEntries.map(([cur, vals]) => (
                <div
                  key={cur}
                  className="font-mono text-2xl font-semibold accent-text tabular-nums"
                >
                  {formatMoney(vals.yearly, cur)}
                </div>
              ))}
            </div>
          ) : (
            <div className="font-mono text-2xl font-semibold text-zinc-500">0,00 ₺</div>
          )}
          <div className="text-[11px] text-zinc-500 mt-2">
            Döviz birimleri ayrı hesaplanır
          </div>
        </div>
      </section>

      {isFormOpen && (
        <form onSubmit={handleSave} className="glass-card p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Servis adı (ör. Netflix)"
              className="sm:col-span-2 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Tutar"
                className="flex-1 min-w-0 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
              />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-zinc-900 border border-white/[0.08] rounded-xl px-2.5 py-2.5 text-sm text-white outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="number"
              min="1"
              max="31"
              value={billingDay}
              onChange={(e) => setBillingDay(e.target.value)}
              placeholder="Gün (1-31)"
              className="bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setCycle('monthly')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    cycle === 'monthly'
                      ? 'accent-bg'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Aylık
                </button>
                <button
                  type="button"
                  onClick={() => setCycle('yearly')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    cycle === 'yearly'
                      ? 'accent-bg'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Yıllık
                </button>
              </div>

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

      {/* Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {['Tümü', ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setActiveCategory(c)}
            className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeCategory === c
                ? 'bg-white/10 text-white border border-white/15'
                : 'bg-white/[0.03] text-zinc-400 border border-white/[0.06] hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((sub) => (
          <div
            key={sub.id}
            className="glass-card glass-card-hover p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-medium accent-soft border px-2 py-0.5 rounded-md">
                  {sub.category}
                </span>
                <span className="text-[11px] font-medium text-zinc-300 bg-white/[0.05] border border-white/[0.08] px-2 py-0.5 rounded-md">
                  {sub.cycle === 'yearly' ? 'Yıllık' : 'Aylık'}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => startEdit(sub)}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                  title="Düzenle"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteItem(sub.id)}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Sil"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center shrink-0">
                <CreditCard className="w-4.5 h-4.5 accent-text icon-pop" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-medium text-white truncate">{sub.name}</h3>
                <div className="inline-flex items-center gap-1 text-[11px] text-zinc-400 mt-0.5">
                  <CalendarDays className="w-3 h-3" />
                  <span>
                    {sub.cycle === 'yearly'
                      ? `Yılda bir (${sub.billingDay}. gün)`
                      : `Her ayın ${sub.billingDay}'i`}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/[0.05] flex items-baseline justify-between">
              <span className="font-mono text-xl font-semibold text-white tabular-nums">
                {formatMoney(sub.price, sub.currency)}
              </span>
              <span className="text-[11px] text-zinc-500">
                / {sub.cycle === 'yearly' ? 'yıl' : 'ay'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="glass-card p-10 text-center text-sm text-zinc-500">
          Bu kategoride henüz abonelik yok.
        </div>
      )}
    </div>
  )
}
