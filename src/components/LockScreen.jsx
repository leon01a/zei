import { useState, useEffect, useCallback, useRef } from 'react'
import { Delete, Lock, Sparkles } from 'lucide-react'

export default function LockScreen({ siteName, expectedPin, onUnlock }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const checkingRef = useRef(false)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const press = useCallback(
    (digit) => {
      if (checkingRef.current) return
      setPin((prev) => {
        if (prev.length >= 4) return prev
        const next = prev + digit
        setError(false)
        if (next.length === 4) {
          checkingRef.current = true
          if (next === expectedPin) {
            timerRef.current = setTimeout(() => {
              checkingRef.current = false
              onUnlock()
            }, 120)
          } else {
            setError(true)
            timerRef.current = setTimeout(() => {
              setPin('')
              checkingRef.current = false
            }, 450)
          }
        }
        return next
      })
    },
    [expectedPin, onUnlock]
  )

  const backspace = useCallback(() => {
    if (checkingRef.current) return
    setError(false)
    setPin((p) => p.slice(0, -1))
  }, [])

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key >= '0' && e.key <= '9') {
        press(e.key)
      } else if (e.key === 'Backspace') {
        backspace()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [press, backspace])

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-card rounded-3xl p-8 w-full max-w-xs flex flex-col items-center text-center animate-fade-up border border-white/10">
        <div className="w-12 h-12 rounded-2xl accent-bg flex items-center justify-center shadow-lg mb-4">
          <Lock className="w-5 h-5" />
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400 mb-1">
          <Sparkles className="w-3.5 h-3.5 accent-text" />
          <span>{siteName || 'zei'}</span>
        </div>
        <h1 className="text-lg font-semibold text-white mb-6">PIN kodunu gir</h1>

        <div className="flex gap-3 mb-2">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`w-3.5 h-3.5 rounded-full border transition-all ${
                error
                  ? 'bg-rose-500 border-rose-400 scale-110'
                  : i < pin.length
                  ? 'accent-bg border-transparent scale-110'
                  : 'border-zinc-600'
              }`}
            />
          ))}
        </div>
        <div className="h-5 text-xs text-rose-400 mb-4">
          {error ? 'Hatalı PIN, tekrar dene.' : ''}
        </div>

        <div className="grid grid-cols-3 gap-2.5 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              onClick={() => press(d)}
              className="h-12 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.06] text-base font-medium text-white transition-colors cursor-pointer"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            onClick={() => press('0')}
            className="h-12 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.06] text-base font-medium text-white transition-colors cursor-pointer"
          >
            0
          </button>
          <button
            onClick={backspace}
            className="h-12 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Sil"
          >
            <Delete className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
