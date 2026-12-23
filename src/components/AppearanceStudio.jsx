import { useState, useEffect } from 'react'
import {
  Check,
  Image as ImageIcon,
  Layers,
  Lock,
  Palette,
  RotateCcw,
  Sparkles,
  Type,
  X,
} from 'lucide-react'
import {
  ACCENT_OPTIONS,
  CANVAS_EFFECT_OPTIONS,
  CARD_STYLES,
  DEFAULT_APPEARANCE,
  DENSITY_OPTIONS,
  FONT_OPTIONS,
  FONT_SCALE_OPTIONS,
  PATTERN_OPTIONS,
  RADIUS_OPTIONS,
  SIDEBAR_OPTIONS,
  SURFACE_OPTIONS,
  THEME_PRESETS,
  WALLPAPER_PRESETS,
  getActiveAccentHex,
  isValidImageUrl,
} from '../data/appearance'

const TABS = [
  { id: 'presets', label: 'Temalar', icon: Sparkles },
  { id: 'color', label: 'Renk & Kart', icon: Palette },
  { id: 'backdrop', label: 'Arka Plan', icon: ImageIcon },
  { id: 'layout', label: 'Yazı & Profil', icon: Type },
]

function SliderRow({ label, value, unit, min, max, step = 1, onChange }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-300 font-medium">{label}</span>
        <span className="font-mono text-[11px] accent-text tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full studio-slider"
      />
    </div>
  )
}

export default function AppearanceStudio({
  open,
  onClose,
  profile,
  appearance,
  onUpdateProfile,
  onUpdateAppearance,
  onResetAppearance,
}) {
  const [tab, setTab] = useState('presets')
  const [pinDraft, setPinDraft] = useState('')
  const [wallpaperInput, setWallpaperInput] = useState(appearance.wallpaperUrl || '')
  const [wallpaperError, setWallpaperError] = useState('')

  useEffect(() => {
    setWallpaperInput(appearance.wallpaperUrl || '')
    setWallpaperError('')
  }, [appearance.wallpaperUrl, open])

  if (!open) return null

  const activeHex = getActiveAccentHex(appearance)
  const activeWallpaper = WALLPAPER_PRESETS.find((w) => w.id === appearance.wallpaperPreset)
  const showCustomWallpaper =
    appearance.wallpaperPreset === 'custom' && isValidImageUrl(appearance.wallpaperUrl)

  function applyPreset(preset) {
    onUpdateAppearance({
      ...preset.values,
      wallpaperUrl: '',
    })
    setWallpaperInput('')
    setWallpaperError('')
  }

  function handleApplyWallpaperUrl(e) {
    e.preventDefault()
    const trimmed = wallpaperInput.trim()
    if (!trimmed) {
      setWallpaperError('')
      onUpdateAppearance({ wallpaperPreset: 'none', wallpaperUrl: '' })
      return
    }
    if (!isValidImageUrl(trimmed)) {
      setWallpaperError('Geçerli bir https:// veya http:// görsel bağlantısı gir.')
      return
    }
    setWallpaperError('')
    onUpdateAppearance({
      presetId: 'custom',
      wallpaperPreset: 'custom',
      wallpaperUrl: trimmed,
    })
  }

  function handleSavePin() {
    if (/^\d{4}$/.test(pinDraft)) {
      onUpdateProfile({ pin: pinDraft })
      setPinDraft('')
    }
  }

  function handleClearPin() {
    onUpdateProfile({ pin: '' })
  }

  function handleReset() {
    onResetAppearance()
    setWallpaperInput('')
    setWallpaperError('')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="glass-card w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-white/12 shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/[0.08] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl accent-bg flex items-center justify-center shrink-0">
              <Palette className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-white truncate">
                Görünüm & Özelleştirme Stüdyosu
              </h2>
              <p className="text-[11px] text-zinc-400 truncate">
                Her değişiklik anında uygulanır ve bulutla senkronlanır.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[11px] font-medium text-zinc-300 transition-colors cursor-pointer"
              title="Varsayılan görünüme dön"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sıfırla</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Mini Preview Strip */}
        <div className="px-5 pt-4 pb-3 border-b border-white/[0.06] shrink-0">
          <div
            className="relative overflow-hidden border border-white/10 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3"
            style={{
              borderRadius: 'var(--radius-card)',
              backgroundColor: 'var(--bg-base)',
            }}
          >
            {showCustomWallpaper && (
              <div
                className="absolute inset-0 bg-cover bg-center opacity-55"
                style={{
                  backgroundImage: `url("${appearance.wallpaperUrl.trim().replace(/"/g, '%22')}")`,
                  filter: `blur(${Math.min(10, appearance.wallpaperBlur)}px)`,
                  transform: 'scale(1.1)',
                }}
              />
            )}
            {!showCustomWallpaper && activeWallpaper && activeWallpaper.css !== 'none' && (
              <div
                className="absolute inset-0 opacity-85"
                style={{ background: activeWallpaper.css }}
              />
            )}
            {appearance.auroraEnabled && (
              <div
                className="absolute -top-8 left-6 w-40 h-28 rounded-full blur-2xl pointer-events-none"
                style={{
                  background: 'var(--glow-1)',
                  opacity: appearance.auroraIntensity / 100,
                }}
              />
            )}

            <div className="relative glass-card px-3.5 py-2.5 flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg accent-bg flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">
                  {profile.siteName || 'zei'} • Canlı Önizleme
                </div>
                <div className="text-[11px] text-zinc-400 truncate">
                  {FONT_OPTIONS.find((f) => f.id === appearance.font)?.label} •{' '}
                  {CARD_STYLES.find((c) => c.id === appearance.cardStyle)?.label}
                </div>
              </div>
            </div>

            <div className="relative flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-medium accent-soft border px-2.5 py-1 rounded-full">
                Etiket
              </span>
              <span className="text-[11px] font-semibold accent-bg px-3 py-1 rounded-lg">
                Buton
              </span>
            </div>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="px-5 pt-3 pb-2 border-b border-white/[0.06] flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap border transition-all cursor-pointer ${
                  active
                    ? 'accent-soft'
                    : 'bg-white/[0.03] border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            )
          })}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* TAB 1: PRESETS */}
          {tab === 'presets' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-zinc-200 mb-1">
                  Hazır Görünüm Paketleri
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Tek tıkla renk, yüzey, yazı tipi, köşe yuvarlaklığı ve arka plan atmosferini değiştir.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {THEME_PRESETS.map((preset) => {
                  const active = appearance.presetId === preset.id
                  const presetFont = FONT_OPTIONS.find((f) => f.id === preset.values.font)
                  return (
                    <button
                      key={preset.id}
                      onClick={() => applyPreset(preset)}
                      className={`group text-left p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                        active
                          ? 'accent-soft ring-1 ring-[var(--accent-border)]'
                          : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex -space-x-1.5">
                          {preset.swatches.map((hex, idx) => (
                            <span
                              key={idx}
                              className="w-6 h-6 rounded-full border-2 border-zinc-900 shadow-sm"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                        {active && (
                          <span className="w-5 h-5 rounded-full accent-bg flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <div
                        className="text-sm font-semibold text-white"
                        style={{ fontFamily: presetFont?.stack }}
                      >
                        {preset.name}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">{preset.desc}</div>
                      <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-zinc-500">
                        <span>{presetFont?.label}</span>
                        <span>•</span>
                        <span>
                          {CARD_STYLES.find((c) => c.id === preset.values.cardStyle)?.label}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* TAB 2: COLORS & CARD */}
          {tab === 'color' && (
            <div className="space-y-6">
              {/* Accent Swatches + Custom Color */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-zinc-200">Vurgu Rengi</h3>
                  <span className="font-mono text-[11px] text-zinc-400 uppercase">
                    {activeHex}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ACCENT_OPTIONS.map((opt) => {
                    const active = appearance.accentId === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({
                            presetId: 'custom',
                            accentId: opt.id,
                            customHex: opt.hex,
                          })
                        }
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                          active
                            ? 'bg-white/12 border-white/30 text-white'
                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: opt.hex }}
                        />
                        {opt.label}
                      </button>
                    )
                  })}

                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border bg-white/[0.03] border-white/[0.08] hover:border-white/25 text-zinc-200 cursor-pointer">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(appearance.customHex) ? appearance.customHex : DEFAULT_APPEARANCE.customHex}
                      onChange={(e) =>
                        onUpdateAppearance({
                          presetId: 'custom',
                          accentId: 'custom',
                          customHex: e.target.value,
                        })
                      }
                      className="w-4 h-4 rounded border-0 bg-transparent cursor-pointer p-0"
                    />
                    <span>Özel Renk</span>
                  </label>
                </div>
              </div>

              {/* Surface Tones */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-zinc-200">Zemin Tonu</h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {SURFACE_OPTIONS.map((surf) => {
                    const active = appearance.surfaceId === surf.id
                    return (
                      <button
                        key={surf.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({ presetId: 'custom', surfaceId: surf.id })
                        }
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'accent-soft'
                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white hover:border-white/20'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-full border border-white/20 shadow-inner"
                          style={{ backgroundColor: surf.swatch }}
                        />
                        <span className="text-[11px] font-medium">{surf.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Card Styles */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 accent-text" />
                  Kart Stili
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {CARD_STYLES.map((style) => {
                    const active = appearance.cardStyle === style.id
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({ presetId: 'custom', cardStyle: style.id })
                        }
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'accent-soft'
                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white hover:border-white/20'
                        }`}
                      >
                        <div className="text-xs font-semibold text-white">
                          {style.label}
                        </div>
                        <div className="text-[10px] text-zinc-400 mt-0.5">
                          {style.desc}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Opacity & Blur Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-white/[0.07]">
                <SliderRow
                  label="Kart Saydamlığı"
                  value={appearance.cardOpacity}
                  unit="%"
                  min={35}
                  max={95}
                  onChange={(v) =>
                    onUpdateAppearance({ presetId: 'custom', cardOpacity: v })
                  }
                />
                <SliderRow
                  label="Cam Bulanıklığı"
                  value={appearance.cardBlur}
                  unit="px"
                  min={0}
                  max={28}
                  onChange={(v) =>
                    onUpdateAppearance({ presetId: 'custom', cardBlur: v })
                  }
                />
              </div>
            </div>
          )}

          {/* TAB 3: BACKDROP & WALLPAPER */}
          {tab === 'backdrop' && (
            <div className="space-y-6">
              {/* Pattern & Motion */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-zinc-200">Zemin Deseni</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {PATTERN_OPTIONS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({ presetId: 'custom', pattern: p.id })
                        }
                        className={`py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          appearance.pattern === p.id
                            ? 'accent-soft'
                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-zinc-200">Hareket / Animasyon</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateAppearance({ reducedMotion: false })}
                      className={`py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        !appearance.reducedMotion
                          ? 'accent-soft'
                          : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white'
                      }`}
                    >
                      Akıcı
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateAppearance({ reducedMotion: true })}
                      className={`py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        appearance.reducedMotion
                          ? 'accent-soft'
                          : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white'
                      }`}
                    >
                      Sade (Azaltılmış)
                    </button>
                  </div>
                </div>
              </div>

              {/* Aurora Controls */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-semibold text-zinc-200">Aurora Işıkları</h3>
                    <p className="text-[11px] text-zinc-500">
                      Arka planda yavaşça süzülen renkli ışık küreleri.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAppearance({
                        presetId: 'custom',
                        auroraEnabled: !appearance.auroraEnabled,
                      })
                    }
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                      appearance.auroraEnabled ? 'accent-bg' : 'bg-zinc-700'
                    }`}
                    aria-label="Aurora ışıklarını aç/kapat"
                  >
                    <span
                      className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                        appearance.auroraEnabled ? 'left-5.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
                {appearance.auroraEnabled && (
                  <SliderRow
                    label="Işık Yoğunluğu"
                    value={appearance.auroraIntensity}
                    unit="%"
                    min={0}
                    max={100}
                    onChange={(v) =>
                      onUpdateAppearance({ presetId: 'custom', auroraIntensity: v })
                    }
                  />
                )}
              </div>

              {/* Interactive Canvas Effects */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-3">
                <div>
                  <h3 className="text-xs font-semibold text-zinc-200">
                    İnteraktif Canvas Efektleri
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Seçili tema rengine uyumlu gerçek zamanlı arka plan animasyonu.
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {CANVAS_EFFECT_OPTIONS.map((opt) => {
                    const active = (appearance.canvasEffect || 'none') === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({ canvasEffect: opt.id })
                        }
                        className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'accent-soft'
                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white hover:border-white/20'
                        }`}
                      >
                        <div className="text-[11px] font-semibold text-white truncate">
                          {opt.label}
                        </div>
                        <div className="text-[10px] text-zinc-400 mt-0.5 line-clamp-1">
                          {opt.desc}
                        </div>
                      </button>
                    )
                  })}
                </div>
                {appearance.canvasEffect && appearance.canvasEffect !== 'none' && (
                  <div className="pt-1">
                    {appearance.reducedMotion ? (
                      <p className="text-[11px] text-amber-300/90">
                        Hareket azaltma aktif olduğu için efekt şu an durduruldu.
                      </p>
                    ) : (
                      <SliderRow
                        label="Efekt Yoğunluğu"
                        value={appearance.canvasIntensity ?? 70}
                        unit="%"
                        min={20}
                        max={100}
                        onChange={(v) => onUpdateAppearance({ canvasIntensity: v })}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Built-in Mesh Wallpapers */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-zinc-200">
                  Hazır Arka Plan Atmosferleri
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {WALLPAPER_PRESETS.map((wp) => {
                    const active = appearance.wallpaperPreset === wp.id
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({
                            presetId: 'custom',
                            wallpaperPreset: wp.id,
                          })
                        }
                        className={`relative h-16 rounded-xl border overflow-hidden transition-all cursor-pointer group ${
                          active
                            ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                            : 'border-white/10 hover:border-white/25'
                        }`}
                        style={{
                          background: wp.css === 'none' ? 'var(--bg-base)' : wp.css,
                        }}
                      >
                        <div className="absolute inset-x-0 bottom-0 px-2 py-1 bg-black/55 backdrop-blur-sm flex items-center justify-between">
                          <span className="text-[10px] font-medium text-white truncate">
                            {wp.label}
                          </span>
                          {active && <Check className="w-3 h-3 accent-text shrink-0" />}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Custom Wallpaper URL */}
              <div className="space-y-3 pt-2 border-t border-white/[0.07]">
                <h3 className="text-xs font-semibold text-zinc-200">
                  Özel Görsel Bağlantısı (URL)
                </h3>
                <form onSubmit={handleApplyWallpaperUrl} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={wallpaperInput}
                    onChange={(e) => {
                      setWallpaperInput(e.target.value)
                      if (wallpaperError) setWallpaperError('')
                    }}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl accent-bg text-xs font-semibold hover:opacity-90 cursor-pointer"
                    >
                      Uygula
                    </button>
                    {(appearance.wallpaperPreset === 'custom' || wallpaperInput) && (
                      <button
                        type="button"
                        onClick={() => {
                          setWallpaperInput('')
                          setWallpaperError('')
                          onUpdateAppearance({
                            wallpaperPreset: 'none',
                            wallpaperUrl: '',
                          })
                        }}
                        className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs text-zinc-300 cursor-pointer"
                      >
                        Temizle
                      </button>
                    )}
                  </div>
                </form>
                {wallpaperError && (
                  <p className="text-xs text-rose-400">{wallpaperError}</p>
                )}

                {(appearance.wallpaperPreset !== 'none') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                    <SliderRow
                      label="Karartma"
                      value={appearance.wallpaperDim}
                      unit="%"
                      min={25}
                      max={85}
                      onChange={(v) => onUpdateAppearance({ wallpaperDim: v })}
                    />
                    <SliderRow
                      label="Görsel Bulanıklığı"
                      value={appearance.wallpaperBlur}
                      unit="px"
                      min={0}
                      max={20}
                      onChange={(v) => onUpdateAppearance({ wallpaperBlur: v })}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: TYPOGRAPHY, LAYOUT & PROFILE */}
          {tab === 'layout' && (
            <div className="space-y-6">
              {/* Font Picker */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-zinc-200">Yazı Tipi</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {FONT_OPTIONS.map((f) => {
                    const active = appearance.font === f.id
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({ presetId: 'custom', font: f.id })
                        }
                        className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'accent-soft'
                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-300 hover:text-white hover:border-white/20'
                        }`}
                      >
                        <div
                          className="text-base font-semibold text-white"
                          style={{ fontFamily: f.stack }}
                        >
                          {f.label}
                        </div>
                        <div
                          className="text-[11px] text-zinc-400 mt-0.5"
                          style={{ fontFamily: f.stack }}
                        >
                          {f.desc}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Radius, Font Scale, Density, Sidebar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-zinc-200">Köşe Yuvarlaklığı</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {RADIUS_OPTIONS.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({ presetId: 'custom', radius: r.id })
                        }
                        className={`py-2 px-2 ${r.sample} text-xs font-medium border transition-colors cursor-pointer ${
                          appearance.radius === r.id
                            ? 'accent-soft'
                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-zinc-200">Yazı Ölçeği</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {FONT_SCALE_OPTIONS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onUpdateAppearance({ fontScale: s.id })}
                        className={`py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          appearance.fontScale === s.id
                            ? 'accent-soft'
                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-zinc-200">Yerleşim Yoğunluğu</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {DENSITY_OPTIONS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onUpdateAppearance({ density: d.id })}
                        className={`py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          appearance.density === d.id
                            ? 'accent-soft'
                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-zinc-200">
                    Kenar Çubuğu (Masaüstü)
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {SIDEBAR_OPTIONS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({ presetId: 'custom', sidebarStyle: s.id })
                        }
                        className={`py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          appearance.sidebarStyle === s.id
                            ? 'accent-soft'
                            : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Profile Fields */}
              <div className="pt-4 border-t border-white/[0.08] space-y-3">
                <h3 className="text-xs font-semibold text-zinc-200">Profil Bilgileri</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Site Adı</label>
                    <input
                      type="text"
                      value={profile.siteName}
                      onChange={(e) => onUpdateProfile({ siteName: e.target.value })}
                      className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      Karşılama Adı
                    </label>
                    <input
                      type="text"
                      value={profile.displayName}
                      onChange={(e) => onUpdateProfile({ displayName: e.target.value })}
                      placeholder="Örn. Ali veya Biz"
                      className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-zinc-400 mb-1">Alt Başlık</label>
                    <input
                      type="text"
                      value={profile.subtitle}
                      onChange={(e) => onUpdateProfile({ subtitle: e.target.value })}
                      className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      Hava Durumu Şehri
                    </label>
                    <input
                      type="text"
                      value={profile.city || 'İstanbul'}
                      onChange={(e) => onUpdateProfile({ city: e.target.value })}
                      placeholder="İstanbul"
                      className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* PIN Security */}
              <div className="pt-4 border-t border-white/[0.08] space-y-2">
                <h3 className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 accent-text" />
                  PIN Kilidi (opsiyonel, 4 haneli)
                </h3>
                {profile.pin ? (
                  <div className="flex items-center justify-between gap-2 bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2.5">
                    <span className="text-xs text-emerald-300 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" /> PIN kilidi aktif
                    </span>
                    <button
                      onClick={handleClearPin}
                      className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      Kaldır
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2 max-w-xs">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pinDraft}
                      onChange={(e) =>
                        setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      placeholder="••••"
                      className="flex-1 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white tracking-widest outline-none"
                    />
                    <button
                      onClick={handleSavePin}
                      disabled={pinDraft.length !== 4}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 text-xs font-medium text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      Etkinleştir
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-5 py-3.5 border-t border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-zinc-500">
            İpucu: <kbd className="font-mono text-zinc-300 bg-white/[0.06] px-1.5 py-0.5 rounded">ESC</kbd> ile kapatabilirsin.
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl accent-bg text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Tamam
          </button>
        </div>
      </div>
    </div>
  )
}
