import { useState, useEffect, useRef } from 'react'
import { CloudRain, Moon, Volume2, VolumeX, Waves, Wind } from 'lucide-react'

const SOUNDS = [
  { id: 'rain', label: 'Yağmur', icon: CloudRain, filterFreq: 950, type: 'pink' },
  { id: 'wind', label: 'Rüzgar', icon: Wind, filterFreq: 420, type: 'brown' },
  { id: 'waves', label: 'Derin Odak', icon: Waves, filterFreq: 260, type: 'brown' },
  { id: 'night', label: 'Gece', icon: Moon, filterFreq: 180, type: 'pink' },
]

function createNoiseBuffer(ctx, type) {
  const bufferSize = ctx.sampleRate * 3
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const output = buffer.getChannelData(0)

  if (type === 'brown') {
    let lastOut = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      output[i] = (lastOut + 0.02 * white) / 1.02
      lastOut = output[i]
      output[i] *= 3.2
    }
  } else {
    let b0 = 0, b1 = 0, b2 = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.997 * b0 + white * 0.029
      b1 = 0.985 * b1 + white * 0.032
      b2 = 0.950 * b2 + white * 0.048
      output[i] = (b0 + b1 + b2 + white * 0.02) * 1.4
    }
  }
  return buffer
}

export default function AmbientSound() {
  const [activeId, setActiveId] = useState(null)
  const [volume, setVolume] = useState(0.35)
  const audioRef = useRef({ ctx: null, source: null, gain: null })

  function stopSound() {
    const { source, ctx } = audioRef.current
    try {
      source?.stop()
    } catch {
      // ignore
    }
    try {
      ctx?.close()
    } catch {
      // ignore
    }
    audioRef.current = { ctx: null, source: null, gain: null }
    setActiveId(null)
  }

  function toggleSound(sound) {
    if (activeId === sound.id) {
      stopSound()
      return
    }
    stopSound()
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }
    const buffer = createNoiseBuffer(ctx, sound.type)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = sound.filterFreq

    const gain = ctx.createGain()
    const targetVol = Math.max(0.001, volume * 0.45)
    gain.gain.setValueAtTime(0.001, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(targetVol, ctx.currentTime + 0.15)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    source.start()

    audioRef.current = { ctx, source, gain }
    setActiveId(sound.id)
  }

  useEffect(() => {
    if (audioRef.current.gain) {
      audioRef.current.gain.gain.value = volume * 0.45
    }
  }, [volume])

  useEffect(() => {
    return () => stopSound()
  }, [])

  return (
    <section className="glass-card rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            {activeId ? (
              <Volume2 className="w-4 h-4 accent-text" />
            ) : (
              <VolumeX className="w-4 h-4 text-zinc-500" />
            )}
            Odak Ortam Sesleri
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Tarayıcıda üretilen sakin arka plan sesleri.
          </p>
        </div>
        {activeId && (
          <div className="flex items-end gap-0.5 h-5" aria-hidden="true">
            <span className="w-1 h-full rounded-full accent-bg eq-bar-1 origin-bottom" />
            <span className="w-1 h-full rounded-full accent-bg eq-bar-2 origin-bottom" />
            <span className="w-1 h-full rounded-full accent-bg eq-bar-3 origin-bottom" />
            <span className="w-1 h-full rounded-full accent-bg eq-bar-4 origin-bottom" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {SOUNDS.map((sound) => {
          const Icon = sound.icon
          const active = activeId === sound.id
          return (
            <button
              key={sound.id}
              onClick={() => toggleSound(sound)}
              className={`group flex flex-col items-center gap-2 py-3.5 px-3 rounded-xl border transition-all cursor-pointer ${
                active
                  ? 'accent-soft border shadow-md'
                  : 'bg-white/[0.03] border-white/[0.06] text-zinc-400 hover:text-white hover:bg-white/[0.07]'
              }`}
            >
              <Icon className="w-5 h-5 icon-pop" />
              <span className="text-xs font-medium">{sound.label}</span>
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <VolumeX className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="flex-1 cursor-pointer"
          style={{ accentColor: 'var(--accent)' }}
        />
        <Volume2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
      </div>
    </section>
  )
}
