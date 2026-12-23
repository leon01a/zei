export const ZONE_LABELS = {
  top: 'Tam Genişlik',
  main: 'Sol (Geniş)',
  side: 'Sağ (Dar)',
}

export const WIDGET_CATALOG = [
  {
    id: 'hero',
    label: 'Karşılama & Saat',
    defaultZone: 'top',
    defaultVisible: true,
    allowedZones: ['top'],
  },
  {
    id: 'stats',
    label: 'Hızlı İstatistikler',
    defaultZone: 'top',
    defaultVisible: true,
    allowedZones: ['top', 'main'],
  },
  {
    id: 'notes',
    label: 'Öne Çıkan Notlar',
    defaultZone: 'main',
    defaultVisible: true,
    allowedZones: ['main', 'side', 'top'],
  },
  {
    id: 'memory',
    label: 'Son Anı',
    defaultZone: 'main',
    defaultVisible: true,
    allowedZones: ['main', 'side', 'top'],
  },
  {
    id: 'media',
    label: 'İzleme & Okuma',
    defaultZone: 'main',
    defaultVisible: false,
    allowedZones: ['main', 'side', 'top'],
  },
  {
    id: 'weather',
    label: 'Hava Durumu',
    defaultZone: 'side',
    defaultVisible: true,
    allowedZones: ['side', 'main'],
  },
  {
    id: 'mood',
    label: 'Bugünün Modu',
    defaultZone: 'side',
    defaultVisible: true,
    allowedZones: ['side', 'main'],
  },
  {
    id: 'countdown',
    label: 'Yaklaşan Gün',
    defaultZone: 'side',
    defaultVisible: true,
    allowedZones: ['side', 'main'],
  },
  {
    id: 'subscriptions',
    label: 'Abonelik Özeti',
    defaultZone: 'side',
    defaultVisible: false,
    allowedZones: ['side', 'main', 'top'],
  },
  {
    id: 'markets',
    label: 'Canlı Kurlar',
    defaultZone: 'side',
    defaultVisible: false,
    allowedZones: ['side', 'main', 'top'],
  },
  {
    id: 'todos',
    label: 'Hızlı Yapılacaklar',
    defaultZone: 'side',
    defaultVisible: true,
    allowedZones: ['side', 'main'],
  },
  {
    id: 'links',
    label: 'Hızlı Linkler',
    defaultZone: 'side',
    defaultVisible: true,
    allowedZones: ['side', 'main'],
  },
]

export const WIDGET_MAP = Object.fromEntries(WIDGET_CATALOG.map((w) => [w.id, w]))

export const DEFAULT_HOME_LAYOUT = WIDGET_CATALOG.map((w) => ({
  id: w.id,
  zone: w.defaultZone,
  visible: w.defaultVisible,
}))

export const HOME_LAYOUT_PRESETS = [
  {
    id: 'classic',
    label: 'Klasik',
    layout: DEFAULT_HOME_LAYOUT,
  },
  {
    id: 'minimal',
    label: 'Odak & Minimal',
    layout: [
      { id: 'hero', zone: 'top', visible: true },
      { id: 'notes', zone: 'main', visible: true },
      { id: 'mood', zone: 'side', visible: true },
      { id: 'todos', zone: 'side', visible: true },
      { id: 'stats', zone: 'top', visible: false },
      { id: 'memory', zone: 'main', visible: false },
      { id: 'media', zone: 'main', visible: false },
      { id: 'weather', zone: 'side', visible: false },
      { id: 'countdown', zone: 'side', visible: false },
      { id: 'subscriptions', zone: 'side', visible: false },
      { id: 'markets', zone: 'side', visible: false },
      { id: 'links', zone: 'side', visible: false },
    ],
  },
  {
    id: 'full',
    label: 'Tam Kontrol',
    layout: [
      { id: 'hero', zone: 'top', visible: true },
      { id: 'stats', zone: 'top', visible: true },
      { id: 'notes', zone: 'main', visible: true },
      { id: 'media', zone: 'main', visible: true },
      { id: 'memory', zone: 'main', visible: true },
      { id: 'weather', zone: 'side', visible: true },
      { id: 'mood', zone: 'side', visible: true },
      { id: 'countdown', zone: 'side', visible: true },
      { id: 'subscriptions', zone: 'side', visible: true },
      { id: 'markets', zone: 'side', visible: true },
      { id: 'todos', zone: 'side', visible: true },
      { id: 'links', zone: 'side', visible: true },
    ],
  },
]

export function normalizeHomeLayout(raw) {
  const seen = new Set()
  const result = []

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue
      const meta = WIDGET_MAP[item.id]
      if (!meta || seen.has(item.id)) continue
      seen.add(item.id)
      result.push({
        id: meta.id,
        zone: meta.allowedZones.includes(item.zone) ? item.zone : meta.defaultZone,
        visible: typeof item.visible === 'boolean' ? item.visible : meta.defaultVisible,
      })
    }
  }

  for (const meta of WIDGET_CATALOG) {
    if (!seen.has(meta.id)) {
      result.push({
        id: meta.id,
        zone: meta.defaultZone,
        visible: meta.defaultVisible,
      })
    }
  }

  return result
}
