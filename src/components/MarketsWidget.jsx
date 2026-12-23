import { useState, useEffect } from 'react'
import { Loader2, TrendingUp } from 'lucide-react'
import { fetchLiveMarkets } from '../lib/markets'

export default function MarketsWidget({ onOpenMarkets }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetchLiveMarkets(controller.signal, false)
      .then((snap) => {
        setData(snap)
        setError(false)
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return
        setError(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  const fmt = (n, digits = 2) =>
    n != null && Number.isFinite(n)
      ? n.toLocaleString('tr-TR', {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        })
      : '—'

  return (
    <section className="glass-card p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 accent-text" />
          Canlı Kurlar
        </span>
        <button
          onClick={onOpenMarkets}
          className="text-[11px] text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          Detaylar
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-2 text-xs text-zinc-400">
          <Loader2 className="w-3.5 h-3.5 animate-spin accent-text" />
          Yükleniyor...
        </div>
      ) : error || !data ? (
        <p className="text-xs text-zinc-500">Kurlar şu an alınamıyor.</p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
            <div className="text-[10px] text-zinc-500">USD / TRY</div>
            <div className="font-mono text-sm font-semibold text-white tabular-nums">
              {fmt(data.usdTry, 2)} ₺
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
            <div className="text-[10px] text-zinc-500">EUR / TRY</div>
            <div className="font-mono text-sm font-semibold text-white tabular-nums">
              {fmt(data.eurTry, 2)} ₺
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
            <div className="text-[10px] text-zinc-500">Gram Altın</div>
            <div className="font-mono text-sm font-semibold text-white tabular-nums">
              {fmt(data.goldGram?.try, 0)} ₺
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
            <div className="text-[10px] text-zinc-500">BTC / USD</div>
            <div className="font-mono text-sm font-semibold text-white tabular-nums">
              ${fmt(data.btc?.usd, 0)}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
