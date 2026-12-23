import { useState } from 'react'
import { Loader2, Lock, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function AuthScreen({ siteName }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim() || !password) return
    setLoading(true)
    setError('')
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (authError) {
        setError('E-posta veya şifre hatalı.')
      }
    } catch {
      setError('Bağlantı hatası. Lütfen tekrar dene.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-card rounded-3xl p-8 w-full max-w-sm animate-fade-up border border-white/10">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl accent-bg flex items-center justify-center shadow-lg mb-4">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400 mb-1">
            <Sparkles className="w-3.5 h-3.5 accent-text" />
            <span>{siteName || 'zei'} • Özel Erişim</span>
          </div>
          <h1 className="text-xl font-semibold text-white">Giriş Yap</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Bu alan yalnızca yetkili hesaba açıktır.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">E-posta</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Şifre</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
          </div>

          {error && (
            <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl accent-bg text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>
      </div>
    </div>
  )
}
