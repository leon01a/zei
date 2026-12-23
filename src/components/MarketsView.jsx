import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  ArrowLeftRight,
  Check,
  Copy,
  Loader2,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { fetchLiveMarkets } from '../lib/markets'

const CONVERTER_UNITS = [
  { id: 'TRY', label: 'TRY (₺)' },
  { id: 'USD', label: 'USD ($)' },
  { id: 'EUR', label: 'EUR (€)' },
  { id: 'GBP', label: 'GBP (£)' },
  { id: 'GOLD', label: 'Gram Altın' },
  { id: 'BTC', label: 'Bitcoin (BTC)' },
  { id: 'ETH', label: 'Ethereum (ETH)' },
]

function fmtTry(num, digits = 2) {
  if (num == null || !Number.isFinite(num)) return '—'
  return `${num.toLocaleString('tr-TR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })} ₺`
}

function fmtUsd(num, digits = 2) {
  if (num == null || !Number.isFinite(num)) return '—'
  return `$${num.toLocaleString('tr-TR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`
}

function ChangeBadge({ value }) {
  if (value == null || !Number.isFinite(value)) return null
  const positive = value >= 0
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-mono font-medium px-2 py-0.5 rounded-full border ${
        positive
          ? 'bg-emerald-500/12 border-emerald-400/25 text-emerald-300'
          : 'bg-rose-500/12 border-rose-400/25 text-rose-300'
      }`}
    >
      {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      {positive ? '+' : ''}
      {value.toFixed(2)}%
    </span>
  )
}

export default function MarketsView() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [amount, setAmount] = useState('100')
  const [fromUnit, setFromUnit] = useState('USD')
  const [toUnit, setToUnit] = useState('TRY')
  const [copied, setCopied] = useState(false)

  const load = useCallback(async (force = false, signal) => {
    setLoading(true)
    setError('')
    try {
      const snap = await fetchLiveMarkets(signal, force)
      setData(snap)
    } catch (err) {
      if (err?.name === 'AbortError') return
      setError(err?.message || 'Veriler alınamadı.')
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(false, controller.signal)
    return () => controller.abort()
  }, [load])

  const unitInTry = useMemo(() => {
    if (!data) return {}
    return {
      TRY: 1,
      USD: data.usdTry,
      EUR: data.eurTry,
      GBP: data.gbpTry,
      GOLD: data.goldGram?.try ?? null,
      BTC: data.btc?.try ?? (data.btc?.usd && data.usdTry ? data.btc.usd * data.usdTry : null),
      ETH: data.eth?.try ?? (data.eth?.usd && data.usdTry ? data.eth.usd * data.usdTry : null),
    }
  }, [data])

  const converted = useMemo(() => {
    const num = Number(amount)
    if (!Number.isFinite(num) || num < 0) return null
    const fromRate = unitInTry[fromUnit]
    const toRate = unitInTry[toUnit]
    if (!fromRate || !toRate) return null
    return (num * fromRate) / toRate
  }, [amount, fromUnit, toUnit, unitInTry])

  const formattedConverted =
    converted != null
      ? converted.toLocaleString('tr-TR', {
          minimumFractionDigits: toUnit === 'BTC' || toUnit === 'ETH' ? 6 : 2,
          maximumFractionDigits: toUnit === 'BTC' || toUnit === 'ETH' ? 6 : 2,
        })
      : '—'

  function handleSwap() {
    setFromUnit(toUnit)
    setToUnit(fromUnit)
  }

  function handleCopy() {
    if (formattedConverted === '—') return
    navigator.clipboard?.writeText(`${formattedConverted} ${toUnit}`).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  const cards = data
    ? [
        { id: 'usd', label: 'Dolar (USD/TRY)', value: fmtTry(data.usdTry, 3), sub: '1 USD' },
        { id: 'eur', label: 'Euro (EUR/TRY)', value: fmtTry(data.eurTry, 3), sub: '1 EUR' },
        { id: 'gbp', label: 'Sterlin (GBP/TRY)', value: fmtTry(data.gbpTry, 3), sub: '1 GBP' },
        {
          id: 'gold',
          label: 'Gram Altın (Yaklaşık)',
          value: fmtTry(data.goldGram?.try, 2),
          sub: fmtUsd(data.goldGram?.usd, 2),
          change: data.goldGram?.change24h,
        },
        {
          id: 'btc',
          label: 'Bitcoin (BTC)',
          value: fmtUsd(data.btc?.usd, 0),
          sub: fmtTry(data.btc?.try, 0),
          change: data.btc?.change24h,
        },
        {
          id: 'eth',
          label: 'Ethereum (ETH)',
          value: fmtUsd(data.eth?.usd, 0),
          sub: fmtTry(data.eth?.try, 0),
          change: data.eth?.change24h,
        },
        {
          id: 'sol',
          label: 'Solana (SOL)',
          value: fmtUsd(data.sol?.usd, 2),
          sub: fmtTry(data.sol?.try, 0),
          change: data.sol?.change24h,
        },
      ]
    : []

  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Piyasalar & Çevirici</h1>
          <p className="text-sm text-zinc-400">
            {data?.updatedAt
              ? `Son güncelleme: ${new Date(data.updatedAt).toLocaleTimeString('tr-TR', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}`
              : 'Canlı döviz, altın ve kripto kurları.'}
          </p>
        </div>
        <button
          onClick={() => load(true)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl accent-bg text-xs font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          Yenile
        </button>
      </div>

      {error && (
        <div className="rounded-xl px-4 py-3 text-xs bg-rose-500/10 border border-rose-400/25 text-rose-300">
          {error}
        </div>
      )}

      {data?.partialWarning && (
        <div className="rounded-xl px-4 py-2.5 text-xs bg-amber-500/10 border border-amber-400/25 text-amber-200/90">
          Kısmi veri: {data.partialWarning}
        </div>
      )}

      {/* Quick Converter */}
      <section className="glass-card p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <ArrowLeftRight className="w-4 h-4 accent-text" />
          Hızlı Çevirici
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_160px_auto_160px] gap-3 items-center">
          <input
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Tutar..."
            className="bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none"
          />
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="bg-zinc-900 border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm text-white outline-none"
          >
            {CONVERTER_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
          <button
            onClick={handleSwap}
            className="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-zinc-200 transition-colors cursor-pointer mx-auto"
            title="Yer değiştir"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="bg-zinc-900 border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm text-white outline-none"
          >
            {CONVERTER_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.07]">
          <div>
            <div className="text-[11px] text-zinc-400">Sonuç</div>
            <div className="font-mono text-2xl sm:text-3xl font-semibold accent-text tabular-nums">
              {formattedConverted}{' '}
              <span className="text-sm font-sans text-zinc-400">{toUnit}</span>
            </div>
          </div>
          <button
            onClick={handleCopy}
            disabled={formattedConverted === '—'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-40 border border-white/[0.08] text-xs font-medium text-zinc-200 cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copied ? 'Kopyalandı' : 'Kopyala'}
          </button>
        </div>
      </section>

      {/* Rate Cards */}
      {loading && !data ? (
        <div className="glass-card p-10 flex items-center justify-center gap-2 text-sm text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin accent-text" />
          Piyasa verileri yükleniyor...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {cards.map((card) => (
            <div key={card.id} className="glass-card glass-card-hover p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-400 truncate">
                  {card.label}
                </span>
                <ChangeBadge value={card.change} />
              </div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                {card.value}
              </div>
              <div className="text-[11px] font-mono text-zinc-500">{card.sub}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
