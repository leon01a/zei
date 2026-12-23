import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import {
  BookHeart,
  Clapperboard,
  Cloud,
  CloudOff,
  CreditCard,
  Gamepad2,
  Heart,
  Hourglass,
  LayoutDashboard,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Palette,
  PenTool,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  StickyNote,
  TrendingUp,
  Wrench,
  X,
} from 'lucide-react'
import {
  DEFAULT_ARCADE_SCORES,
  DEFAULT_BOARD,
  DEFAULT_COUNTDOWNS,
  DEFAULT_CUSTOM_PAGES,
  DEFAULT_JOURNAL,
  DEFAULT_LINKS,
  DEFAULT_MEDIA,
  DEFAULT_MEMORIES,
  DEFAULT_NOTES,
  DEFAULT_SUBSCRIPTIONS,
  DEFAULT_TODOS,
  DEFAULT_VAULT,
  useLocalStorage,
} from './data/store'
import {
  DEFAULT_APPEARANCE,
  applyAppearanceToDOM,
  normalizeAppearance,
} from './data/appearance'
import {
  DEFAULT_HOME_LAYOUT,
  normalizeHomeLayout,
} from './data/homeLayout'
import {
  isSupabaseConfigured,
  loadRemoteData,
  saveRemoteData,
  supabase,
} from './lib/supabase'
import Backdrop from './components/Backdrop'
import AuthScreen from './components/AuthScreen'
import Overview from './components/Overview'
import NotesView from './components/NotesView'
import JournalView from './components/JournalView'
import MemoriesView from './components/MemoriesView'
import CountdownsView from './components/CountdownsView'
import MediaView from './components/MediaView'
import SubscriptionsView from './components/SubscriptionsView'
import MarketsView from './components/MarketsView'
import LinksView from './components/LinksView'
import BoardView from './components/BoardView'
import VaultView from './components/VaultView'
import ArcadeView from './components/ArcadeView'
import ToolsView from './components/ToolsView'
import CustomPageView from './components/CustomPageView'
import NewCustomPageModal from './components/NewCustomPageModal'
import CommandPalette from './components/CommandPalette'
import AppearanceStudio from './components/AppearanceStudio'
import LockScreen from './components/LockScreen'

const NAV_GROUPS = [
  {
    id: 'main',
    title: 'Ana Alan',
    items: [
      { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
      { id: 'notes', label: 'Notlar', icon: StickyNote },
      { id: 'journal', label: 'Günlük', icon: BookHeart },
      { id: 'memories', label: 'Anılar', icon: Heart },
      { id: 'countdowns', label: 'Geri Sayım', icon: Hourglass },
    ],
  },
  {
    id: 'life',
    title: 'Yaşam & Takip',
    items: [
      { id: 'media', label: 'Liste', icon: Clapperboard },
      { id: 'subscriptions', label: 'Abonelikler', icon: CreditCard },
      { id: 'markets', label: 'Piyasalar', icon: TrendingUp },
      { id: 'links', label: 'Linkler', icon: Link2 },
    ],
  },
  {
    id: 'studio',
    title: 'Stüdyo & Araçlar',
    items: [
      { id: 'board', label: 'Fikir Panosu', icon: PenTool },
      { id: 'vault', label: 'Kasa', icon: ShieldCheck },
      { id: 'arcade', label: 'Oyunlar', icon: Gamepad2 },
      { id: 'tools', label: 'Araçlar', icon: Wrench },
    ],
  },
]

const MOBILE_PRIMARY_TABS = [
  { id: 'overview', label: 'Genel', icon: LayoutDashboard },
  { id: 'notes', label: 'Notlar', icon: StickyNote },
  { id: 'journal', label: 'Günlük', icon: BookHeart },
  { id: 'tools', label: 'Araçlar', icon: Wrench },
]

const DEFAULT_PROFILE = {
  siteName: 'zei',
  displayName: '',
  subtitle: 'Notlarını, özel anılarını, hızlı linklerini ve günlük araçlarını tek yerde tut.',
  accent: 'indigo',
  pin: '',
  city: 'İstanbul',
  musicUrl: '',
  appearance: DEFAULT_APPEARANCE,
  homeLayout: DEFAULT_HOME_LAYOUT,
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [newPageOpen, setNewPageOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [remoteLoaded, setRemoteLoaded] = useState(!isSupabaseConfigured)
  const [syncStatus, setSyncStatus] = useState(isSupabaseConfigured ? 'idle' : 'local')
  const [syncError, setSyncError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const skipNextSaveRef = useRef(false)
  const remoteLoadFailedRef = useRef(false)

  const [profile, setProfile] = useLocalStorage('zei_profile', DEFAULT_PROFILE)
  const [notes, setNotes] = useLocalStorage('zei_notes', DEFAULT_NOTES)
  const [journal, setJournal] = useLocalStorage('zei_journal', DEFAULT_JOURNAL)
  const [memories, setMemories] = useLocalStorage('zei_memories', DEFAULT_MEMORIES)
  const [countdowns, setCountdowns] = useLocalStorage('zei_countdowns', DEFAULT_COUNTDOWNS)
  const [media, setMedia] = useLocalStorage('zei_media', DEFAULT_MEDIA)
  const [subscriptions, setSubscriptions] = useLocalStorage(
    'zei_subscriptions',
    DEFAULT_SUBSCRIPTIONS
  )
  const [links, setLinks] = useLocalStorage('zei_links', DEFAULT_LINKS)
  const [todos, setTodos] = useLocalStorage('zei_todos', DEFAULT_TODOS)
  const [vault, setVault] = useLocalStorage('zei_vault', DEFAULT_VAULT)
  const [board, setBoard] = useLocalStorage('zei_board', DEFAULT_BOARD)
  const [arcadeScores, setArcadeScores] = useLocalStorage(
    'zei_arcade_scores',
    DEFAULT_ARCADE_SCORES
  )
  const [customPages, setCustomPages] = useLocalStorage(
    'zei_custom_pages',
    DEFAULT_CUSTOM_PAGES
  )

  const [unlocked, setUnlocked] = useState(() => !profile?.pin)

  const safeProfile = useMemo(
    () => ({
      ...DEFAULT_PROFILE,
      ...(profile || {}),
      homeLayout: normalizeHomeLayout(profile?.homeLayout),
    }),
    [profile]
  )

  const appearance = useMemo(
    () => normalizeAppearance(safeProfile.appearance, safeProfile.accent),
    [safeProfile.appearance, safeProfile.accent]
  )

  useEffect(() => {
    document.title = `${safeProfile.siteName || 'zei'} — Özel Dijital Alan`
  }, [safeProfile.siteName])

  useEffect(() => {
    applyAppearanceToDOM(appearance)
  }, [appearance])

  // Supabase Auth listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return
    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setAuthReady(true)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) {
        setRemoteLoaded(false)
        remoteLoadFailedRef.current = false
        setSyncStatus('idle')
        setSyncError('')
      }
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  // Load remote data after sign-in
  useEffect(() => {
    if (!isSupabaseConfigured || !session?.user?.id) return
    let cancelled = false
    remoteLoadFailedRef.current = false
    setSyncStatus('syncing')
    setSyncError('')

    loadRemoteData(session.user.id)
      .then((row) => {
        if (cancelled) return
        if (row?.data) {
          skipNextSaveRef.current = true
          if (row.data.profile) {
            setProfile({
              ...DEFAULT_PROFILE,
              ...row.data.profile,
              appearance: normalizeAppearance(
                row.data.profile.appearance,
                row.data.profile.accent
              ),
              homeLayout: normalizeHomeLayout(row.data.profile.homeLayout),
            })
          }
          if (Array.isArray(row.data.notes)) setNotes(row.data.notes)
          if (Array.isArray(row.data.journal)) setJournal(row.data.journal)
          if (Array.isArray(row.data.memories)) setMemories(row.data.memories)
          if (Array.isArray(row.data.countdowns)) setCountdowns(row.data.countdowns)
          if (Array.isArray(row.data.media)) setMedia(row.data.media)
          if (Array.isArray(row.data.subscriptions)) setSubscriptions(row.data.subscriptions)
          if (Array.isArray(row.data.links)) setLinks(row.data.links)
          if (Array.isArray(row.data.todos)) setTodos(row.data.todos)
          if (row.data.vault !== undefined) setVault(row.data.vault)
          if (row.data.board && typeof row.data.board === 'object') setBoard(row.data.board)
          if (row.data.arcadeScores && typeof row.data.arcadeScores === 'object') {
            setArcadeScores({ ...DEFAULT_ARCADE_SCORES, ...row.data.arcadeScores })
          }
          if (Array.isArray(row.data.customPages)) setCustomPages(row.data.customPages)
        }
        remoteLoadFailedRef.current = false
        setRemoteLoaded(true)
        setSyncStatus('synced')
      })
      .catch((err) => {
        if (cancelled) return
        console.error('Supabase load error:', err)
        remoteLoadFailedRef.current = true
        setSyncError(err?.message || 'Bilinmeyen hata')
        setRemoteLoaded(true)
        setSyncStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [session?.user?.id, retryCount])

  // Debounced auto-save to Supabase
  useEffect(() => {
    if (!isSupabaseConfigured || !session?.user?.id || !remoteLoaded) return
    if (remoteLoadFailedRef.current) return
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false
      return
    }

    setSyncStatus('syncing')
    const timer = setTimeout(() => {
      saveRemoteData(session.user.id, {
        profile: { ...safeProfile, appearance },
        notes,
        journal,
        memories,
        countdowns,
        media,
        subscriptions,
        links,
        todos,
        vault,
        board,
        arcadeScores,
        customPages,
      })
        .then(() => {
          setSyncError('')
          setSyncStatus('synced')
        })
        .catch((err) => {
          console.error('Supabase save error:', err)
          setSyncError(err?.message || 'Bilinmeyen hata')
          setSyncStatus('error')
        })
    }, 800)

    return () => clearTimeout(timer)
  }, [
    session?.user?.id,
    remoteLoaded,
    safeProfile,
    appearance,
    notes,
    journal,
    memories,
    countdowns,
    media,
    subscriptions,
    links,
    todos,
    vault,
    board,
    arcadeScores,
    customPages,
  ])

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      } else if (e.key === 'Escape') {
        setPaletteOpen(false)
        setSettingsOpen(false)
        setNewPageOpen(false)
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleUpdateProfile = useCallback(
    (patch) => {
      setProfile((prev) => ({
        ...DEFAULT_PROFILE,
        ...(prev || {}),
        ...patch,
      }))
    },
    [setProfile]
  )

  const handleUpdateAppearance = useCallback(
    (patch) => {
      setProfile((prev) => {
        const base = { ...DEFAULT_PROFILE, ...(prev || {}) }
        const nextAppearance = normalizeAppearance(
          {
            ...normalizeAppearance(base.appearance, base.accent),
            ...patch,
          },
          base.accent
        )
        return {
          ...base,
          accent: nextAppearance.accentId,
          appearance: nextAppearance,
        }
      })
    },
    [setProfile]
  )

  const handleResetAppearance = useCallback(() => {
    setProfile((prev) => ({
      ...DEFAULT_PROFILE,
      ...(prev || {}),
      accent: DEFAULT_APPEARANCE.accentId,
      appearance: { ...DEFAULT_APPEARANCE },
    }))
  }, [setProfile])

  function handleNavigate(nextTab) {
    setActiveTab(nextTab)
    setMobileMenuOpen(false)
  }

  function handleCreateCustomPage(page) {
    setCustomPages((prev) => [...(Array.isArray(prev) ? prev : []), page])
    setActiveTab(`custom:${page.id}`)
    setMobileMenuOpen(false)
  }

  function handleUpdateCustomPage(updated) {
    setCustomPages((prev) =>
      (Array.isArray(prev) ? prev : []).map((p) => (p.id === updated.id ? updated : p))
    )
  }

  function handleDeleteCustomPage(id) {
    setCustomPages((prev) => (Array.isArray(prev) ? prev : []).filter((p) => p.id !== id))
    if (activeTab === `custom:${id}`) {
      setActiveTab('overview')
    }
  }

  function handleRetrySync() {
    setRemoteLoaded(false)
    setRetryCount((c) => c + 1)
  }

  function handleExport() {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: { ...safeProfile, pin: '', appearance },
      notes,
      journal,
      memories,
      countdowns,
      media,
      subscriptions,
      links,
      todos,
      vault,
      board,
      arcadeScores,
      customPages,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${safeProfile.siteName || 'zei'}-yedek.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleImport(file) {
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return { ok: false, message: 'Geçersiz yedek dosyası.' }
      }
      const knownKeys = [
        'notes',
        'journal',
        'memories',
        'countdowns',
        'media',
        'subscriptions',
        'links',
        'todos',
        'vault',
        'board',
        'arcadeScores',
        'customPages',
        'profile',
      ]
      const hasKnown = knownKeys.some((k) => k in data)
      if (!hasKnown) {
        return { ok: false, message: 'Dosyada tanınan zei verisi bulunamadı.' }
      }

      if (Array.isArray(data.notes)) setNotes(data.notes)
      if (Array.isArray(data.journal)) setJournal(data.journal)
      if (Array.isArray(data.memories)) setMemories(data.memories)
      if (Array.isArray(data.countdowns)) setCountdowns(data.countdowns)
      if (Array.isArray(data.media)) setMedia(data.media)
      if (Array.isArray(data.subscriptions)) setSubscriptions(data.subscriptions)
      if (Array.isArray(data.links)) setLinks(data.links)
      if (Array.isArray(data.todos)) setTodos(data.todos)
      if (data.vault !== undefined) setVault(data.vault)
      if (data.board && typeof data.board === 'object') setBoard(data.board)
      if (data.arcadeScores && typeof data.arcadeScores === 'object') {
        setArcadeScores({ ...DEFAULT_ARCADE_SCORES, ...data.arcadeScores })
      }
      if (Array.isArray(data.customPages)) setCustomPages(data.customPages)
      if (data.profile && typeof data.profile === 'object' && !Array.isArray(data.profile)) {
        setProfile((prev) => {
          const current = { ...DEFAULT_PROFILE, ...(prev || {}) }
          return {
            ...current,
            ...data.profile,
            pin: current.pin || '',
            appearance: normalizeAppearance(
              data.profile.appearance || current.appearance,
              data.profile.accent || current.accent
            ),
            homeLayout: normalizeHomeLayout(
              data.profile.homeLayout || current.homeLayout
            ),
          }
        })
      }
      return { ok: true, message: 'Yedek başarıyla geri yüklendi!' }
    } catch {
      return { ok: false, message: 'JSON dosyası okunamadı. Formatı kontrol et.' }
    }
  }

  async function handleSignOut() {
    if (!supabase) return
    await supabase.auth.signOut()
  }

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <Backdrop appearance={appearance} />
        <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
      </div>
    )
  }

  if (isSupabaseConfigured && !session) {
    return (
      <div className="relative min-h-screen">
        <Backdrop appearance={appearance} />
        <AuthScreen siteName={safeProfile.siteName} />
      </div>
    )
  }

  if (safeProfile.pin && !unlocked) {
    return (
      <div className="relative min-h-screen">
        <Backdrop appearance={appearance} />
        <LockScreen
          siteName={safeProfile.siteName}
          expectedPin={safeProfile.pin}
          onUnlock={() => setUnlocked(true)}
        />
      </div>
    )
  }

  const isFloatingSidebar = appearance.sidebarStyle === 'floating'
  const activeCustomPage = activeTab.startsWith('custom:')
    ? customPages.find((p) => `custom:${p.id}` === activeTab)
    : null
  const isMenuTabActive =
    !MOBILE_PRIMARY_TABS.some((t) => t.id === activeTab) || mobileMenuOpen

  function renderNavGroups(onItemClick) {
    return (
      <div className="space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.id} className="space-y-1">
            <div className="px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {group.title}
            </div>
            {group.items.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id
              return (
                <button
                  key={id}
                  onClick={() => onItemClick(id)}
                  className={`group w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer relative ${
                    active
                      ? 'bg-white/[0.09] text-white shadow-sm border border-white/[0.08]'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 icon-pop ${active ? 'accent-text' : 'text-zinc-500'}`}
                  />
                  <span>{label}</span>
                  {active && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full accent-bg" />
                  )}
                </button>
              )
            })}
          </div>
        ))}

        {/* Custom Pages Section */}
        <div className="space-y-1">
          <div className="px-3 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Özel Sayfalar
            </span>
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                setNewPageOpen(true)
              }}
              className="p-0.5 rounded-md text-zinc-500 hover:text-white hover:bg-white/[0.08] cursor-pointer"
              title="Yeni özel sayfa"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          {customPages.map((p) => {
            const tabId = `custom:${p.id}`
            const active = activeTab === tabId
            return (
              <button
                key={p.id}
                onClick={() => onItemClick(tabId)}
                className={`group w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-white/[0.09] text-white shadow-sm border border-white/[0.08]'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <span className="text-sm leading-none">{p.emoji || '📌'}</span>
                <span className="truncate">{p.title}</span>
                {active && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full accent-bg shrink-0" />
                )}
              </button>
            )
          })}
          <button
            onClick={() => {
              setMobileMenuOpen(false)
              setNewPageOpen(true)
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 accent-text" />
            <span>Yeni Sayfa Ekle</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative">
      <Backdrop appearance={appearance} />

      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex md:flex-col md:w-60 lg:w-64 shrink-0 backdrop-blur-2xl p-4 justify-between sticky transition-all duration-300 ${
          isFloatingSidebar
            ? 'glass-card md:m-4 md:h-[calc(100vh-2rem)] md:top-4 shadow-2xl'
            : 'border-r border-white/[0.07] top-0 h-screen'
        }`}
        style={
          isFloatingSidebar
            ? undefined
            : { backgroundColor: 'color-mix(in srgb, var(--bg-base) 74%, transparent)' }
        }
      >
        <div className="flex flex-col min-h-0 flex-1 space-y-4">
          <div className="flex items-center gap-2.5 px-2 shrink-0">
            <div className="w-9 h-9 rounded-xl accent-bg flex items-center justify-center shadow-lg animate-float shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-tight text-white truncate">
                {safeProfile.siteName || 'zei'}
              </div>
              <div className="text-[11px] text-zinc-500 flex items-center gap-1">
                {syncStatus === 'local' && <span>Yerel mod</span>}
                {syncStatus === 'syncing' && (
                  <>
                    <Loader2 className="w-2.5 h-2.5 animate-spin" />
                    <span>Kaydediliyor...</span>
                  </>
                )}
                {syncStatus === 'synced' && (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-ring" />
                    <Cloud className="w-2.5 h-2.5 text-emerald-400" />
                    <span className="text-emerald-400/90">Bulut senkron</span>
                  </>
                )}
                {syncStatus === 'error' && (
                  <button
                    onClick={handleRetrySync}
                    className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 cursor-pointer"
                    title={syncError ? `${syncError} — Tekrar dene` : 'Tekrar dene'}
                  >
                    <CloudOff className="w-2.5 h-2.5" />
                    <span>Hata</span>
                    <RefreshCw className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => setPaletteOpen(true)}
            className="w-full shrink-0 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.07] text-xs text-zinc-400 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              Hızlı ara...
            </span>
            <kbd className="font-mono text-[10px] text-zinc-500 bg-white/[0.06] px-1.5 py-0.5 rounded">
              Ctrl K
            </kbd>
          </button>

          <nav className="flex-1 overflow-y-auto no-scrollbar pr-0.5">
            {renderNavGroups(handleNavigate)}
          </nav>
        </div>

        <div className="space-y-1 pt-3 border-t border-white/[0.06] shrink-0">
          {safeProfile.pin && (
            <button
              onClick={() => setUnlocked(false)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Kilitle</span>
            </button>
          )}
          <button
            onClick={() => setSettingsOpen(true)}
            className="group w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <Palette className="w-4 h-4 icon-pop accent-text" />
            <span>Görünüm & Ayarlar</span>
          </button>
          {isSupabaseConfigured && session && (
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Çıkış Yap</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Header */}
      <header
        className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-white/[0.06] backdrop-blur-xl"
        style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 86%, transparent)' }}
      >
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg accent-bg flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-semibold text-white">
            {safeProfile.siteName || 'zei'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPaletteOpen(true)}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
            aria-label="Hızlı ara"
          >
            <Search className="w-4 h-4" />
          </button>
          {safeProfile.pin && (
            <button
              onClick={() => setUnlocked(false)}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              aria-label="Kilitle"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-lg accent-text hover:bg-white/[0.06] cursor-pointer"
            aria-label="Görünüm & Ayarlar"
          >
            <Palette className="w-4 h-4" />
          </button>
          {isSupabaseConfigured && session && (
            <button
              onClick={handleSignOut}
              className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
              aria-label="Çıkış Yap"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 md:px-8 density-main max-w-6xl w-full mx-auto">
        {activeTab === 'overview' && (
          <Overview
            profile={safeProfile}
            onUpdateProfile={handleUpdateProfile}
            notes={notes}
            memories={memories}
            journal={journal}
            setJournal={setJournal}
            countdowns={countdowns}
            media={media}
            subscriptions={subscriptions}
            links={links}
            todos={todos}
            setTodos={setTodos}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === 'notes' && <NotesView notes={notes} setNotes={setNotes} />}
        {activeTab === 'journal' && (
          <JournalView journal={journal} setJournal={setJournal} />
        )}
        {activeTab === 'memories' && (
          <MemoriesView memories={memories} setMemories={setMemories} />
        )}
        {activeTab === 'countdowns' && (
          <CountdownsView countdowns={countdowns} setCountdowns={setCountdowns} />
        )}
        {activeTab === 'media' && <MediaView media={media} setMedia={setMedia} />}
        {activeTab === 'subscriptions' && (
          <SubscriptionsView
            subscriptions={subscriptions}
            setSubscriptions={setSubscriptions}
          />
        )}
        {activeTab === 'markets' && <MarketsView />}
        {activeTab === 'links' && <LinksView links={links} setLinks={setLinks} />}
        {activeTab === 'board' && <BoardView board={board} setBoard={setBoard} />}
        {activeTab === 'vault' && <VaultView vault={vault} setVault={setVault} />}
        {activeTab === 'arcade' && (
          <ArcadeView scores={arcadeScores} setScores={setArcadeScores} />
        )}
        {activeTab === 'tools' && (
          <ToolsView
            profile={safeProfile}
            onUpdateProfile={handleUpdateProfile}
            todos={todos}
            setTodos={setTodos}
            onExport={handleExport}
            onImport={handleImport}
          />
        )}
        {activeCustomPage && (
          <CustomPageView
            page={activeCustomPage}
            onUpdatePage={handleUpdateCustomPage}
            onDeletePage={handleDeleteCustomPage}
          />
        )}
      </main>

      {/* Mobile Bottom Nav (Clean 5-item bar) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-white/[0.08] backdrop-blur-xl px-2 py-2 flex justify-around"
        style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 92%, transparent)' }}
      >
        {MOBILE_PRIMARY_TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id && !mobileMenuOpen
          return (
            <button
              key={id}
              onClick={() => handleNavigate(id)}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
                active ? 'accent-text' : 'text-zinc-500'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              <span>{label}</span>
            </button>
          )
        })}
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
            isMenuTabActive ? 'accent-text' : 'text-zinc-500'
          }`}
        >
          <Menu className="w-4.5 h-4.5" />
          <span>Menü</span>
        </button>
      </nav>

      {/* Mobile Slide-Up Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="glass-card w-full max-h-[82vh] overflow-y-auto rounded-t-3xl border-t border-white/12 p-5 pb-24 space-y-4 animate-fade-up"
            style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 95%, transparent)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
              <span className="text-sm font-semibold text-white">Tüm Bölümler</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white bg-white/[0.05] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderNavGroups(handleNavigate)}
            <div className="pt-3 border-t border-white/[0.08]">
              <button
                onClick={() => {
                  setMobileMenuOpen(false)
                  setSettingsOpen(true)
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium accent-soft border cursor-pointer"
              >
                <Palette className="w-4 h-4" />
                <span>Görünüm & Ayarlar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={handleNavigate}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenNewPage={() => setNewPageOpen(true)}
        onLock={() => setUnlocked(false)}
        hasPin={Boolean(safeProfile.pin)}
        notes={notes}
        links={links}
        media={media}
        subscriptions={subscriptions}
        customPages={customPages}
      />

      {/* New Custom Page Modal */}
      <NewCustomPageModal
        open={newPageOpen}
        onClose={() => setNewPageOpen(false)}
        onCreate={handleCreateCustomPage}
      />

      {/* Appearance Studio v3 */}
      <AppearanceStudio
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        profile={safeProfile}
        appearance={appearance}
        onUpdateProfile={handleUpdateProfile}
        onUpdateAppearance={handleUpdateAppearance}
        onResetAppearance={handleResetAppearance}
      />
    </div>
  )
}
