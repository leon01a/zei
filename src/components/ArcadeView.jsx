import { useState, useEffect, useRef, useCallback } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gamepad2,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Zap,
} from 'lucide-react'

const GAMES = [
  { id: '2048', label: '2048' },
  { id: 'reaction', label: 'Refleks Testi' },
  { id: 'snake', label: 'Yılan' },
]

// ==================== 2048 HELPERS ====================
function emptyGrid() {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0])
}

function addRandomTile(grid) {
  const empties = []
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) empties.push([r, c])
    }
  }
  if (empties.length === 0) return grid
  const [r, c] = empties[Math.floor(Math.random() * empties.length)]
  const copy = grid.map((row) => [...row])
  copy[r][c] = Math.random() < 0.9 ? 2 : 4
  return copy
}

function init2048() {
  return addRandomTile(addRandomTile(emptyGrid()))
}

function slideRowLeft(row) {
  const nonZero = row.filter((v) => v !== 0)
  const merged = []
  let gained = 0
  for (let i = 0; i < nonZero.length; i++) {
    if (i < nonZero.length - 1 && nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2
      merged.push(val)
      gained += val
      i++
    } else {
      merged.push(nonZero[i])
    }
  }
  while (merged.length < 4) merged.push(0)
  return { row: merged, gained }
}

function rotateGrid(grid) {
  const out = emptyGrid()
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      out[c][3 - r] = grid[r][c]
    }
  }
  return out
}

function move2048(grid, dir) {
  // dir: 'left' | 'down' | 'right' | 'up'
  const rotations = { left: 0, down: 1, right: 2, up: 3 }[dir]
  let g = grid.map((r) => [...r])
  for (let i = 0; i < rotations; i++) g = rotateGrid(g)

  let gained = 0
  let moved = false
  const next = g.map((row) => {
    const res = slideRowLeft(row)
    gained += res.gained
    if (res.row.some((v, idx) => v !== row[idx])) moved = true
    return res.row
  })

  g = next
  for (let i = 0; i < (4 - rotations) % 4; i++) g = rotateGrid(g)
  return { grid: moved ? addRandomTile(g) : grid, gained, moved }
}

function canMove2048(grid) {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) return true
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return true
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return true
    }
  }
  return false
}

function getTileStyle(val) {
  if (val === 0) return 'bg-white/[0.04] border-white/[0.05] text-transparent'
  if (val <= 4) return 'bg-white/[0.1] border-white/[0.14] text-white'
  if (val <= 16) return 'accent-soft border'
  if (val <= 64) return 'accent-bg border-transparent shadow-md'
  if (val <= 256) return 'bg-amber-500/80 border-amber-300/40 text-zinc-950 shadow-lg'
  if (val <= 1024) return 'bg-rose-500/85 border-rose-300/50 text-white shadow-lg'
  return 'bg-emerald-400 border-emerald-200 text-zinc-950 shadow-xl'
}

function Game2048({ best, onNewBest }) {
  const [grid, setGrid] = useState(() => init2048())
  const [score, setScore] = useState(0)
  const [won, setWon] = useState(false)
  const [keepPlaying, setKeepPlaying] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const touchRef = useRef(null)

  const handleMove = useCallback(
    (dir) => {
      if (gameOver || (won && !keepPlaying)) return
      setGrid((prev) => {
        const res = move2048(prev, dir)
        if (!res.moved) return prev
        setScore((s) => {
          const next = s + res.gained
          if (next > best) onNewBest(next)
          return next
        })
        if (!keepPlaying && res.grid.some((r) => r.includes(2048))) {
          setWon(true)
        }
        if (!canMove2048(res.grid)) setGameOver(true)
        return res.grid
      })
    },
    [best, gameOver, keepPlaying, onNewBest, won]
  )

  useEffect(() => {
    function onKeyDown(e) {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const map = {
        ArrowLeft: 'left',
        a: 'left',
        A: 'left',
        ArrowRight: 'right',
        d: 'right',
        D: 'right',
        ArrowUp: 'up',
        w: 'up',
        W: 'up',
        ArrowDown: 'down',
        s: 'down',
        S: 'down',
      }
      const dir = map[e.key]
      if (dir) {
        e.preventDefault()
        handleMove(dir)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleMove])

  function restart() {
    setGrid(init2048())
    setScore(0)
    setWon(false)
    setKeepPlaying(false)
    setGameOver(false)
  }

  return (
    <div className="glass-card p-5 sm:p-6 flex flex-col items-center gap-5 max-w-md mx-auto">
      <div className="w-full flex items-center justify-between gap-3">
        <div className="flex gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-center">
            <div className="text-[10px] uppercase text-zinc-400">Skor</div>
            <div className="font-mono text-base font-semibold text-white tabular-nums">
              {score}
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl accent-soft border text-center">
            <div className="text-[10px] uppercase opacity-80">Rekor</div>
            <div className="font-mono text-base font-semibold tabular-nums">{best}</div>
          </div>
        </div>
        <button
          onClick={restart}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs font-medium text-zinc-200 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Yeniden
        </button>
      </div>

      <div
        className="relative grid grid-cols-4 gap-2.5 p-2.5 rounded-2xl bg-black/35 border border-white/[0.08] w-full aspect-square touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0]
          touchRef.current = { x: t.clientX, y: t.clientY }
        }}
        onTouchEnd={(e) => {
          if (!touchRef.current) return
          const t = e.changedTouches[0]
          const dx = t.clientX - touchRef.current.x
          const dy = t.clientY - touchRef.current.y
          touchRef.current = null
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
          if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? 'right' : 'left')
          else handleMove(dy > 0 ? 'down' : 'up')
        }}
      >
        {grid.flat().map((val, idx) => (
          <div
            key={idx}
            className={`rounded-xl border flex items-center justify-center font-mono font-bold transition-all duration-150 ${getTileStyle(
              val
            )} ${val >= 1024 ? 'text-xl sm:text-2xl' : val >= 128 ? 'text-2xl' : 'text-2xl sm:text-3xl'}`}
          >
            {val || ''}
          </div>
        ))}

        {won && !keepPlaying && (
          <div className="absolute inset-0 rounded-2xl bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-4 text-center">
            <Trophy className="w-8 h-8 text-amber-400" />
            <div className="text-lg font-semibold text-white">2048&apos;e ulaştın!</div>
            <div className="flex gap-2">
              <button
                onClick={() => setKeepPlaying(true)}
                className="px-4 py-2 rounded-xl accent-bg text-xs font-semibold cursor-pointer"
              >
                Devam Et
              </button>
              <button
                onClick={restart}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-medium text-white cursor-pointer"
              >
                Yeni Oyun
              </button>
            </div>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 rounded-2xl bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-4 text-center">
            <div className="text-lg font-semibold text-white">Oyun Bitti</div>
            <div className="text-xs text-zinc-400">Skorun: {score}</div>
            <button
              onClick={restart}
              className="px-5 py-2 rounded-xl accent-bg text-xs font-semibold cursor-pointer"
            >
              Tekrar Oyna
            </button>
          </div>
        )}
      </div>

      <p className="text-[11px] text-zinc-500 text-center">
        Ok tuşları, WASD veya mobilde kaydırarak oyna.
      </p>
    </div>
  )
}

// ==================== REACTION TEST ====================
function ReactionGame({ best, onNewBest }) {
  const [phase, setPhase] = useState('idle') // idle | waiting | ready | tooEarly | result
  const [lastMs, setLastMs] = useState(null)
  const [history, setHistory] = useState([])
  const startRef = useRef(0)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  function startTest() {
    if (timerRef.current) clearTimeout(timerRef.current)
    setPhase('waiting')
    const delay = 1500 + Math.random() * 2700
    timerRef.current = setTimeout(() => {
      startRef.current = performance.now()
      setPhase('ready')
    }, delay)
  }

  function handlePadClick() {
    if (phase === 'idle' || phase === 'tooEarly' || phase === 'result') {
      startTest()
      return
    }
    if (phase === 'waiting') {
      if (timerRef.current) clearTimeout(timerRef.current)
      setPhase('tooEarly')
      return
    }
    if (phase === 'ready') {
      const ms = Math.max(1, Math.round(performance.now() - startRef.current))
      setLastMs(ms)
      setHistory((prev) => [ms, ...prev].slice(0, 5))
      if (best == null || ms < best) onNewBest(ms)
      setPhase('result')
    }
  }

  function getRating(ms) {
    if (ms < 190) return 'Şimşek gibi!'
    if (ms < 240) return 'Çok hızlı!'
    if (ms < 300) return 'Gayet iyi'
    return 'Biraz daha pratik!'
  }

  const avg = history.length
    ? Math.round(history.reduce((a, b) => a + b, 0) / history.length)
    : null

  const padStyle = {
    idle: 'bg-white/[0.04] border-white/[0.1]',
    waiting: 'bg-rose-500/20 border-rose-400/40',
    ready: 'bg-emerald-500 border-emerald-300 text-emerald-950 shadow-2xl shadow-emerald-500/30',
    tooEarly: 'bg-amber-500/20 border-amber-400/40',
    result: 'accent-soft border',
  }[phase]

  return (
    <div className="glass-card p-5 sm:p-6 space-y-5 max-w-lg mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2">
          <div className="px-3 py-1.5 rounded-xl accent-soft border text-center">
            <div className="text-[10px] uppercase opacity-80">En İyi</div>
            <div className="font-mono text-base font-semibold tabular-nums">
              {best != null ? `${best} ms` : '—'}
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-center">
            <div className="text-[10px] uppercase text-zinc-400">Ortalama</div>
            <div className="font-mono text-base font-semibold text-white tabular-nums">
              {avg != null ? `${avg} ms` : '—'}
            </div>
          </div>
        </div>
        <Zap className="w-5 h-5 accent-text" />
      </div>

      <button
        onClick={handlePadClick}
        className={`w-full h-56 sm:h-64 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer select-none ${padStyle}`}
      >
        {phase === 'idle' && (
          <>
            <span className="text-xl font-semibold text-white">Başlamak için tıkla</span>
            <span className="text-xs text-zinc-400">Ekran yeşile dönünce hemen bas.</span>
          </>
        )}
        {phase === 'waiting' && (
          <>
            <span className="text-2xl font-semibold text-rose-200">Bekle...</span>
            <span className="text-xs text-rose-200/70">Yeşil olunca tıkla</span>
          </>
        )}
        {phase === 'ready' && (
          <span className="text-3xl font-bold tracking-tight">ŞİMDİ TIKLA!</span>
        )}
        {phase === 'tooEarly' && (
          <>
            <span className="text-xl font-semibold text-amber-200">Çok erken!</span>
            <span className="text-xs text-amber-200/80">Tekrar denemek için tıkla</span>
          </>
        )}
        {phase === 'result' && (
          <>
            <span className="font-mono text-5xl font-bold text-white tabular-nums">
              {lastMs} ms
            </span>
            <span className="text-sm font-medium">{getRating(lastMs)}</span>
            <span className="text-xs opacity-75 mt-1">Tekrar denemek için tıkla</span>
          </>
        )}
      </button>

      {history.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-zinc-500">Son denemeler:</span>
          {history.map((ms, i) => (
            <span
              key={i}
              className="font-mono text-xs px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-300"
            >
              {ms}ms
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

// ==================== SNAKE ====================
const GRID_SIZE = 20

function SnakeGame({ best, onNewBest }) {
  const [speedMode, setSpeedMode] = useState('normal') // normal | fast
  const [score, setScore] = useState(0)
  const [running, setRunning] = useState(false)
  const [gameOver, setGameOver] = useState(false)

  const canvasRef = useRef(null)
  const stateRef = useRef({
    snake: [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ],
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    food: { x: 15, y: 10 },
    score: 0,
  })

  const drawSnake = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const size = canvas.width
    const cell = size / GRID_SIZE

    const accent = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent')
      .trim() || '#6366f1'

    ctx.fillStyle = '#09090d'
    ctx.fillRect(0, 0, size, size)

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.035)'
    ctx.lineWidth = 1
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath()
      ctx.moveTo(i * cell, 0)
      ctx.lineTo(i * cell, size)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * cell)
      ctx.lineTo(size, i * cell)
      ctx.stroke()
    }

    const { snake, food } = stateRef.current
    // Food
    ctx.fillStyle = '#f43f5e'
    ctx.beginPath()
    ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell * 0.36, 0, Math.PI * 2)
    ctx.fill()

    // Snake
    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? accent : 'rgba(244, 244, 245, 0.85)'
      const pad = idx === 0 ? 1.5 : 2.2
      ctx.beginPath()
      ctx.roundRect(seg.x * cell + pad, seg.y * cell + pad, cell - pad * 2, cell - pad * 2, 4)
      ctx.fill()
    })
  }, [])

  function spawnFood(snake) {
    let candidate
    let guard = 0
    do {
      candidate = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      }
      guard++
    } while (snake.some((s) => s.x === candidate.x && s.y === candidate.y) && guard < 400)
    return candidate
  }

  function resetGame(autoStart = false) {
    const startSnake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ]
    stateRef.current = {
      snake: startSnake,
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      food: spawnFood(startSnake),
      score: 0,
    }
    setScore(0)
    setGameOver(false)
    setRunning(autoStart)
    drawSnake()
  }

  function setDirection(dx, dy) {
    const { dir } = stateRef.current
    if (dx === -dir.x && dy === -dir.y) return
    stateRef.current.nextDir = { x: dx, y: dy }
  }

  useEffect(() => {
    drawSnake()
  }, [drawSnake])

  useEffect(() => {
    if (!running || gameOver) return
    const ms = speedMode === 'fast' ? 85 : 135
    const id = setInterval(() => {
      const st = stateRef.current
      st.dir = st.nextDir
      const head = {
        x: st.snake[0].x + st.dir.x,
        y: st.snake[0].y + st.dir.y,
      }
      if (
        head.x < 0 ||
        head.x >= GRID_SIZE ||
        head.y < 0 ||
        head.y >= GRID_SIZE ||
        st.snake.some((seg) => seg.x === head.x && seg.y === head.y)
      ) {
        setRunning(false)
        setGameOver(true)
        return
      }
      const nextSnake = [head, ...st.snake]
      if (head.x === st.food.x && head.y === st.food.y) {
        st.score += 10
        setScore(st.score)
        if (st.score > best) onNewBest(st.score)
        st.food = spawnFood(nextSnake)
      } else {
        nextSnake.pop()
      }
      st.snake = nextSnake
      drawSnake()
    }, ms)
    return () => clearInterval(id)
  }, [running, gameOver, speedMode, best, onNewBest, drawSnake])

  useEffect(() => {
    function onKeyDown(e) {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === ' ') {
        e.preventDefault()
        if (gameOver) resetGame(true)
        else setRunning((r) => !r)
        return
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault()
        setDirection(0, -1)
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault()
        setDirection(0, 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault()
        setDirection(-1, 0)
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault()
        setDirection(1, 0)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [gameOver])

  return (
    <div className="glass-card p-5 sm:p-6 flex flex-col items-center gap-4 max-w-md mx-auto">
      <div className="w-full flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-center">
            <div className="text-[10px] uppercase text-zinc-400">Skor</div>
            <div className="font-mono text-base font-semibold text-white tabular-nums">
              {score}
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl accent-soft border text-center">
            <div className="text-[10px] uppercase opacity-80">Rekor</div>
            <div className="font-mono text-base font-semibold tabular-nums">{best}</div>
          </div>
        </div>
        <div className="inline-flex p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.07]">
          <button
            onClick={() => setSpeedMode('normal')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
              speedMode === 'normal' ? 'accent-bg' : 'text-zinc-400'
            }`}
          >
            Normal
          </button>
          <button
            onClick={() => setSpeedMode('fast')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
              speedMode === 'fast' ? 'accent-bg' : 'text-zinc-400'
            }`}
          >
            Hızlı
          </button>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-white/[0.1] w-full max-w-[360px]">
        <canvas ref={canvasRef} width={360} height={360} className="w-full h-auto block" />
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
            <div className="text-lg font-semibold text-white">Çarptın!</div>
            <div className="text-xs text-zinc-400">Skorun: {score}</div>
            <button
              onClick={() => resetGame(true)}
              className="px-5 py-2 rounded-xl accent-bg text-xs font-semibold cursor-pointer"
            >
              Tekrar Oyna
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => (gameOver ? resetGame(true) : setRunning((r) => !r))}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl accent-bg text-xs font-semibold cursor-pointer"
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? 'Duraklat' : 'Başlat'}
        </button>
        <button
          onClick={() => resetGame(false)}
          className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 cursor-pointer"
          title="Sıfırla"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile D-Pad */}
      <div className="grid grid-cols-3 gap-1.5 sm:hidden">
        <div />
        <button
          onClick={() => setDirection(0, -1)}
          className="w-11 h-11 rounded-xl bg-white/[0.07] border border-white/[0.1] flex items-center justify-center text-white active:bg-white/20"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <div />
        <button
          onClick={() => setDirection(-1, 0)}
          className="w-11 h-11 rounded-xl bg-white/[0.07] border border-white/[0.1] flex items-center justify-center text-white active:bg-white/20"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => setDirection(0, 1)}
          className="w-11 h-11 rounded-xl bg-white/[0.07] border border-white/[0.1] flex items-center justify-center text-white active:bg-white/20"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
        <button
          onClick={() => setDirection(1, 0)}
          className="w-11 h-11 rounded-xl bg-white/[0.07] border border-white/[0.1] flex items-center justify-center text-white active:bg-white/20"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <p className="text-[11px] text-zinc-500 text-center">
        Ok tuşları / WASD ile yönlendir, Space ile başlat/duraklat.
      </p>
    </div>
  )
}

// ==================== MAIN ARCADE VIEW ====================
export default function ArcadeView({ scores, setScores }) {
  const safeScores = {
    g2048: scores?.g2048 || 0,
    reactionBest: scores?.reactionBest ?? null,
    snake: scores?.snake || 0,
  }
  const [activeGame, setActiveGame] = useState('2048')

  const badgeText = {
    '2048': `Rekor: ${safeScores.g2048}`,
    reaction: safeScores.reactionBest != null ? `${safeScores.reactionBest} ms` : '—',
    snake: `Rekor: ${safeScores.snake}`,
  }

  return (
    <div className="density-gap animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
            <Gamepad2 className="w-6 h-6 accent-text" />
            Oyun Köşesi
          </h1>
          <p className="text-sm text-zinc-400">
            Seçili tema renginle oynanan mini oyunlar — rekorların bulutta saklanır.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {GAMES.map((g) => {
          const active = activeGame === g.id
          return (
            <button
              key={g.id}
              onClick={() => setActiveGame(g.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                active
                  ? 'accent-soft'
                  : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <span>{g.label}</span>
              <span className="font-mono text-[10px] opacity-80 bg-black/25 px-1.5 py-0.5 rounded">
                {badgeText[g.id]}
              </span>
            </button>
          )
        })}
      </div>

      {activeGame === '2048' && (
        <Game2048
          best={safeScores.g2048}
          onNewBest={(v) => setScores((prev) => ({ ...(prev || {}), g2048: v }))}
        />
      )}
      {activeGame === 'reaction' && (
        <ReactionGame
          best={safeScores.reactionBest}
          onNewBest={(v) => setScores((prev) => ({ ...(prev || {}), reactionBest: v }))}
        />
      )}
      {activeGame === 'snake' && (
        <SnakeGame
          best={safeScores.snake}
          onNewBest={(v) => setScores((prev) => ({ ...(prev || {}), snake: v }))}
        />
      )}
    </div>
  )
}
