import { useState, useEffect, useRef, useMemo } from 'react'
import {
  ArrowRight,
  BookHeart,
  Clapperboard,
  CreditCard,
  FilePlus2,
  Gamepad2,
  Heart,
  Hourglass,
  LayoutDashboard,
  Link2,
  Lock,
  Palette,
  PenTool,
  Search,
  ShieldCheck,
  StickyNote,
  TrendingUp,
  Wrench,
} from 'lucide-react'

export default function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenSettings,
  onOpenNewPage,
  onLock,
  hasPin,
  notes = [],
  links = [],
  media = [],
  subscriptions = [],
  customPages = [],
}) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  const filtered = useMemo(() => {
    const baseActions = [
      { id: 'nav-overview', label: 'Genel Bakış', group: 'Sayfalar', icon: LayoutDashboard, run: () => onNavigate('overview') },
      { id: 'nav-notes', label: 'Notlar', group: 'Sayfalar', icon: StickyNote, run: () => onNavigate('notes') },
      { id: 'nav-journal', label: 'Günlük & Ruh Hâli', group: 'Sayfalar', icon: BookHeart, run: () => onNavigate('journal') },
      { id: 'nav-memories', label: 'Anılar', group: 'Sayfalar', icon: Heart, run: () => onNavigate('memories') },
      { id: 'nav-countdowns', label: 'Geri Sayım', group: 'Sayfalar', icon: Hourglass, run: () => onNavigate('countdowns') },
      { id: 'nav-media', label: 'İzleme & Okuma Listesi', group: 'Sayfalar', icon: Clapperboard, run: () => onNavigate('media') },
      { id: 'nav-subscriptions', label: 'Abonelikler', group: 'Sayfalar', icon: CreditCard, run: () => onNavigate('subscriptions') },
      { id: 'nav-markets', label: 'Piyasalar & Çevirici', group: 'Sayfalar', icon: TrendingUp, run: () => onNavigate('markets') },
      { id: 'nav-links', label: 'Linkler', group: 'Sayfalar', icon: Link2, run: () => onNavigate('links') },
      { id: 'nav-board', label: 'Fikir Panosu', group: 'Sayfalar', icon: PenTool, run: () => onNavigate('board') },
      { id: 'nav-vault', label: 'Şifreli Kasa', group: 'Sayfalar', icon: ShieldCheck, run: () => onNavigate('vault') },
      { id: 'nav-arcade', label: 'Oyun Köşesi', group: 'Sayfalar', icon: Gamepad2, run: () => onNavigate('arcade') },
      { id: 'nav-tools', label: 'Araçlar', group: 'Sayfalar', icon: Wrench, run: () => onNavigate('tools') },
      ...customPages.map((p) => ({
        id: `custom-${p.id}`,
        label: `${p.emoji || '📌'} ${p.title}`,
        group: 'Özel Sayfalar',
        icon: LayoutDashboard,
        run: () => onNavigate(`custom:${p.id}`),
      })),
      ...(onOpenNewPage
        ? [{ id: 'act-new-page', label: 'Yeni Özel Sayfa Oluştur', group: 'Hızlı İşlemler', icon: FilePlus2, run: onOpenNewPage }]
        : []),
      { id: 'act-settings', label: 'Görünüm & Özelleştirme Stüdyosu', group: 'Hızlı İşlemler', icon: Palette, run: onOpenSettings },
      ...(hasPin
        ? [{ id: 'act-lock', label: 'Ekranı Kilitle', group: 'Hızlı İşlemler', icon: Lock, run: onLock }]
        : []),
    ]

    const dataItems = [
      ...notes.map((n) => ({
        id: `note-${n.id}`,
        label: n.title,
        searchText: `${n.title || ''} ${n.content || ''} ${n.tag || ''}`,
        group: 'Notlar',
        icon: StickyNote,
        run: () => onNavigate('notes'),
      })),
      ...links.map((l) => ({
        id: `link-${l.id}`,
        label: `${l.name} — bağlantıyı aç`,
        searchText: `${l.name || ''} ${l.url || ''} ${l.category || ''}`,
        group: 'Linkler',
        icon: Link2,
        run: () => window.open(l.url, '_blank', 'noreferrer'),
      })),
      ...media.map((m) => ({
        id: `media-${m.id}`,
        label: `${m.title} (${m.type})`,
        searchText: `${m.title || ''} ${m.type || ''} ${m.note || ''}`,
        group: 'Liste',
        icon: Clapperboard,
        run: () => onNavigate('media'),
      })),
      ...subscriptions.map((s) => ({
        id: `sub-${s.id}`,
        label: `${s.name} — ${s.price} ${s.currency || '₺'}`,
        searchText: `${s.name || ''} ${s.category || ''}`,
        group: 'Abonelikler',
        icon: CreditCard,
        run: () => onNavigate('subscriptions'),
      })),
    ]

    const q = query.trim().toLowerCase()
    if (!q) return baseActions.slice(0, 14)

    const matchedActions = baseActions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    )
    const matchedData = dataItems.filter(
      (d) =>
        d.searchText.toLowerCase().includes(q) || d.group.toLowerCase().includes(q)
    )
    return [...matchedActions, ...matchedData].slice(0, 18)
  }, [
    query,
    hasPin,
    notes,
    links,
    media,
    subscriptions,
    customPages,
    onNavigate,
    onOpenSettings,
    onOpenNewPage,
    onLock,
  ])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  if (!open) return null

  function handleSelect(action) {
    if (!action) return
    action.run()
    onClose()
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
      )
    } else if (e.key === 'Enter') {
      e.preventDefault()
      handleSelect(filtered[activeIndex])
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="glass-card rounded-2xl w-full max-w-lg overflow-hidden border border-white/12 shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.07]">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Sayfa, not, film, abonelik veya link ara..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none"
          />
          <kbd className="text-[10px] font-mono text-zinc-400 bg-white/[0.06] border border-white/[0.08] px-1.5 py-0.5 rounded">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.map((action, idx) => {
            const Icon = action.icon
            const isActive = idx === activeIndex
            return (
              <button
                key={action.id}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => handleSelect(action)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-colors text-left cursor-pointer group ${
                  isActive
                    ? 'accent-soft border'
                    : 'hover:bg-white/[0.07] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'accent-text' : 'text-zinc-400 group-hover:text-white'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-sm text-zinc-100 truncate">{action.label}</div>
                    <div className="text-[10px] text-zinc-500">{action.group}</div>
                  </div>
                </div>
                <ArrowRight
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'accent-text' : 'text-zinc-600 group-hover:text-zinc-300'
                  }`}
                />
              </button>
            )
          })}
          {filtered.length === 0 && (
            <div className="py-8 text-center text-xs text-zinc-500">
              Sonuç bulunamadı.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
