import { useState, useEffect } from 'react'

export const ACCENT_THEMES = [
  { id: 'indigo', label: 'İndigo', swatch: '#6366f1' },
  { id: 'emerald', label: 'Zümrüt', swatch: '#10b981' },
  { id: 'rose', label: 'Gül', swatch: '#f43f5e' },
  { id: 'amber', label: 'Kehribar', swatch: '#f59e0b' },
  { id: 'mono', label: 'Monokrom', swatch: '#e4e4e7' },
]

export const DEFAULT_NOTES = [
  {
    id: 'n1',
    title: 'Hoş geldin!',
    content:
      'Burası senin özel dijital alanın. Fikirlerini, yapılacakları, önemli notlarını ve hızlı linklerini burada tek yerde tutabilirsin. Tüm veriler tarayıcında otomatik olarak saklanır.',
    tag: 'Genel',
    pinned: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'n2',
    title: 'Bu haftanın odakları',
    content:
      '• Yeni siteyi özelleştir ve kendi bölümlerini ekle\n• Favori kısayolları ve linkleri düzenle\n• GitHub reposunu oluşturup yayına al',
    tag: 'Plan',
    pinned: false,
    updatedAt: new Date(Date.now() - 3600_000 * 6).toISOString(),
  },
]

export const DEFAULT_MEMORIES = [
  {
    id: 'm1',
    title: 'İlk kurulum günü',
    date: new Date().toISOString().slice(0, 10),
    mood: '✨',
    note: 'zei özel hub projesinin ilk adımı atıldı. Sade, hızlı ve tamamen bize ait bir alan.',
  },
  {
    id: 'm2',
    title: 'Gelecek anılar buraya gelecek',
    date: new Date().toISOString().slice(0, 10),
    mood: '🌙',
    note: 'Unutmak istemediğin günleri, küçük notları veya özel tarihleri buraya ekleyebilirsin.',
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

export const DEFAULT_HABITS = [
  {
    id: 'h1',
    name: 'Su iç (2L)',
    emoji: '💧',
    history: [new Date().toISOString().slice(0, 10)],
  },
  {
    id: 'h2',
    name: '20 dk okuma',
    emoji: '📚',
    history: [],
  },
  {
    id: 'h3',
    name: 'Hareket / yürüyüş',
    emoji: '🏃',
    history: [],
  },
]

export function getLastNDays(n = 7) {
  const days = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    const label = d.toLocaleDateString('tr-TR', { weekday: 'short' }).slice(0, 2)
    days.push({ iso, label, isToday: i === 0 })
  }
  return days
}

export function getHabitStreak(history = []) {
  const set = new Set(history)
  let streak = 0
  const d = new Date()
  // Allow streak to continue if today isn't checked yet but yesterday is
  if (!set.has(d.toISOString().slice(0, 10))) {
    d.setDate(d.getDate() - 1)
  }
  while (set.has(d.toISOString().slice(0, 10))) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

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
  return new Date(y, m - 1, d).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function getCountdownDiff(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const target = new Date(y, m - 1, d, 0, 0, 0)
  const now = new Date()
  const diffMs = target.getTime() - now.getTime()
  const isPast = diffMs < 0
  const abs = Math.abs(diffMs)
  const days = Math.floor(abs / 86_400_000)
  const hours = Math.floor((abs % 86_400_000) / 3_600_000)
  const minutes = Math.floor((abs % 3_600_000) / 60_000)
  return { days, hours, minutes, isPast, isToday: days === 0 && !isPast && target.toDateString() === now.toDateString() }
}
