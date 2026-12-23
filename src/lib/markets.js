const TROY_OUNCE_GRAMS = 31.1034768
const CACHE_TTL_MS = 60_000

let cachedSnapshot = null
let cachedAt = 0

export async function fetchLiveMarkets(signal, force = false) {
  if (!force && cachedSnapshot && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedSnapshot
  }

  let fiat = null
  let crypto = null
  let errors = []

  const [fiatRes, cryptoRes] = await Promise.allSettled([
    fetch('https://open.er-api.com/v6/latest/USD', { signal }),
    fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,pax-gold&vs_currencies=usd,try&include_24hr_change=true',
      { signal }
    ),
  ])

  if (fiatRes.status === 'fulfilled' && fiatRes.value.ok) {
    try {
      const json = await fiatRes.value.json()
      const r = json?.rates
      if (r?.TRY && r?.EUR && r?.GBP) {
        fiat = {
          usdTry: r.TRY,
          eurTry: r.TRY / r.EUR,
          gbpTry: r.TRY / r.GBP,
        }
      }
    } catch {
      errors.push('Döviz verisi okunamadı')
    }
  } else if (fiatRes.status === 'rejected' && fiatRes.reason?.name === 'AbortError') {
    throw fiatRes.reason
  } else {
    errors.push('Döviz servisi yanıt vermedi')
  }

  if (cryptoRes.status === 'fulfilled' && cryptoRes.value.ok) {
    try {
      const json = await cryptoRes.value.json()
      const paxTry =
        json['pax-gold']?.try ||
        (json['pax-gold']?.usd && fiat?.usdTry
          ? json['pax-gold'].usd * fiat.usdTry
          : null)
      const paxUsd =
        json['pax-gold']?.usd ||
        (paxTry && fiat?.usdTry ? paxTry / fiat.usdTry : null)

      crypto = {
        btc: {
          usd: json.bitcoin?.usd ?? null,
          try: json.bitcoin?.try ?? null,
          change24h: json.bitcoin?.usd_24h_change ?? null,
        },
        eth: {
          usd: json.ethereum?.usd ?? null,
          try: json.ethereum?.try ?? null,
          change24h: json.ethereum?.usd_24h_change ?? null,
        },
        sol: {
          usd: json.solana?.usd ?? null,
          try: json.solana?.try ?? null,
          change24h: json.solana?.usd_24h_change ?? null,
        },
        goldGram: {
          try: paxTry ? paxTry / TROY_OUNCE_GRAMS : null,
          usd: paxUsd ? paxUsd / TROY_OUNCE_GRAMS : null,
          change24h: json['pax-gold']?.usd_24h_change ?? null,
        },
      }
    } catch {
      errors.push('Kripto/Altın verisi okunamadı')
    }
  } else if (cryptoRes.status === 'rejected' && cryptoRes.reason?.name === 'AbortError') {
    throw cryptoRes.reason
  } else {
    errors.push('Kripto/Altın servisi yanıt vermedi')
  }

  if (!fiat && !crypto) {
    throw new Error('Piyasa verileri şu an alınamıyor.')
  }

  // Merge with previous partial cache if one API temporarily failed
  const usdTry = fiat?.usdTry ?? cachedSnapshot?.usdTry ?? null
  const eurTry = fiat?.eurTry ?? cachedSnapshot?.eurTry ?? null
  const gbpTry = fiat?.gbpTry ?? cachedSnapshot?.gbpTry ?? null

  const snapshot = {
    updatedAt: new Date().toISOString(),
    usdTry,
    eurTry,
    gbpTry,
    goldGram: crypto?.goldGram ?? cachedSnapshot?.goldGram ?? null,
    btc: crypto?.btc ?? cachedSnapshot?.btc ?? null,
    eth: crypto?.eth ?? cachedSnapshot?.eth ?? null,
    sol: crypto?.sol ?? cachedSnapshot?.sol ?? null,
    partialWarning: errors.length > 0 ? errors.join(' • ') : '',
  }

  cachedSnapshot = snapshot
  cachedAt = Date.now()
  return snapshot
}
