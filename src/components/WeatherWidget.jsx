import { useState, useEffect } from 'react'
import {
  Check,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Loader2,
  MapPin,
  Moon,
  Pencil,
  Sun,
  Wind,
  X,
} from 'lucide-react'

function getWeatherMeta(code, isDay) {
  if (code === 0) {
    return {
      label: isDay ? 'Açık ve güneşli' : 'Açık',
      Icon: isDay ? Sun : Moon,
    }
  }
  if (code >= 1 && code <= 3) {
    return {
      label: code === 1 ? 'Az bulutlu' : code === 2 ? 'Parçalı bulutlu' : 'Bulutlu',
      Icon: Cloud,
    }
  }
  if (code === 45 || code === 48) {
    return { label: 'Sisli', Icon: CloudFog }
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'Yağışlı', Icon: CloudRain }
  }
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
    return { label: 'Karlı', Icon: CloudSnow }
  }
  if (code >= 95 && code <= 99) {
    return { label: 'Fırtınalı', Icon: CloudLightning }
  }
  return { label: 'Değişken', Icon: Cloud }
}

export default function WeatherWidget({ city = 'İstanbul', onChangeCity }) {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [draftCity, setDraftCity] = useState(city)

  useEffect(() => {
    setDraftCity(city)
  }, [city])

  useEffect(() => {
    const trimmed = (city || '').trim()
    if (!trimmed) {
      setWeather(null)
      setLoading(false)
      setError('Şehir adı girilmedi')
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError('')

    async function fetchWeather() {
      try {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&language=tr&format=json`,
          { signal: controller.signal }
        )
        if (!geoRes.ok) throw new Error('Geo error')
        const geoJson = await geoRes.json()
        const place = geoJson?.results?.[0]
        if (!place) {
          setWeather(null)
          setError('Şehir bulunamadı')
          return
        }

        const wRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&timezone=auto`,
          { signal: controller.signal }
        )
        if (!wRes.ok) throw new Error('Weather error')
        const wJson = await wRes.json()
        const cur = wJson?.current
        if (!cur) throw new Error('No current data')

        setWeather({
          name: place.name,
          temp: Math.round(cur.temperature_2m),
          feelsLike: Math.round(cur.apparent_temperature),
          wind: Math.round(cur.wind_speed_10m),
          code: cur.weather_code,
          isDay: cur.is_day === 1,
        })
      } catch (err) {
        if (err.name === 'AbortError') return
        setWeather(null)
        setError('Hava durumu alınamadı')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchWeather()
    return () => controller.abort()
  }, [city])

  function handleSaveCity(e) {
    e.preventDefault()
    const next = draftCity.trim()
    if (!next) return
    onChangeCity?.(next)
    setIsEditing(false)
  }

  const meta = weather ? getWeatherMeta(weather.code, weather.isDay) : null
  const WeatherIcon = meta?.Icon || Cloud

  return (
    <section className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        {isEditing ? (
          <form onSubmit={handleSaveCity} className="flex items-center gap-1.5 flex-1">
            <input
              type="text"
              autoFocus
              value={draftCity}
              onChange={(e) => setDraftCity(e.target.value)}
              placeholder="Şehir (ör. Ankara)"
              className="flex-1 min-w-0 bg-white/[0.05] border border-white/[0.12] focus:border-white/30 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
            />
            <button
              type="submit"
              className="p-1.5 rounded-lg accent-bg hover:opacity-90 cursor-pointer shrink-0"
              aria-label="Şehri kaydet"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftCity(city)
                setIsEditing(false)
              }}
              className="p-1.5 rounded-lg bg-white/[0.05] text-zinc-400 hover:text-white cursor-pointer shrink-0"
              aria-label="İptal"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <>
            <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 accent-text shrink-0" />
              <span className="truncate">{weather?.name || city}</span>
            </span>
            <button
              onClick={() => setIsEditing(true)}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
              title="Şehri değiştir"
              aria-label="Şehri değiştir"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-3 text-xs text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin accent-text" />
          <span>Yükleniyor...</span>
        </div>
      ) : error ? (
        <div className="py-2 text-xs text-zinc-400">
          <p className="text-rose-400/90">{error}</p>
          <button
            onClick={() => setIsEditing(true)}
            className="mt-1.5 text-[11px] accent-text hover:underline cursor-pointer"
          >
            Farklı bir şehir dene
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-mono text-3xl font-semibold text-white tabular-nums">
              {weather.temp}°
            </div>
            <div className="text-xs text-zinc-300 mt-0.5">{meta.label}</div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-500 mt-2">
              <span>Hissedilen {weather.feelsLike}°</span>
              <span className="inline-flex items-center gap-1">
                <Wind className="w-3 h-3" />
                {weather.wind} km/s
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl accent-soft border flex items-center justify-center shrink-0">
            <WeatherIcon className="w-6 h-6 icon-pop" />
          </div>
        </div>
      )}
    </section>
  )
}
