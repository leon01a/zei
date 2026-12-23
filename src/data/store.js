import { useState, useEffect } from 'react'

export const ACCENT_THEMES = [
  { id: 'indigo', label: 'İndigo', swatch: '#6366f1' },
  { id: 'emerald', label: 'Zümrüt', swatch: '#10b981' },
  { id: 'rose', label: 'Gül', swatch: '#f43f5e' },
  { id: 'amber', label: 'Kehribar', swatch: '#f59e0b' },
  { id: 'mono', label: 'Monokrom', swatch: '#e4e4e7' },
]

export function getLocalDateStr(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const DEFAULT_NOTES = [
  {
    id: 'n1',
    title: 'Hoş geldin!',
    content:
      'Burası senin özel dijital alanın. Fikirlerini, yapılacakları, önemli notlarını ve hızlı linklerini burada tek yerde tutabilirsin.',
    tag: 'Genel',
    pinned: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'n2',
    title: 'Bu haftanın odakları',
    content:
      '• Yeni siteyi özelleştir ve kendi bölümlerini ekle\n• Favori kısayolları ve linkleri düzenle\n• Özel günleri geri sayıma ekle',
    tag: 'Plan',
    pinned: false,
    updatedAt: new Date(Date.now() - 3600_000 * 6).toISOString(),
  },
]

export const DEFAULT_MEMORIES = [
  {
    id: 'm1',
    title: 'İlk kurulum günü',
    date: getLocalDateStr(),
    mood: '✨',
    note: 'zei özel hub projesinin ilk adımı atıldı. Sade, hızlı ve tamamen bize ait bir alan.',
  },
]

export const DEFAULT_LINKS = [
  { id: 'l1', name: 'GitHub', url: 'https://github.com', category: 'Geliştirme', color: 'from-zinc-500/20 to-zinc-700/10' },
  { id: 'l2', name: 'YouTube', url: 'https://youtube.com', category: 'Medya', color: 'from-rose-500/20 to-red-700/10' },
  { id: 'l3', name: 'Notion', url: 'https://notion.so', category: 'Üretkenlik', color: 'from-indigo-500/20 to-violet-700/10' },
  { id: 'l4', name: 'Spotify', url: 'https://open.spotify.com', category: 'Medya', color: 'from-emerald-500/20 to-teal-700/10' },
]

export const DEFAULT_TODOS = [
  { id: 't1', text: 'Site adını ve karşılama mesajını kişiselleştir', done: false },
  { id: 't2', text: 'Kendi hızlı linklerini ekle', done: false },
  { id: 't3', text: 'İlk özel anını kaydet', done: true },
]

export const DEFAULT_COUNTDOWNS = [
  {
    id: 'c1',
    title: 'Yeni Yıl',
    date: `${new Date().getFullYear() + 1}-01-01`,
    emoji: '🎆',
  },
  {
    id: 'c2',
    title: 'Yaz Başlangıcı',
    date: `${new Date().getMonth() >= 5 ? new Date().getFullYear() + 1 : new Date().getFullYear()}-06-21`,
    emoji: '☀️',
  },
]

export const DEFAULT_MEDIA = [
  {
    id: 'md1',
    title: 'Interstellar',
    type: 'Film',
    status: 'Bitti',
    rating: 5,
    note: 'Müzikleri ve finali hâlâ çok iyi.',
  },
  {
    id: 'md2',
    title: 'Severance',
    type: 'Dizi',
    status: 'Devam',
    rating: 5,
    note: 'İkinci sezon bekleniyor.',
  },
  {
    id: 'md3',
    title: 'Atomik Alışkanlıklar',
    type: 'Kitap',
    status: 'Listede',
    rating: 0,
    note: 'Küçük alışkanlıklarla büyük değişim.',
  },
]

export const DEFAULT_SUBSCRIPTIONS = [
  { id: 's1', name: 'Spotify', price: 59.99, currency: '₺', cycle: 'monthly', billingDay: 5, category: 'Eğlence' },
  { id: 's2', name: 'iCloud+', price: 24.99, currency: '₺', cycle: 'monthly', billingDay: 15, category: 'Bulut' },
]

export const MOOD_OPTIONS = [
  {
    id: 'great',
    emoji: '🤩',
    label: 'Harika',
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.16)',
    border: 'rgba(16, 185, 129, 0.42)',
  },
  {
    id: 'good',
    emoji: '🙂',
    label: 'İyi',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(56, 189, 248, 0.42)',
  },
  {
    id: 'okay',
    emoji: '😌',
    label: 'Sakin',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(245, 158, 11, 0.42)',
  },
  {
    id: 'tired',
    emoji: '😮‍💨',
    label: 'Yorgun',
    color: '#a78bfa',
    bg: 'rgba(167, 139, 250, 0.16)',
    border: 'rgba(167, 139, 250, 0.42)',
  },
  {
    id: 'low',
    emoji: '😔',
    label: 'Zor',
    color: '#fb7185',
    bg: 'rgba(251, 113, 133, 0.16)',
    border: 'rgba(251, 113, 133, 0.42)',
  },
]

export const DEFAULT_JOURNAL = []

export const DEFAULT_VAULT = null

export const DEFAULT_BOARD = {
  strokes: [],
  stickies: [],
}

export const DEFAULT_ARCADE_SCORES = {
  g2048: 0,
  reactionBest: null,
  snake: 0,
}

export const DEFAULT_CUSTOM_PAGES = []

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // ignore storage quota errors
    }
  }, [key, value])

  return [value, setValue]
}

export function formatRelativeDate(isoString) {
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatShortDate(dateStr) {
  if (!dateStr) return ''
  const [y, m, d] = dateStr.split('-').map(Number)
  if (!y || !m || !d) return dateStr
  return new Date(y, m - 1, d).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function getCountdownDiff(dateStr) {
  if (!dateStr) return { days: 0, hours: 0, minutes: 0, isPast: false, isToday: false }
  const [y, m, d] = dateStr.split('-').map(Number)
  const target = new Date(y, m - 1, d, 0, 0, 0)
  const now = new Date()

  if (target.toDateString() === now.toDateString()) {
    return { days: 0, hours: 0, minutes: 0, isPast: false, isToday: true }
  }

  const diffMs = target.getTime() - now.getTime()
  const isPast = diffMs < 0
  const abs = Math.abs(diffMs)
  const days = Math.floor(abs / 86_400_000)
  const hours = Math.floor((abs % 86_400_000) / 3_600_000)
  const minutes = Math.floor((abs % 3_600_000) / 60_000)
  return { days, hours, minutes, isPast, isToday: false }
}
