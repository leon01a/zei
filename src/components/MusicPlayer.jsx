import { useState, useEffect } from 'react'
import { Music, Pencil, Trash2, X } from 'lucide-react'

const PRESETS = [
  {
    label: 'Lofi Girl (YouTube)',
    url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
  },
  {
    label: 'Deep Focus (Spotify)',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ',
  },
]

function parseMusicEmbed(rawUrl) {
  const input = (rawUrl || '').trim()
  if (!input) return null

  let url
  try {
    url = new URL(input)
  } catch {
    return null
  }

  const host = url.hostname.replace(/^www\./, '').toLowerCase()

  // Spotify
  if (host === 'open.spotify.com') {
    const match = url.pathname.match(/\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/i)
    if (match) {
      const type = match[1].toLowerCase()
      const id = match[2]
      return {
        provider: 'Spotify',
        embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`,
        height: type === 'track' || type === 'episode' ? 152 : 352,
      }
    }
  }

  // YouTube / YouTube Music / youtu.be
  if (host === 'youtu.be') {
    const videoId = url.pathname.replace(/^\//, '').split('/')[0]
    if (videoId) {
      return {
        provider: 'YouTube',
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        height: 220,
      }
    }
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
    const listId = url.searchParams.get('list')
    if (url.pathname.startsWith('/playlist') && listId) {
      return {
        provider: 'YouTube',
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}`,
        height: 220,
      }
    }
    const videoId = url.searchParams.get('v')
    if (videoId) {
      return {
        provider: 'YouTube',
        embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`,
        height: 220,
      }
    }
    const embedMatch = url.pathname.match(/^\/embed\/([A-Za-z0-9_-]+)/)
    if (embedMatch) {
      return {
        provider: 'YouTube',
        embedUrl: `https://www.youtube.com/embed/${embedMatch[1]}`,
        height: 220,
      }
    }
  }

  return null
}

export default function MusicPlayer({ musicUrl = '', onChangeMusicUrl }) {
  const [draft, setDraft] = useState(musicUrl)
  const [isEditing, setIsEditing] = useState(!musicUrl)
  const [error, setError] = useState('')

  useEffect(() => {
    setDraft(musicUrl)
    if (!musicUrl) setIsEditing(true)
  }, [musicUrl])

  const embed = parseMusicEmbed(musicUrl)

  function handleSave(e) {
    e.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) {
      onChangeMusicUrl?.('')
      setError('')
      return
    }
    const parsed = parseMusicEmbed(trimmed)
    if (!parsed) {
      setError('Geçerli bir Spotify veya YouTube bağlantısı yapıştır.')
      return
    }
    setError('')
    onChangeMusicUrl?.(trimmed)
    setIsEditing(false)
  }

  function applyPreset(url) {
    setDraft(url)
    setError('')
    onChangeMusicUrl?.(url)
    setIsEditing(false)
  }

  function handleClear() {
    setDraft('')
    setError('')
    onChangeMusicUrl?.('')
    setIsEditing(true)
  }

  return (
    <section className="glass-card rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Music className="w-4 h-4 accent-text icon-pop" />
            Müzik Kutusu
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {embed
              ? `${embed.provider} oynatıcısı hazır.`
              : 'Favori Spotify veya YouTube çalma listeni göm.'}
          </p>
        </div>

        {embed && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setIsEditing((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.07] text-[11px] font-medium text-zinc-300 transition-colors cursor-pointer"
            >
              {isEditing ? <X className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
              {isEditing ? 'Vazgeç' : 'Değiştir'}
            </button>
            <button
              onClick={handleClear}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              title="Temizle"
              aria-label="Müzik bağlantısını temizle"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {(!embed || isEditing) && (
        <div className="space-y-3">
          <form onSubmit={handleSave} className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value)
                if (error) setError('')
              }}
              placeholder="https://open.spotify.com/playlist/... veya https://youtube.com/watch?v=..."
              className="flex-1 bg-white/[0.04] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl accent-bg text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shrink-0"
            >
              Kaydet
            </button>
          </form>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          {!embed && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-[11px] text-zinc-500">Hızlı seç:</span>
              {PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => applyPreset(preset.url)}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-xs text-zinc-300 transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {embed && (
        <div className="rounded-xl overflow-hidden bg-black/30 border border-white/[0.06]">
          <iframe
            src={embed.embedUrl}
            title={`${embed.provider} oynatıcı`}
            height={embed.height}
            className="w-full border-0 rounded-xl"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      )}
    </section>
  )
}
