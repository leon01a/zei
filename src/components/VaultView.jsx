import { useState, useMemo } from 'react'
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  X,
} from 'lucide-react'
import {
  decryptVaultPayload,
  encryptVaultPayload,
  generateSecurePassword,
} from '../lib/crypto'

const CATEGORIES = ['IBAN', 'Şifre', 'Wi-Fi', 'Kart / Kimlik', 'Gizli Not']

function getStrengthMeta(pw) {
  let score = 0
  if (pw.length >= 12) score++
  if (pw.length >= 16) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (score >= 5) return { label: 'Çok Güçlü', color: 'text-emerald-300' }
  if (score >= 3) return { label: 'Güçlü', color: 'text-sky-300' }
  if (score >= 2) return { label: 'Orta', color: 'text-amber-300' }
  return { label: 'Zayıf', color: 'text-rose-300' }
}

export default function VaultView({ vault, setVault }) {
  const [masterKey, setMasterKey] = useState('')
  const [items, setItems] = useState([])
  const [unlockInput, setUnlockInput] = useState('')
  const [setupPass, setSetupPass] = useState('')
  const [setupConfirm, setSetupConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  // Unlocked UI state
  const [query, setQuery] = useState('')
  const [activeCat, setActiveCat] = useState('Tümü')
  const [revealedIds, setRevealedIds] = useState({})
  const [copiedId, setCopiedId] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Şifre')
  const [username, setUsername] = useState('')
  const [secret, setSecret] = useState('')
  const [note, setNote] = useState('')

  // Password generator state
  const [showGen, setShowGen] = useState(false)
  const [genOpts, setGenOpts] = useState({
    length: 16,
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
  })
  const [generatedPw, setGeneratedPw] = useState(() => generateSecurePassword())

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items
      .filter((it) => (activeCat === 'Tümü' ? true : it.category === activeCat))
      .filter((it) =>
        q
          ? (it.title || '').toLowerCase().includes(q) ||
            (it.username || '').toLowerCase().includes(q) ||
            (it.note || '').toLowerCase().includes(q)
          : true
      )
  }, [items, activeCat, query])

  async function persistItems(nextItems, keyToUse = masterKey) {
    setBusy(true)
    setError('')
    try {
      const encrypted = await encryptVaultPayload(nextItems, keyToUse)
      setVault(encrypted)
      setItems(nextItems)
    } catch (err) {
      setError(err?.message || 'Şifreleme sırasında hata oluştu.')
    } finally {
      setBusy(false)
    }
  }

  async function handleSetup(e) {
    e.preventDefault()
    if (setupPass.length < 6) {
      setError('Ana parola en az 6 karakter olmalı.')
      return
    }
    if (setupPass !== setupConfirm) {
      setError('Parolalar birbiriyle eşleşmiyor.')
      return
    }
    await persistItems([], setupPass)
    setMasterKey(setupPass)
    setSetupPass('')
    setSetupConfirm('')
  }

  async function handleUnlock(e) {
    e.preventDefault()
    if (!unlockInput) return
    setBusy(true)
    setError('')
    try {
      const decrypted = await decryptVaultPayload(vault, unlockInput)
      setItems(decrypted)
      setMasterKey(unlockInput)
      setUnlockInput('')
    } catch (err) {
      setError(err?.message || 'Ana parola hatalı.')
    } finally {
      setBusy(false)
    }
  }

  function handleLock() {
    setMasterKey('')
    setItems([])
    setRevealedIds({})
    resetForm()
  }

  function handleResetVault() {
    setVault(null)
    setMasterKey('')
    setItems([])
    setUnlockInput('')
    setError('')
    setConfirmReset(false)
  }

  function resetForm() {
    setEditingId(null)
    setTitle('')
    setCategory('Şifre')
    setUsername('')
    setSecret('')
    setNote('')
    setIsFormOpen(false)
  }

  function startEdit(item) {
    setEditingId(item.id)
    setTitle(item.title || '')
    setCategory(item.category || 'Şifre')
    setUsername(item.username || '')
    setSecret(item.secret || '')
    setNote(item.note || '')
    setIsFormOpen(true)
  }

  async function handleSaveEntry(e) {
    e.preventDefault()
    if (!title.trim() || !secret.trim()) return
    const nextItem = {
      id: editingId || crypto.randomUUID(),
      title: title.trim(),
      category,
      username: username.trim(),
      secret: secret.trim(),
      note: note.trim(),
      updatedAt: new Date().toISOString(),
    }
    const nextItems = editingId
      ? items.map((it) => (it.id === editingId ? nextItem : it))
      : [nextItem, ...items]
    await persistItems(nextItems)
    resetForm()
  }

  async function handleDeleteEntry(id) {
    const nextItems = items.filter((it) => it.id !== id)
    await persistItems(nextItems)
    if (editingId === id) resetForm()
  }

  function copyValue(key, text) {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedId(key)
    setTimeout(() => setCopiedId((prev) => (prev === key ? '' : prev)), 1800)
  }

  function regeneratePassword(nextOpts = genOpts) {
    setGeneratedPw(generateSecurePassword(nextOpts))
  }

  const strength = getStrengthMeta(generatedPw)

  // State 1: Initial Setup
  if (!vault) {
    return (
      <div className="density-gap animate-fade-up max-w-lg mx-auto">
        <div className="glass-card p-6 sm:p-8 space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl accent-bg flex items-center justify-center mx-auto shadow-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-white">Şifreli Kasa</h1>
            <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">
              IBAN, Wi-Fi şifresi ve gizli notların tarayıcında{' '}
              <strong className="text-zinc-200">AES-256-GCM</strong> ile gerçek olarak şifrelenip saklanır.
            </p>
          </div>

          <div className="text-left text-xs text-amber-200/90 bg-amber-500/10 border border-amber-400/25 rounded-xl px-4 py-3 leading-relaxed">
            <strong>Önemli:</strong> Ana parolan hiçbir yere kaydedilmez. Parolanı unutursan kasa içindeki veriler geri kurtarılamaz.
          </div>

          <form onSubmit={handleSetup} className="space-y-3 text-left">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Ana Parola (en az 6 karakter)</label>
              <input
                type="password"
                value={setupPass}
                onChange={(e) => setSetupPass(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Ana Parola (Tekrar)</label>
              <input
                type="password"
                value={setupConfirm}
                onChange={(e) => setSetupConfirm(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl accent-bg text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
            >
              {busy ? 'Kasa oluşturuluyor...' : 'Kasayı Oluştur'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // State 2: Locked
  if (!masterKey) {
    return (
      <div className="density-gap animate-fade-up max-w-md mx-auto">
        <div className="glass-card p-6 sm:p-8 space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl accent-bg flex items-center justify-center mx-auto shadow-lg">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white">Kasa Kilitli</h1>
            <p className="text-xs text-zinc-400 mt-1">
              Kayıtları çözmek için ana parolanı gir.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3 text-left">
            <input
              type="password"
              autoFocus
              value={unlockInput}
              onChange={(e) => {
                setUnlockInput(e.target.value)
                if (error) setError('')
              }}
              placeholder="Ana parola..."
              className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <button
              type="submit"
              disabled={busy || !unlockInput}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl accent-bg text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              {busy ? 'Çözülüyor...' : 'Kasayı Aç'}
            </button>
          </form>

          <div className="pt-3 border-t border-white/[0.07]">
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="text-xs text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
              >
                Parolamı unuttum / Kasayı sıfırla
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-rose-300">
                  Mevcut şifreli tüm kayıtlar silinecek. Emin misin?
                </p>
                <div className="flex justify-center gap-2">
                  <button
                    onClick={handleResetVault}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/30 text-xs font-medium text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                  >
                    Evet, Sıfırla
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 rounded-lg bg-white/[0.05] text-xs text-zinc-300 cursor-pointer"
                  >
                    Vazgeç
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // State 3: Unlocked
  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
            Şifreli Kasa
            <span className="text-[11px] font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2 py-0.5 rounded-full">
              AES-256
            </span>
          </h1>
          <p className="text-sm text-zinc-400">
            Tüm kayıtların tarayıcında şifrelenir ve bulutta kilitli tutulur.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowGen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-zinc-200 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 accent-text" />
            Şifre Üretici
          </button>
          <button
            onClick={handleLock}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-zinc-200 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Kilitle
          </button>
          <button
            onClick={() => (isFormOpen ? resetForm() : setIsFormOpen(true))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl accent-bg text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            {isFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {isFormOpen ? 'Vazgeç' : 'Yeni Kayıt'}
          </button>
        </div>
      </div>

      {/* Password Generator */}
      {showGen && (
        <section className="glass-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 accent-text" />
              <span className="text-sm font-semibold text-white">Güvenli Şifre Üretici</span>
              <span className={`text-[11px] font-medium ${strength.color}`}>
                • {strength.label}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => regeneratePassword()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs text-zinc-200 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Yenile
              </button>
              <button
                onClick={() => copyValue('gen', generatedPw)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs text-zinc-200 cursor-pointer"
              >
                {copiedId === 'gen' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedId === 'gen' ? 'Kopyalandı' : 'Kopyala'}
              </button>
              <button
                onClick={() => {
                  setSecret(generatedPw)
                  setCategory('Şifre')
                  setIsFormOpen(true)
                }}
                className="px-3 py-1.5 rounded-lg accent-bg text-xs font-semibold cursor-pointer"
              >
                Kayda Aktar
              </button>
            </div>
          </div>

          <div className="font-mono text-base sm:text-lg text-white bg-black/35 border border-white/[0.08] rounded-xl px-4 py-3 break-all select-all">
            {generatedPw}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3 flex-1">
              <span className="text-xs text-zinc-400 shrink-0">
                Uzunluk: <strong className="text-white font-mono">{genOpts.length}</strong>
              </span>
              <input
                type="range"
                min={8}
                max={32}
                value={genOpts.length}
                onChange={(e) => {
                  const next = { ...genOpts, length: Number(e.target.value) }
                  setGenOpts(next)
                  regeneratePassword(next)
                }}
                className="flex-1 studio-slider"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                ['upper', 'A-Z'],
                ['lower', 'a-z'],
                ['numbers', '0-9'],
                ['symbols', '#$%'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    const next = { ...genOpts, [key]: !genOpts[key] }
                    setGenOpts(next)
                    regeneratePassword(next)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer ${
                    genOpts[key]
                      ? 'accent-soft'
                      : 'bg-white/[0.03] border-white/[0.07] text-zinc-500'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Entry Form */}
      {isFormOpen && (
        <form onSubmit={handleSaveEntry} className="glass-card p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Başlık (ör. Garanti IBAN, Ev Wi-Fi)"
              className="sm:col-span-2 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-zinc-900 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Kullanıcı adı / Ağ adı (opsiyonel)"
              className="bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <input
              type="text"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Gizli değer (şifre, IBAN, anahtar...)"
              className="bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder:text-zinc-500 outline-none"
            />
          </div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ek not (opsiyonel)..."
            className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-semibold cursor-pointer"
            >
              {busy ? 'Şifreleniyor...' : editingId ? 'Güncelle' : 'Şifrele & Kaydet'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kasada ara..."
            className="w-full bg-white/[0.03] border border-white/[0.07] focus:border-white/25 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-zinc-500 outline-none"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {['Tümü', ...CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setActiveCat(c)}
              className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                activeCat === c
                  ? 'accent-soft'
                  : 'bg-white/[0.03] text-zinc-400 border-white/[0.06] hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Vault Entries */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const revealed = Boolean(revealedIds[item.id])
          return (
            <div key={item.id} className="glass-card glass-card-hover p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-medium accent-soft border px-2 py-0.5 rounded-md">
                    {item.category}
                  </span>
                  <h3 className="text-base font-medium text-white mt-2">{item.title}</h3>
                  {item.username && (
                    <div className="text-xs text-zinc-400 mt-0.5">{item.username}</div>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => startEdit(item)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06] cursor-pointer"
                    title="Düzenle"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteEntry(item.id)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    title="Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-black/30 border border-white/[0.07] rounded-xl px-3 py-2">
                <span className="flex-1 font-mono text-xs text-zinc-200 truncate">
                  {revealed ? item.secret : '••••••••••••••••'}
                </span>
                <button
                  onClick={() =>
                    setRevealedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  className="p-1 rounded-md text-zinc-400 hover:text-white cursor-pointer"
                  title={revealed ? 'Gizle' : 'Göster'}
                >
                  {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => copyValue(item.id, item.secret)}
                  className="p-1 rounded-md text-zinc-400 hover:text-white cursor-pointer"
                  title="Kopyala"
                >
                  {copiedId === item.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {item.note && <p className="text-xs text-zinc-400">{item.note}</p>}
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="glass-card p-10 text-center text-sm text-zinc-500">
          Kasa boş veya aramana uygun kayıt yok.
        </div>
      )}
    </div>
  )
}
