import { useEffect, useRef } from 'react'
import { hexToRgb } from '../data/appearance'

const MATRIX_CHARS = '01ZEI*+:.<>[]{}#/%='

export default function CanvasBackdrop({
  effect = 'none',
  intensity = 70,
  accentHex = '#6366f1',
  reducedMotion = false,
}) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!effect || effect === 'none' || reducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rgb = hexToRgb(accentHex)
    const alphaScale = Math.max(0.2, Math.min(1, Number(intensity || 70) / 100))

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let rafId = null
    let running = !document.hidden
    let mouse = { x: -9999, y: -9999 }

    let nodes = []
    let stars = []
    let meteors = []
    let drops = []
    let phase = 0

    function initScene() {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      if (effect === 'constellation') {
        const count = Math.min(90, Math.max(32, Math.floor((width * height) / 18000)))
        nodes = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: 1.2 + Math.random() * 1.6,
        }))
      } else if (effect === 'stars') {
        const count = Math.min(160, Math.max(60, Math.floor((width * height) / 11000)))
        stars = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.6 + Math.random() * 1.5,
          twinkle: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.03,
        }))
        meteors = []
      } else if (effect === 'matrix') {
        const fontSize = 15
        const cols = Math.ceil(width / fontSize)
        drops = Array.from({ length: cols }, () => Math.random() * -40)
        ctx.clearRect(0, 0, width, height)
      }
    }

    function drawConstellation() {
      ctx.clearRect(0, 0, width, height)
      const linkDist = 135
      const mouseDist = 175

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        a.x += a.vx
        a.y += a.vy
        if (a.x < 0 || a.x > width) a.vx *= -1
        if (a.y < 0 || a.y > height) a.vy *= -1

        // Draw dot
        ctx.beginPath()
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.55 * alphaScale})`
        ctx.fill()

        // Connect to neighbors
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d = Math.hypot(dx, dy)
          if (d < linkDist) {
            const lineAlpha = (1 - d / linkDist) * 0.24 * alphaScale
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${lineAlpha})`
            ctx.lineWidth = 1
            ctx.stroke()
          }
        }

        // Connect to cursor
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y)
        if (md < mouseDist) {
          const mAlpha = (1 - md / mouseDist) * 0.48 * alphaScale
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(mouse.x, mouse.y)
          ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${mAlpha})`
          ctx.lineWidth = 1.15
          ctx.stroke()
        }
      }
    }

    function drawStars() {
      ctx.clearRect(0, 0, width, height)
      for (const s of stars) {
        s.twinkle += s.speed
        const o = (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(s.twinkle))) * alphaScale
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(244, 244, 250, ${o * 0.75})`
        ctx.fill()
      }

      if (Math.random() < 0.018 * alphaScale && meteors.length < 3) {
        meteors.push({
          x: Math.random() * width * 0.9,
          y: Math.random() * height * 0.35,
          vx: 7 + Math.random() * 5,
          vy: 3.5 + Math.random() * 3,
          life: 1,
          len: 65 + Math.random() * 55,
        })
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]
        m.x += m.vx
        m.y += m.vy
        m.life -= 0.024
        if (m.life <= 0) {
          meteors.splice(i, 1)
          continue
        }
        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.vx * (m.len / 8),
          m.y - m.vy * (m.len / 8)
        )
        grad.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${m.life * alphaScale})`)
        grad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.beginPath()
        ctx.moveTo(m.x, m.y)
        ctx.lineTo(m.x - m.vx * (m.len / 8), m.y - m.vy * (m.len / 8))
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.6
        ctx.stroke()
      }
    }

    function drawMatrix() {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.065)'
      ctx.fillRect(0, 0, width, height)
      const fontSize = 15
      ctx.font = `500 ${fontSize}px "JetBrains Mono", monospace`
      ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.52 * alphaScale})`

      for (let i = 0; i < drops.length; i++) {
        if (Math.random() > 0.4 + alphaScale * 0.45) continue
        const ch = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)]
        const x = i * fontSize
        const y = drops[i] * fontSize
        if (y > 0 && y < height + fontSize) {
          ctx.fillText(ch, x, y)
        }
        if (y > height && Math.random() > 0.965) {
          drops[i] = Math.random() * -12
        } else {
          drops[i] += 0.65
        }
      }
    }

    function drawWaves() {
      ctx.clearRect(0, 0, width, height)
      phase += 0.012
      const layers = 4
      for (let l = 0; l < layers; l++) {
        const yBase = height * (0.42 + l * 0.13)
        const amp = (22 + l * 8) * (0.65 + alphaScale * 0.5)
        const freq = 0.0028 + l * 0.0007
        const speed = phase * (1 + l * 0.25)

        ctx.beginPath()
        for (let x = 0; x <= width; x += 18) {
          const y =
            yBase +
            Math.sin(x * freq + speed) * amp +
            Math.cos(x * freq * 1.7 - speed * 0.7) * (amp * 0.35)
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(0.24 - l * 0.035) * alphaScale})`
        ctx.lineWidth = 1.6
        ctx.stroke()

        // Sparse glowing wave dots
        for (let x = 0; x <= width; x += 72) {
          const y =
            yBase +
            Math.sin(x * freq + speed) * amp +
            Math.cos(x * freq * 1.7 - speed * 0.7) * (amp * 0.35)
          ctx.beginPath()
          ctx.arc(x, y, 2, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(0.42 - l * 0.06) * alphaScale})`
          ctx.fill()
        }
      }
    }

    function loop() {
      if (!running) return
      if (effect === 'constellation') drawConstellation()
      else if (effect === 'stars') drawStars()
      else if (effect === 'matrix') drawMatrix()
      else if (effect === 'waves') drawWaves()
      rafId = requestAnimationFrame(loop)
    }

    function handleResize() {
      initScene()
    }

    function handleMouseMove(e) {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }

    function handleMouseLeave() {
      mouse.x = -9999
      mouse.y = -9999
    }

    function handleVisibility() {
      running = !document.hidden
      if (running) {
        if (rafId) cancelAnimationFrame(rafId)
        rafId = requestAnimationFrame(loop)
      } else if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    initScene()
    if (running) rafId = requestAnimationFrame(loop)

    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [effect, intensity, accentHex, reducedMotion])

  if (!effect || effect === 'none' || reducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  )
}
