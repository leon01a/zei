import { useState, useEffect, useRef } from 'react'
import {
  Clapperboard,
  Cloud,
  CloudOff,
  CreditCard,
  Heart,
  Hourglass,
  LayoutDashboard,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Search,
  Settings,
  Sparkles,
  StickyNote,
  Wrench,
  X,
} from 'lucide-react'
import {
  ACCENT_THEMES,
  DEFAULT_COUNTDOWNS,
  DEFAULT_LINKS,
  DEFAULT_MEDIA,
  DEFAULT_MEMORIES,
  DEFAULT_NOTES,
  DEFAULT_SUBSCRIPTIONS,
  DEFAULT_TODOS,
  useLocalStorage,
} from './data/store'
import {
  isSupabaseConfigured,
  loadRemoteData,
  saveRemoteData,
  supabase,
} from './lib/supabase'
import AuthScreen from './components/AuthScreen'
import Overview from './components/Overview'
import NotesView from './components/NotesView'
import MemoriesView from './components/MemoriesView'
import CountdownsView from './components/CountdownsView'
import MediaView from './components/MediaView'
import SubscriptionsView from './components/SubscriptionsView'
import LinksView from './components/LinksView'
import ToolsView from './components/ToolsView'
import CommandPalette from './components/CommandPalette'
import LockScreen from './components/LockScreen'

const NAV_ITEMS = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
  { id: 'notes', label: 'Notlar', icon: StickyNote },
  { id: 'memories', label: 'Anılar', icon: Heart },
  { id: 'countdowns', label: 'Geri Sayım', icon: Hourglass },
  { id: 'media', label: 'Liste', icon: Clapperboard },
  { id: 'subscriptions', label: 'Abonelikler', icon: CreditCard },
  { id: 'links', label: 'Linkler', icon: Link2 },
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
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [remoteLoaded, setRemoteLoaded] = useState(!isSupabaseConfigured)
  const [syncStatus, setSyncStatus] = useState(isSupabaseConfigured ? 'idle' : 'local')
  const [syncError, setSyncError] = useState('')
  const skipNextSaveRef = useRef(false)

  const [profile, setProfile] = useLocalStorage('zei_profile', DEFAULT_PROFILE)
  const [notes, setNotes] = useLocalStorage('zei_notes', DEFAULT_NOTES)
  const [memories, setMemories] = useLocalStorage('zei_memories', DEFAULT_MEMORIES)
  const [countdowns, setCountdowns] = useLocalStorage('zei_countdowns', DEFAULT_COUNTDOWNS)
  const [media, setMedia] = useLocalStorage('zei_media', DEFAULT_MEDIA)
  const [subscriptions, setSubscriptions] = useLocalStorage(
    'zei_subscriptions',
    DEFAULT_SUBSCRIPTIONS
  )
  const [links, setLinks] = useLocalStorage('zei_links', DEFAULT_LINKS)
  const [todos, setTodos] = useLocalStorage('zei_todos', DEFAULT_TODOS)

  const [unlocked, setUnlocked] = useState(() => !profile.pin)
  const [pinDraft, setPinDraft] = useState('')

  useEffect(() => {
    document.title = `${profile.siteName || 'zei'} — Özel Dijital Alan`
  }, [profile.siteName])

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', profile.accent || 'indigo')
  }, [profile.accent])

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
        setSyncStatus('idle')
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
    setSyncStatus('syncing')

    loadRemoteData(session.user.id)
      .then((row) => {
        if (cancelled) return
        if (row?.data) {
          skipNextSaveRef.current = true
          if (row.data.profile) setProfile({ ...DEFAULT_PROFILE, ...row.data.profile })
          if (Array.isArray(row.data.notes)) setNotes(row.data.notes)
          if (Array.isArray(row.data.memories)) setMemories(row.data.memories)
          if (Array.isArray(row.data.countdowns)) setCountdowns(row.data.countdowns)
          if (Array.isArray(row.data.media)) setMedia(row.data.media)
          if (Array.isArray(row.data.subscriptions)) setSubscriptions(row.data.subscriptions)
          if (Array.isArray(row.data.links)) setLinks(row.data.links)
          if (Array.isArray(row.data.todos)) setTodos(row.data.todos)
        }
        setRemoteLoaded(true)
        setSyncStatus('synced')
      })
      .catch((err) => {
        if (cancelled) return
        console.error('Supabase load error:', err)
        setSyncError(err?.message || 'Bilinmeyen hata')
        setRemoteLoaded(true)
        setSyncStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [session?.user?.id])

  // Debounced auto-save to Supabase
  useEffect(() => {
    if (!isSupabaseConfigured || !session?.user?.id || !remoteLoaded) return
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false
      return
    }

    setSyncStatus('syncing')
    const timer = setTimeout(() => {
      saveRemoteData(session.user.id, {
        profile,
        notes,
        memories,
        countdowns,
        media,
        subscriptions,
        links,
        todos,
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
    profile,
    notes,
    memories,
    countdowns,
    media,
    subscriptions,
    links,
    todos,
  ])

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      } else if (e.key === 'Escape') {
        setPaletteOpen(false)
        setSettingsOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function handleUpdateProfile(patch) {
    setProfile((prev) => ({ ...prev, ...patch }))
  }

  function handleExport() {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: { ...profile, pin: '' },
      notes,
      memories,
      countdowns,
      media,
      subscriptions,
      links,
      todos,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${profile.siteName || 'zei'}-yedek.json`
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
        'memories',
        'countdowns',
        'media',
        'subscriptions',
        'links',
        'todos',
        'profile',
      ]
      const hasKnown = knownKeys.some((k) => k in data)
      if (!hasKnown) {
        return { ok: false, message: 'Dosyada tanınan zei verisi bulunamadı.' }
      }

      if (Array.isArray(data.notes)) setNotes(data.notes)
      if (Array.isArray(data.memories)) setMemories(data.memories)
      if (Array.isArray(data.countdowns)) setCountdowns(data.countdowns)
      if (Array.isArray(data.media)) setMedia(data.media)
      if (Array.isArray(data.subscriptions)) setSubscriptions(data.subscriptions)
      if (Array.isArray(data.links)) setLinks(data.links)
      if (Array.isArray(data.todos)) setTodos(data.todos)
      if (data.profile && typeof data.profile === 'object' && !Array.isArray(data.profile)) {
        setProfile((prev) => ({
          ...DEFAULT_PROFILE,
          ...prev,
          ...data.profile,
          pin: prev.pin || '',
        }))
      }
      return { ok: true, message: 'Yedek başarıyla geri yüklendi!' }
    } catch {
      return { ok: false, message: 'JSON dosyası okunamadı. Formatı kontrol et.' }
    }
  }

  function handleSavePin() {
    if (/^\d{4}$/.test(pinDraft)) {
      setProfile({ ...profile, pin: pinDraft })
      setPinDraft('')
    }
  }

  function handleClearPin() {
    setProfile({ ...profile, pin: '' })
    setUnlocked(true)
  }

  async function handleSignOut() {
    if (!supabase) return
    await supabase.auth.signOut()
  }

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
      </div>
    )
  }

  if (isSupabaseConfigured && !session) {
    return <AuthScreen siteName={profile.siteName} />
  }

  if (profile.pin && !unlocked) {
    return (
      <LockScreen
        siteName={profile.siteName}
        expectedPin={profile.pin}
        onUnlock={() => setUnlocked(true)}
      />
    )
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative">
      {/* Animated Aurora Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-grid opacity-70" />
        <div className="aurora-orb-1 absolute -top-40 left-[12%] w-[36rem] h-[36rem] rounded-full blur-3xl" />
        <div className="aurora-orb-2 absolute bottom-[-14rem] right-[6%] w-[32rem] h-[32rem] rounded-full blur-3xl" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-60 lg:w-64 shrink-0 border-r border-white/[0.07] bg-zinc-950/55 backdrop-blur-2xl p-5 justify-between sticky top-0 h-screen">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-9 h-9 rounded-xl accent-bg flex items-center justify-center shadow-lg animate-float">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-tight text-white truncate">
                {profile.siteName || 'zei'}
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
                  <>
                    <CloudOff className="w-2.5 h-2.5 text-rose-400" />
                    <span className="text-rose-400" title={syncError || 'Senkron hatası'}>
                      Senkron hatası
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => setPaletteOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.07] text-xs text-zinc-400 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              Hızlı ara...
            </span>
            <kbd className="font-mono text-[10px] text-zinc-500 bg-white/[0.06] px-1.5 py-0.5 rounded">
              Ctrl K
            </kbd>
          </button>

          <nav className="space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer relative ${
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
          </nav>
        </div>

        <div className="space-y-1">
          {profile.pin && (
            <button
              onClick={() => setUnlocked(false)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Kilitle</span>
            </button>
          )}
          <button
            onClick={() => setSettingsOpen(true)}
            className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 icon-spin-subtle" />
            <span>Özelleştir</span>
          </button>
          {isSupabaseConfigured && session && (
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Çıkış Yap</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-white/[0.06] bg-[#09090b]/85 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg accent-bg flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-semibold text-white">
            {profile.siteName || 'zei'}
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
          {profile.pin && (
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
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
            aria-label="Özelleştir"
          >
            <Settings className="w-4 h-4" />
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
      <main className="flex-1 px-4 py-6 md:px-8 md:py-8 pb-24 md:pb-10 max-w-6xl w-full mx-auto">
        {activeTab === 'overview' && (
          <Overview
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            notes={notes}
            memories={memories}
            countdowns={countdowns}
            links={links}
            todos={todos}
            setTodos={setTodos}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'notes' && <NotesView notes={notes} setNotes={setNotes} />}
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
        {activeTab === 'links' && <LinksView links={links} setLinks={setLinks} />}
        {activeTab === 'tools' && (
          <ToolsView
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            todos={todos}
            setTodos={setTodos}
            onExport={handleExport}
            onImport={handleImport}
          />
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-white/[0.08] bg-[#09090b]/90 backdrop-blur-xl px-2 py-2 flex justify-start sm:justify-around gap-1 overflow-x-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer shrink-0 ${
                active ? 'accent-text' : 'text-zinc-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label.split(' ')[0]}</span>
            </button>
          )
        })}
      </nav>

      {/* Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={setActiveTab}
        onOpenSettings={() => setSettingsOpen(true)}
        onLock={() => setUnlocked(false)}
        hasPin={Boolean(profile.pin)}
        notes={notes}
        links={links}
      />

      {/* Settings Modal */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="glass-card rounded-2xl w-full max-w-md p-6 space-y-5 animate-fade-up border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Siteyi Özelleştir</h2>
              <button
                onClick={() => setSettingsOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Site Adı</label>
                <input
                  type="text"
                  value={profile.siteName}
                  onChange={(e) => setProfile({ ...profile, siteName: e.target.value })}
                  className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Karşılama Adı (opsiyonel)
                </label>
                <input
                  type="text"
                  value={profile.displayName}
                  onChange={(e) =>
                    setProfile({ ...profile, displayName: e.target.value })
                  }
                  placeholder="Örn. Ali veya Biz"
                  className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Alt Başlık</label>
                <textarea
                  rows={2}
                  value={profile.subtitle}
                  onChange={(e) => setProfile({ ...profile, subtitle: e.target.value })}
                  className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2 text-sm text-white outline-none resize-none"
                />
              </div>

              {/* Accent Theme Picker */}
              <div>
                <label className="block text-xs text-zinc-400 mb-2">Vurgu Rengi</label>
                <div className="flex flex-wrap gap-2">
                  {ACCENT_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setProfile({ ...profile, accent: t.id })}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                        (profile.accent || 'indigo') === t.id
                          ? 'bg-white/10 border-white/25 text-white'
                          : 'bg-white/[0.03] border-white/[0.06] text-zinc-400 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: t.swatch }}
                      />
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional 4-digit PIN Lock */}
              <div className="pt-2 border-t border-white/[0.07]">
                <label className="block text-xs text-zinc-400 mb-2">
                  PIN Kilidi (opsiyonel, 4 haneli)
                </label>
                {profile.pin ? (
                  <div className="flex items-center justify-between gap-2 bg-white/[0.03] border border-white/[0.07] rounded-xl px-3.5 py-2.5">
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
                  <div className="flex gap-2">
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

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setSettingsOpen(false)}
                className="px-4 py-2 rounded-xl accent-bg text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
