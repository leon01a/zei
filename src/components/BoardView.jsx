import { useState, useEffect, useRef } from 'react'
import {
  Download,
  Eraser,
  GripHorizontal,
  MousePointer2,
  PenLine,
  StickyNote,
  Trash2,
  Undo2,
  X,
} from 'lucide-react'

const LOGICAL_W = 1000
const LOGICAL_H = 600

const BRUSH_COLORS = ['#f4f4f5', '#6366f1', '#10b981', '#f43f5e', '#f59e0b', '#38bdf8']
const BRUSH_SIZES = [2, 4, 8]

const STICKY_THEMES = [
  { id: 'amber', bg: 'rgba(245, 158, 11, 0.16)', border: 'rgba(245, 158, 11, 0.4)', dot: '#f59e0b' },
  { id: 'rose', bg: 'rgba(244, 63, 94, 0.16)', border: 'rgba(244, 63, 94, 0.4)', dot: '#f43f5e' },
  { id: 'indigo', bg: 'rgba(99, 102, 241, 0.18)', border: 'rgba(99, 102, 241, 0.42)', dot: '#6366f1' },
  { id: 'emerald', bg: 'rgba(16, 185, 129, 0.16)', border: 'rgba(16, 185, 129, 0.4)', dot: '#10b981' },
  { id: 'zinc', bg: 'rgba(113, 113, 122, 0.22)', border: 'rgba(161, 161, 170, 0.35)', dot: '#a1a1aa' },
]

function renderStrokes(ctx, strokes, width, height) {
  ctx.clearRect(0, 0, width, height)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  for (const stroke of strokes) {
    const pts = stroke?.points
    if (!pts || pts.length === 0) continue
    ctx.strokeStyle = stroke.color || '#f4f4f5'
    ctx.lineWidth = stroke.size || 4

    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    if (pts.length === 1) {
      ctx.lineTo(pts[0][0] + 0.1, pts[0][1] + 0.1)
    } else {
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i][0] + pts[i + 1][0]) / 2
        const midY = (pts[i][1] + pts[i + 1][1]) / 2
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], midX, midY)
      }
      const last = pts[pts.length - 1]
      ctx.lineTo(last[0], last[1])
    }
    ctx.stroke()
  }
}

export default function BoardView({ board, setBoard }) {
  const safeBoard = {
    strokes: Array.isArray(board?.strokes) ? board.strokes : [],
    stickies: Array.isArray(board?.stickies) ? board.stickies : [],
  }

  const [tool, setTool] = useState('select') // 'select' | 'draw'
  const [color, setColor] = useState(BRUSH_COLORS[0])
  const [brushSize, setBrushSize] = useState(4)
  const [confirmClear, setConfirmClear] = useState(false)
  const [draftStroke, setDraftStroke] = useState(null)

  const boardRef = useRef(null)
  const canvasRef = useRef(null)
  const dragStickyRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const all = draftStroke ? [...safeBoard.strokes, draftStroke] : safeBoard.strokes
    renderStrokes(ctx, all, LOGICAL_W, LOGICAL_H)
  }, [safeBoard.strokes, draftStroke])

  function getLogicalPoint(e) {
    const rect = boardRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return [0, 0]
    const x = ((e.clientX - rect.left) / rect.width) * LOGICAL_W
    const y = ((e.clientY - rect.top) / rect.height) * LOGICAL_H
    return [
      Math.round(Math.max(0, Math.min(LOGICAL_W, x)) * 10) / 10,
      Math.round(Math.max(0, Math.min(LOGICAL_H, y)) * 10) / 10,
    ]
  }

  function handleCanvasPointerDown(e) {
    if (tool !== 'draw') return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const pt = getLogicalPoint(e)
    setDraftStroke({
      id: crypto.randomUUID(),
      color,
      size: brushSize,
      points: [pt],
    })
  }

  function handleCanvasPointerMove(e) {
    if (tool !== 'draw' || !draftStroke) return
    const pt = getLogicalPoint(e)
    const prev = draftStroke.points[draftStroke.points.length - 1]
    if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) < 2.5) return
    setDraftStroke((cur) =>
      cur ? { ...cur, points: [...cur.points, pt] } : null
    )
  }

  function handleCanvasPointerUp() {
    if (!draftStroke) return
    const committed = draftStroke
    setDraftStroke(null)
    setBoard({
      ...safeBoard,
      strokes: [...safeBoard.strokes, committed],
    })
  }

  function addSticky() {
    const offset = (safeBoard.stickies.length % 6) * 24
    const next = {
      id: crypto.randomUUID(),
      x: 120 + offset,
      y: 90 + offset,
      text: '',
      color: STICKY_THEMES[safeBoard.stickies.length % STICKY_THEMES.length].id,
    }
    setTool('select')
    setBoard({ ...safeBoard, stickies: [...safeBoard.stickies, next] })
  }

  function updateStickyText(id, text) {
    setBoard({
      ...safeBoard,
      stickies: safeBoard.stickies.map((s) => (s.id === id ? { ...s, text } : s)),
    })
  }

  function cycleStickyColor(id) {
    setBoard({
      ...safeBoard,
      stickies: safeBoard.stickies.map((s) => {
        if (s.id !== id) return s
        const idx = STICKY_THEMES.findIndex((t) => t.id === s.color)
        return { ...s, color: STICKY_THEMES[(idx + 1) % STICKY_THEMES.length].id }
      }),
    })
  }

  function deleteSticky(id) {
    setBoard({
      ...safeBoard,
      stickies: safeBoard.stickies.filter((s) => s.id !== id),
    })
  }

  function handleStickyDragStart(e, sticky) {
    e.stopPropagation()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const pt = getLogicalPoint(e)
    dragStickyRef.current = {
      id: sticky.id,
      offsetX: pt[0] - sticky.x,
      offsetY: pt[1] - sticky.y,
    }
  }

  function handleStickyDragMove(e) {
    const drag = dragStickyRef.current
    if (!drag) return
    const pt = getLogicalPoint(e)
    const nextX = Math.max(0, Math.min(LOGICAL_W - 180, pt[0] - drag.offsetX))
    const nextY = Math.max(0, Math.min(LOGICAL_H - 120, pt[1] - drag.offsetY))
    setBoard({
      ...safeBoard,
      stickies: safeBoard.stickies.map((s) =>
        s.id === drag.id ? { ...s, x: Math.round(nextX), y: Math.round(nextY) } : s
      ),
    })
  }

  function handleStickyDragEnd() {
    dragStickyRef.current = null
  }

  function handleUndo() {
    if (safeBoard.strokes.length === 0) return
    setBoard({ ...safeBoard, strokes: safeBoard.strokes.slice(0, -1) })
  }

  function handleClearDrawings() {
    setBoard({ ...safeBoard, strokes: [] })
    setConfirmClear(false)
  }

  function handleExportPng() {
    const out = document.createElement('canvas')
    out.width = LOGICAL_W
    out.height = LOGICAL_H
    const ctx = out.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#09090d'
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H)
    renderStrokes(ctx, safeBoard.strokes, LOGICAL_W, LOGICAL_H)

    // Draw sticky notes onto exported PNG
    for (const st of safeBoard.stickies) {
      const theme = STICKY_THEMES.find((t) => t.id === st.color) || STICKY_THEMES[0]
      ctx.fillStyle = theme.bg
      ctx.strokeStyle = theme.border
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(st.x, st.y, 180, 120, 12)
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = '#f4f4f5'
      ctx.font = '14px Inter, sans-serif'
      const lines = (st.text || '').split('\n').slice(0, 5)
      lines.forEach((line, i) => {
        ctx.fillText(line.slice(0, 22), st.x + 12, st.y + 30 + i * 19)
      })
    }

    const url = out.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = 'zei-pano.png'
    a.click()
  }

  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Fikir Panosu</h1>
          <p className="text-sm text-zinc-400">
            Serbest çizim yap, yapışkan not ekle ve istediğin yere sürükle.
          </p>
        </div>
        <button
          onClick={handleExportPng}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-zinc-200 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          PNG İndir
        </button>
      </div>

      {/* Toolbar */}
      <div className="glass-card p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-xl bg-white/[0.04] border border-white/[0.07]">
            <button
              onClick={() => setTool('select')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                tool === 'select' ? 'accent-bg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <MousePointer2 className="w-3.5 h-3.5" />
              Seç / Taşı
            </button>
            <button
              onClick={() => setTool('draw')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                tool === 'draw' ? 'accent-bg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              Çiz
            </button>
          </div>

          <button
            onClick={addSticky}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-zinc-200 cursor-pointer"
          >
            <StickyNote className="w-3.5 h-3.5 accent-text" />
            + Yapışkan Not
          </button>

          {tool === 'draw' && (
            <div className="flex flex-wrap items-center gap-2 pl-2 border-l border-white/[0.08]">
              <div className="flex items-center gap-1">
                {BRUSH_COLORS.map((hex) => (
                  <button
                    key={hex}
                    onClick={() => setColor(hex)}
                    className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                      color === hex ? 'scale-125 border-white' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Renk ${hex}`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1 ml-1">
                {BRUSH_SIZES.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setBrushSize(sz)}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center border cursor-pointer ${
                      brushSize === sz
                        ? 'accent-soft'
                        : 'bg-white/[0.03] border-white/[0.07]'
                    }`}
                    title={`Kalınlık ${sz}px`}
                  >
                    <span
                      className="rounded-full bg-current"
                      style={{ width: sz + 2, height: sz + 2 }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleUndo}
            disabled={safeBoard.strokes.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] disabled:opacity-35 text-xs text-zinc-300 cursor-pointer disabled:cursor-not-allowed"
            title="Son çizimi geri al"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Geri Al
          </button>

          {!confirmClear ? (
            <button
              onClick={() => setConfirmClear(true)}
              disabled={safeBoard.strokes.length === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-rose-500/15 disabled:opacity-35 text-xs text-zinc-300 hover:text-rose-300 cursor-pointer disabled:cursor-not-allowed"
            >
              <Eraser className="w-3.5 h-3.5" />
              Temizle
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                onClick={handleClearDrawings}
                className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/30 text-xs font-medium text-rose-300 cursor-pointer"
              >
                Çizimleri Sil
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="p-1.5 rounded-lg bg-white/[0.05] text-zinc-400 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Board Area */}
      <div
        ref={boardRef}
        className="glass-card relative w-full overflow-hidden select-none"
        style={{
          aspectRatio: `${LOGICAL_W} / ${LOGICAL_H}`,
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <canvas
          ref={canvasRef}
          width={LOGICAL_W}
          height={LOGICAL_H}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          className={`absolute inset-0 w-full h-full ${
            tool === 'draw' ? 'cursor-crosshair touch-none z-20' : 'pointer-events-none z-0'
          }`}
        />

        {/* Sticky Notes */}
        {safeBoard.stickies.map((st) => {
          const theme = STICKY_THEMES.find((t) => t.id === st.color) || STICKY_THEMES[0]
          return (
            <div
              key={st.id}
              className={`absolute w-[170px] sm:w-[190px] rounded-xl border backdrop-blur-md shadow-xl flex flex-col overflow-hidden ${
                tool === 'draw' ? 'pointer-events-none opacity-85 z-10' : 'z-20'
              }`}
              style={{
                left: `${(st.x / LOGICAL_W) * 100}%`,
                top: `${(st.y / LOGICAL_H) * 100}%`,
                backgroundColor: theme.bg,
                borderColor: theme.border,
              }}
            >
              <div
                onPointerDown={(e) => handleStickyDragStart(e, st)}
                onPointerMove={handleStickyDragMove}
                onPointerUp={handleStickyDragEnd}
                onPointerCancel={handleStickyDragEnd}
                className="flex items-center justify-between px-2 py-1.5 bg-black/20 cursor-grab active:cursor-grabbing touch-none"
              >
                <GripHorizontal className="w-3.5 h-3.5 text-zinc-300/70" />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      cycleStickyColor(st.id)
                    }}
                    className="w-3.5 h-3.5 rounded-full border border-white/40 cursor-pointer"
                    style={{ backgroundColor: theme.dot }}
                    title="Rengi değiştir"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteSticky(st.id)
                    }}
                    className="p-0.5 text-zinc-300/70 hover:text-rose-300 cursor-pointer"
                    title="Sil"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <textarea
                rows={4}
                value={st.text}
                onChange={(e) => updateStickyText(st.id, e.target.value)}
                placeholder="Fikrini yaz..."
                className="w-full bg-transparent px-2.5 py-2 text-xs text-white placeholder:text-zinc-300/60 outline-none resize-none leading-relaxed"
              />
            </div>
          )
        })}

        {safeBoard.strokes.length === 0 && safeBoard.stickies.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="text-xs sm:text-sm text-zinc-500 text-center px-6">
              Çizim yapmak için <strong className="text-zinc-300">Çiz</strong> modunu seç veya{' '}
              <strong className="text-zinc-300">+ Yapışkan Not</strong> ekle.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
