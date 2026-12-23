export const DEFAULT_APPEARANCE = {
  presetId: 'midnight',
  accentId: 'indigo',
  customHex: '#6366f1',
  surfaceId: 'obsidian',
  cardStyle: 'glass', // 'glass' | 'solid' | 'bordered' | 'elevated'
  cardOpacity: 72, // 35..95
  cardBlur: 20, // 0..28
  radius: 'rounded', // 'sharp' | 'rounded' | 'soft'
  font: 'inter', // 'inter' | 'jakarta' | 'space' | 'lora' | 'mono'
  fontScale: 'normal', // 'sm' | 'normal' | 'lg'
  density: 'comfortable', // 'compact' | 'comfortable' | 'spacious'
  sidebarStyle: 'docked', // 'docked' | 'floating'
  pattern: 'dots', // 'dots' | 'lines' | 'none'
  auroraEnabled: true,
  auroraIntensity: 85, // 0..100
  wallpaperPreset: 'none', // 'none' | 'nebula' | 'aurora-mesh' | 'sunset-dusk' | 'deep-sea' | 'emerald-mist' | 'carbon-wave' | 'custom'
  wallpaperUrl: '',
  wallpaperDim: 62, // 25..85
  wallpaperBlur: 4, // 0..20
  canvasEffect: 'none', // 'none' | 'constellation' | 'stars' | 'matrix' | 'waves'
  canvasIntensity: 70, // 20..100
  reducedMotion: false,
}

export const CANVAS_EFFECT_OPTIONS = [
  { id: 'none', label: 'Kapalı', desc: 'Sade arka plan' },
  { id: 'constellation', label: 'Yıldız Ağı', desc: 'Fareye bağlanan noktalar' },
  { id: 'stars', label: 'Kayan Yıldızlar', desc: 'Parlayan gökyüzü' },
  { id: 'matrix', label: 'Dijital Yağmur', desc: 'Temalı veri akışı' },
  { id: 'waves', label: 'Dalga Akışı', desc: 'Yumuşak parçacık dalgaları' },
]

export const ACCENT_OPTIONS = [
  { id: 'indigo', label: 'İndigo', hex: '#6366f1' },
  { id: 'emerald', label: 'Zümrüt', hex: '#10b981' },
  { id: 'rose', label: 'Gül', hex: '#f43f5e' },
  { id: 'amber', label: 'Kehribar', hex: '#f59e0b' },
  { id: 'sky', label: 'Gökyüzü', hex: '#0ea5e9' },
  { id: 'violet', label: 'Mor', hex: '#8b5cf6' },
  { id: 'coral', label: 'Mercan', hex: '#f97316' },
  { id: 'mono', label: 'Monokrom', hex: '#f4f4f5' },
]

export const SURFACE_OPTIONS = [
  { id: 'obsidian', label: 'Obsidyen', bg: '#07070a', cardRgb: '24 24 30', swatch: '#0e0e14' },
  { id: 'oled', label: 'OLED Siyah', bg: '#000000', cardRgb: '18 18 20', swatch: '#09090b' },
  { id: 'navy', label: 'Gece Mavisi', bg: '#060913', cardRgb: '15 23 42', swatch: '#0f172a' },
  { id: 'espresso', label: 'Espresso', bg: '#0c0908', cardRgb: '28 22 19', swatch: '#1c1613' },
  { id: 'forest', label: 'Orman', bg: '#060b09', cardRgb: '16 28 23', swatch: '#101c17' },
]

export const CARD_STYLES = [
  { id: 'glass', label: 'Buzlu Cam', desc: 'Saydam & bulanık' },
  { id: 'solid', label: 'Mat Katı', desc: 'Tok & net yüzey' },
  { id: 'bordered', label: 'Çerçeveli', desc: 'Minimal ince çizgi' },
  { id: 'elevated', label: 'Derinlikli', desc: 'Güçlü gölge & ışık' },
]

export const RADIUS_OPTIONS = [
  { id: 'sharp', label: 'Keskin', px: '10px', sample: 'rounded-[8px]' },
  { id: 'rounded', label: 'Dengeli', px: '16px', sample: 'rounded-[14px]' },
  { id: 'soft', label: 'Yumuşak', px: '24px', sample: 'rounded-[22px]' },
]

export const FONT_OPTIONS = [
  {
    id: 'inter',
    label: 'Inter',
    desc: 'Temiz & modern',
    stack: '"Inter", ui-sans-serif, system-ui, -apple-system, sans-serif',
  },
  {
    id: 'jakarta',
    label: 'Plus Jakarta',
    desc: 'Sıcak & yuvarlak',
    stack: '"Plus Jakarta Sans", "Inter", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'space',
    label: 'Space Grotesk',
    desc: 'Karakterli & geometrik',
    stack: '"Space Grotesk", "Inter", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'lora',
    label: 'Lora',
    desc: 'Zarif & edebi (serif)',
    stack: '"Lora", Georgia, ui-serif, serif',
  },
  {
    id: 'mono',
    label: 'JetBrains Mono',
    desc: 'Teknik & terminal',
    stack: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  },
]

export const FONT_SCALE_OPTIONS = [
  { id: 'sm', label: 'Küçük', size: '15px' },
  { id: 'normal', label: 'Normal', size: '16px' },
  { id: 'lg', label: 'Büyük', size: '17px' },
]

export const DENSITY_OPTIONS = [
  { id: 'compact', label: 'Kompakt', desc: 'Daha fazla içerik' },
  { id: 'comfortable', label: 'Dengeli', desc: 'İdeal aralıklar' },
  { id: 'spacious', label: 'Ferah', desc: 'Geniş nefes alanı' },
]

export const PATTERN_OPTIONS = [
  { id: 'dots', label: 'Nokta' },
  { id: 'lines', label: 'Çizgi' },
  { id: 'none', label: 'Yok' },
]

export const SIDEBAR_OPTIONS = [
  { id: 'docked', label: 'Sabit', desc: 'Kenara yapışık' },
  { id: 'floating', label: 'Yüzen Ada', desc: 'Modern çerçeveli' },
]

export const WALLPAPER_PRESETS = [
  {
    id: 'none',
    label: 'Sade',
    css: 'none',
  },
  {
    id: 'nebula',
    label: 'Nebula',
    css: 'radial-gradient(at 15% 20%, rgba(99, 102, 241, 0.45) 0px, transparent 50%), radial-gradient(at 85% 15%, rgba(236, 72, 153, 0.32) 0px, transparent 52%), radial-gradient(at 55% 85%, rgba(56, 189, 248, 0.25) 0px, transparent 55%), linear-gradient(135deg, #09071a 0%, #0b0a14 100%)',
  },
  {
    id: 'aurora-mesh',
    label: 'Kuzey Işığı',
    css: 'radial-gradient(at 20% 10%, rgba(16, 185, 129, 0.42) 0px, transparent 50%), radial-gradient(at 80% 30%, rgba(56, 189, 248, 0.3) 0px, transparent 55%), radial-gradient(at 45% 90%, rgba(139, 92, 246, 0.3) 0px, transparent 55%), linear-gradient(160deg, #030b0a 0%, #060913 100%)',
  },
  {
    id: 'sunset-dusk',
    label: 'Gün Batımı',
    css: 'radial-gradient(at 25% 15%, rgba(249, 115, 22, 0.38) 0px, transparent 50%), radial-gradient(at 78% 28%, rgba(244, 63, 94, 0.35) 0px, transparent 50%), radial-gradient(at 50% 95%, rgba(124, 58, 237, 0.32) 0px, transparent 55%), linear-gradient(155deg, #16090b 0%, #0d0714 100%)',
  },
  {
    id: 'deep-sea',
    label: 'Derin Deniz',
    css: 'radial-gradient(at 10% 30%, rgba(14, 165, 233, 0.36) 0px, transparent 50%), radial-gradient(at 90% 70%, rgba(37, 99, 235, 0.34) 0px, transparent 52%), radial-gradient(at 50% 5%, rgba(20, 184, 166, 0.24) 0px, transparent 48%), linear-gradient(180deg, #030a14 0%, #04070e 100%)',
  },
  {
    id: 'emerald-mist',
    label: 'Zümrüt Sis',
    css: 'radial-gradient(at 30% 20%, rgba(16, 185, 129, 0.32) 0px, transparent 52%), radial-gradient(at 75% 80%, rgba(5, 150, 105, 0.28) 0px, transparent 55%), linear-gradient(135deg, #040d09 0%, #08120e 100%)',
  },
  {
    id: 'carbon-wave',
    label: 'Karbon',
    css: 'radial-gradient(at 50% 0%, rgba(255, 255, 255, 0.14) 0px, transparent 52%), radial-gradient(at 15% 90%, rgba(161, 161, 170, 0.12) 0px, transparent 50%), linear-gradient(145deg, #0c0c0e 0%, #020203 100%)',
  },
]

export const THEME_PRESETS = [
  {
    id: 'midnight',
    name: 'Gece Yarısı',
    desc: 'İndigo aurora, dengeli cam',
    swatches: ['#07070a', '#6366f1', '#a855f7'],
    values: {
      presetId: 'midnight',
      accentId: 'indigo',
      customHex: '#6366f1',
      surfaceId: 'obsidian',
      cardStyle: 'glass',
      cardOpacity: 72,
      cardBlur: 20,
      radius: 'rounded',
      font: 'inter',
      pattern: 'dots',
      auroraEnabled: true,
      auroraIntensity: 85,
      wallpaperPreset: 'none',
      sidebarStyle: 'docked',
    },
  },
  {
    id: 'forest',
    name: 'Orman Sisi',
    desc: 'Zümrüt tonlar, huzurlu yüzey',
    swatches: ['#060b09', '#10b981', '#14b8a6'],
    values: {
      presetId: 'forest',
      accentId: 'emerald',
      customHex: '#10b981',
      surfaceId: 'forest',
      cardStyle: 'glass',
      cardOpacity: 68,
      cardBlur: 22,
      radius: 'soft',
      font: 'jakarta',
      pattern: 'dots',
      auroraEnabled: true,
      auroraIntensity: 80,
      wallpaperPreset: 'emerald-mist',
      sidebarStyle: 'floating',
    },
  },
  {
    id: 'velvet',
    name: 'Kadife Gül',
    desc: 'Gül & gün batımı atmosferi',
    swatches: ['#07070a', '#f43f5e', '#ec4899'],
    values: {
      presetId: 'velvet',
      accentId: 'rose',
      customHex: '#f43f5e',
      surfaceId: 'obsidian',
      cardStyle: 'elevated',
      cardOpacity: 70,
      cardBlur: 22,
      radius: 'soft',
      font: 'lora',
      pattern: 'none',
      auroraEnabled: true,
      auroraIntensity: 75,
      wallpaperPreset: 'sunset-dusk',
      sidebarStyle: 'floating',
    },
  },
  {
    id: 'espresso',
    name: 'Sıcak Kehribar',
    desc: 'Espresso kahve & altın vurgu',
    swatches: ['#0c0908', '#f59e0b', '#f97316'],
    values: {
      presetId: 'espresso',
      accentId: 'amber',
      customHex: '#f59e0b',
      surfaceId: 'espresso',
      cardStyle: 'solid',
      cardOpacity: 92,
      cardBlur: 8,
      radius: 'rounded',
      font: 'jakarta',
      pattern: 'dots',
      auroraEnabled: true,
      auroraIntensity: 60,
      wallpaperPreset: 'none',
      sidebarStyle: 'docked',
    },
  },
  {
    id: 'cyber',
    name: 'Siber Terminal',
    desc: 'OLED siyah, keskin monospaced',
    swatches: ['#000000', '#f4f4f5', '#71717a'],
    values: {
      presetId: 'cyber',
      accentId: 'mono',
      customHex: '#f4f4f5',
      surfaceId: 'oled',
      cardStyle: 'bordered',
      cardOpacity: 38,
      cardBlur: 12,
      radius: 'sharp',
      font: 'mono',
      pattern: 'lines',
      auroraEnabled: false,
      auroraIntensity: 30,
      wallpaperPreset: 'carbon-wave',
      sidebarStyle: 'docked',
    },
  },
  {
    id: 'ocean',
    name: 'Okyanus Derinliği',
    desc: 'Derin mavi & Space Grotesk',
    swatches: ['#060913', '#0ea5e9', '#38bdf8'],
    values: {
      presetId: 'ocean',
      accentId: 'sky',
      customHex: '#0ea5e9',
      surfaceId: 'navy',
      cardStyle: 'glass',
      cardOpacity: 66,
      cardBlur: 24,
      radius: 'rounded',
      font: 'space',
      pattern: 'dots',
      auroraEnabled: true,
      auroraIntensity: 90,
      wallpaperPreset: 'deep-sea',
      sidebarStyle: 'floating',
    },
  },
]

function clamp(num, min, max, fallback) {
  const n = Number(num)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

export function hexToRgb(hex) {
  if (typeof hex !== 'string') return { r: 99, g: 102, b: 241 }
  const cleaned = hex.trim().replace(/^#/, '')
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return { r: 99, g: 102, b: 241 }
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  }
}

export function computeAccentPalette(hex) {
  const { r, g, b } = hexToRgb(hex)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  const isGrayscale = Math.max(r, g, b) - Math.min(r, g, b) < 12

  const accent = `rgb(${r}, ${g}, ${b})`
  const accent2 = isGrayscale
    ? luminance > 0.5
      ? '#d4d4d8'
      : '#52525b'
    : `rgb(${Math.min(255, r + 24)}, ${Math.max(0, g - 12)}, ${Math.min(255, b + 28)})`

  const accentFg = luminance > 0.62 ? '#09090b' : '#ffffff'

  const tr = Math.round(r + (255 - r) * 0.48)
  const tg = Math.round(g + (255 - g) * 0.48)
  const tb = Math.round(b + (255 - b) * 0.48)
  const accentText = `rgb(${tr}, ${tg}, ${tb})`

  return {
    accent,
    accent2,
    accentFg,
    accentSoft: `rgba(${r}, ${g}, ${b}, 0.15)`,
    accentBorder: `rgba(${r}, ${g}, ${b}, 0.36)`,
    accentText,
    glow1: `rgba(${r}, ${g}, ${b}, ${isGrayscale ? 0.08 : 0.2})`,
    glow2: isGrayscale
      ? 'rgba(161, 161, 170, 0.06)'
      : `rgba(${Math.min(255, r + 24)}, ${Math.max(0, g - 12)}, ${Math.min(255, b + 28)}, 0.13)`,
  }
}

export function isValidImageUrl(raw) {
  if (typeof raw !== 'string') return false
  const trimmed = raw.trim()
  if (!trimmed) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function getActiveAccentHex(appearance) {
  if (appearance.accentId === 'custom') {
    return /^#[0-9a-fA-F]{6}$/.test(appearance.customHex || '')
      ? appearance.customHex
      : DEFAULT_APPEARANCE.customHex
  }
  const found = ACCENT_OPTIONS.find((a) => a.id === appearance.accentId)
  return found ? found.hex : DEFAULT_APPEARANCE.customHex
}

export function normalizeAppearance(raw, legacyAccent) {
  const merged = {
    ...DEFAULT_APPEARANCE,
    ...(raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}),
  }

  // Respect legacy profile.accent when no appearance object existed yet
  if (!raw && legacyAccent) {
    const found = ACCENT_OPTIONS.find((a) => a.id === legacyAccent)
    if (found) {
      merged.accentId = found.id
      merged.customHex = found.hex
    }
  }

  merged.cardOpacity = clamp(merged.cardOpacity, 35, 95, DEFAULT_APPEARANCE.cardOpacity)
  merged.cardBlur = clamp(merged.cardBlur, 0, 28, DEFAULT_APPEARANCE.cardBlur)
  merged.auroraIntensity = clamp(
    merged.auroraIntensity,
    0,
    100,
    DEFAULT_APPEARANCE.auroraIntensity
  )
  merged.wallpaperDim = clamp(merged.wallpaperDim, 25, 85, DEFAULT_APPEARANCE.wallpaperDim)
  merged.wallpaperBlur = clamp(merged.wallpaperBlur, 0, 20, DEFAULT_APPEARANCE.wallpaperBlur)
  merged.canvasIntensity = clamp(
    merged.canvasIntensity,
    20,
    100,
    DEFAULT_APPEARANCE.canvasIntensity
  )
  if (!CANVAS_EFFECT_OPTIONS.some((c) => c.id === merged.canvasEffect)) {
    merged.canvasEffect = DEFAULT_APPEARANCE.canvasEffect
  }
  merged.auroraEnabled = Boolean(merged.auroraEnabled)
  merged.reducedMotion = Boolean(merged.reducedMotion)

  if (!SURFACE_OPTIONS.some((s) => s.id === merged.surfaceId)) {
    merged.surfaceId = DEFAULT_APPEARANCE.surfaceId
  }
  if (!CARD_STYLES.some((s) => s.id === merged.cardStyle)) {
    merged.cardStyle = DEFAULT_APPEARANCE.cardStyle
  }
  if (!RADIUS_OPTIONS.some((r) => r.id === merged.radius)) {
    merged.radius = DEFAULT_APPEARANCE.radius
  }
  if (!FONT_OPTIONS.some((f) => f.id === merged.font)) {
    merged.font = DEFAULT_APPEARANCE.font
  }
  if (!FONT_SCALE_OPTIONS.some((f) => f.id === merged.fontScale)) {
    merged.fontScale = DEFAULT_APPEARANCE.fontScale
  }
  if (!DENSITY_OPTIONS.some((d) => d.id === merged.density)) {
    merged.density = DEFAULT_APPEARANCE.density
  }
  if (!SIDEBAR_OPTIONS.some((s) => s.id === merged.sidebarStyle)) {
    merged.sidebarStyle = DEFAULT_APPEARANCE.sidebarStyle
  }
  if (!PATTERN_OPTIONS.some((p) => p.id === merged.pattern)) {
    merged.pattern = DEFAULT_APPEARANCE.pattern
  }

  return merged
}

export function applyAppearanceToDOM(appearance) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const palette = computeAccentPalette(getActiveAccentHex(appearance))
  const surface =
    SURFACE_OPTIONS.find((s) => s.id === appearance.surfaceId) || SURFACE_OPTIONS[0]
  const radius =
    RADIUS_OPTIONS.find((r) => r.id === appearance.radius) || RADIUS_OPTIONS[1]
  const font = FONT_OPTIONS.find((f) => f.id === appearance.font) || FONT_OPTIONS[0]
  const fontScale =
    FONT_SCALE_OPTIONS.find((f) => f.id === appearance.fontScale) || FONT_SCALE_OPTIONS[1]

  root.style.setProperty('--accent', palette.accent)
  root.style.setProperty('--accent-2', palette.accent2)
  root.style.setProperty('--accent-fg', palette.accentFg)
  root.style.setProperty('--accent-soft', palette.accentSoft)
  root.style.setProperty('--accent-border', palette.accentBorder)
  root.style.setProperty('--accent-text', palette.accentText)
  root.style.setProperty('--glow-1', palette.glow1)
  root.style.setProperty('--glow-2', palette.glow2)

  root.style.setProperty('--bg-base', surface.bg)
  root.style.setProperty('--card-rgb', surface.cardRgb)
  root.style.setProperty('--card-alpha', (appearance.cardOpacity / 100).toFixed(2))
  root.style.setProperty('--card-blur', `${appearance.cardBlur}px`)
  root.style.setProperty('--radius-card', radius.px)
  root.style.setProperty(
    '--aurora-opacity',
    appearance.auroraEnabled ? (appearance.auroraIntensity / 100).toFixed(2) : '0'
  )
  root.style.setProperty('--font-body', font.stack)

  root.style.fontSize = fontScale.size
  root.setAttribute('data-card-style', appearance.cardStyle)
  root.setAttribute('data-density', appearance.density)
  root.setAttribute('data-motion', appearance.reducedMotion ? 'reduced' : 'full')
  root.setAttribute('data-pattern', appearance.pattern)

  const themeMeta = document.querySelector('meta[name="theme-color"]')
  if (themeMeta) {
    themeMeta.setAttribute('content', surface.bg)
  }
}
