import { useEffect, useRef } from 'react'
import type { SpectralPalette } from '../types/atlas'

export const DEFAULT_COSMOS_PALETTE: SpectralPalette = {
  p: [106, 130, 255],
  s: [45, 212, 191],
  a: [216, 118, 255],
}

interface CosmosCanvasProps {
  targetPalette: SpectralPalette
  rippleSeed: number
  paused?: boolean
}

interface DeepStar {
  x: number
  y: number
  r: number
  phase: number
  speed: number
  depth: number
  tint: number
}

interface FlowParticle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  hueMix: number
  alpha: number
  life: number
}

interface Meteor {
  x: number
  y: number
  vx: number
  vy: number
  len: number
  life: number
  decay: number
}

interface Ripple {
  x: number
  y: number
  r: number
  maxR: number
  alpha: number
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const rgb = (c: [number, number, number], a: number) =>
  `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${a})`

/**
 * Full-viewport 60fps Generative Cosmic Art Engine.
 * Supports desktop mouse gravity + iPad / Foldable / Phone touch ripples & drag swirls.
 */
export function CosmosCanvas({
  targetPalette,
  rippleSeed,
  paused = false,
}: CosmosCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const paletteRef = useRef<SpectralPalette>(targetPalette)
  const ripplesRef = useRef<Ripple[]>([])
  const sizeRef = useRef({ w: 0, h: 0 })

  useEffect(() => {
    paletteRef.current = targetPalette
  }, [targetPalette])

  useEffect(() => {
    if (rippleSeed > 0 && sizeRef.current.w > 0) {
      const { w, h } = sizeRef.current
      ripplesRef.current.push({
        x: w * 0.5,
        y: h * 0.47,
        r: 20,
        maxR: Math.max(w, h) * 0.52,
        alpha: 0.36,
      })
    }
  }, [rippleSeed])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || paused) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let time = 0
    let nextMeteorAt = 1.6
    let animId = 0

    const currentRGB: SpectralPalette = {
      p: [...paletteRef.current.p] as [number, number, number],
      s: [...paletteRef.current.s] as [number, number, number],
      a: [...paletteRef.current.a] as [number, number, number],
    }

    const pointer = {
      x: -9999,
      y: -9999,
      tx: -9999,
      ty: -9999,
      active: false,
    }

    let deepStars: DeepStar[] = []
    let flowParticles: FlowParticle[] = []
    const meteors: Meteor[] = []

    const initFields = () => {
      const area = width * height
      const starCount = Math.min(240, Math.max(85, Math.floor(area / 6200)))
      const dustCount = Math.min(200, Math.max(80, Math.floor(area / 6800)))

      deepStars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.45 + 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 1.4,
        depth: 0.2 + Math.random() * 0.8,
        tint: Math.random(),
      }))

      flowParticles = Array.from({ length: dustCount }, () => {
        const angle = Math.random() * Math.PI * 2
        const dist = (0.07 + Math.random() * 0.48) * Math.min(width, height)
        return {
          x: width * 0.5 + Math.cos(angle) * dist * 1.4,
          y: height * 0.47 + Math.sin(angle) * dist,
          vx: 0,
          vy: 0,
          r: Math.random() * 1.9 + 0.55,
          hueMix: Math.random(),
          alpha: 0.35 + Math.random() * 0.65,
          life: Math.random() * 260 + 160,
        }
      })
    }

    const resize = () => {
      const parent = canvas.parentElement
      const rect = parent
        ? parent.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight }
      width = rect.width
      height = rect.height
      sizeRef.current = { w: width, h: height }
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initFields()
    }

    const spawnMeteor = () => {
      const sx = width * (0.12 + Math.random() * 0.78)
      const sy = height * (0.03 + Math.random() * 0.28)
      const angle = Math.PI * (0.16 + Math.random() * 0.16)
      const speed = 7.5 + Math.random() * 5.5
      meteors.push({
        x: sx,
        y: sy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 95 + Math.random() * 80,
        life: 1,
        decay: 0.012 + Math.random() * 0.01,
      })
    }

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect()
      pointer.tx = clientX - rect.left
      pointer.ty = clientY - rect.top
      if (!pointer.active) {
        pointer.x = pointer.tx
        pointer.y = pointer.ty
        pointer.active = true
      }
    }

    const onMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY)
    const onMouseLeave = () => {
      pointer.active = false
    }
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const t = e.touches[0]
        updatePointer(t.clientX, t.clientY)
        const rect = canvas.getBoundingClientRect()
        ripplesRef.current.push({
          x: t.clientX - rect.left,
          y: t.clientY - rect.top,
          r: 12,
          maxR: Math.min(width, height) * 0.34,
          alpha: 0.34,
        })
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY)
      }
    }
    const onTouchEnd = () => {
      pointer.active = false
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mouseleave', onMouseLeave)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('resize', resize)

    const drawNebula = (cx: number, cy: number) => {
      const scale = Math.max(width, height)

      // Deep galactic diagonal mist
      const galaxyGrad = ctx.createLinearGradient(0, height * 0.85, width, height * 0.1)
      galaxyGrad.addColorStop(0, rgb(currentRGB.p, 0.04))
      galaxyGrad.addColorStop(0.45, rgb(currentRGB.s, 0.08))
      galaxyGrad.addColorStop(0.7, rgb(currentRGB.a, 0.06))
      galaxyGrad.addColorStop(1, 'rgba(5, 6, 10, 0)')
      ctx.fillStyle = galaxyGrad
      ctx.fillRect(0, 0, width, height)

      ctx.save()
      ctx.globalCompositeOperation = 'lighter'

      const clouds: Array<{
        x: number
        y: number
        r: number
        c: [number, number, number]
        a: number
      }> = [
        {
          x: cx + Math.sin(time * 0.22) * width * 0.17,
          y: cy - height * 0.06 + Math.cos(time * 0.18) * height * 0.09,
          r: scale * 0.45,
          c: currentRGB.p,
          a: 0.24,
        },
        {
          x: cx - Math.cos(time * 0.19) * width * 0.22,
          y: cy + height * 0.1 + Math.sin(time * 0.17) * height * 0.1,
          r: scale * 0.39,
          c: currentRGB.s,
          a: 0.21,
        },
        {
          x: cx + Math.sin(time * 0.14 + 2.3) * width * 0.23,
          y: cy - height * 0.13 + Math.cos(time * 0.23 + 1.2) * height * 0.11,
          r: scale * 0.31,
          c: currentRGB.a,
          a: 0.18,
        },
        {
          x: cx,
          y: cy - height * 0.02,
          r: Math.min(width, height) * (0.25 + 0.03 * Math.sin(time * 0.78)),
          c: currentRGB.a,
          a: 0.15,
        },
      ]

      for (const cl of clouds) {
        const g = ctx.createRadialGradient(cl.x, cl.y, 0, cl.x, cl.y, cl.r)
        g.addColorStop(0, rgb(cl.c, cl.a))
        g.addColorStop(0.42, rgb(cl.c, cl.a * 0.32))
        g.addColorStop(1, rgb(cl.c, 0))
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Silky flowing aurora ribbons (soft cosmic veils)
      for (let r = 0; r < 3; r++) {
        ctx.beginPath()
        const yBase = cy - height * 0.08 + r * 44
        for (let x = -24; x <= width + 24; x += 28) {
          const w1 = Math.sin(x * 0.0029 + time * (0.4 + r * 0.11) + r * 1.9) * 56
          const w2 = Math.cos(x * 0.0062 - time * 0.27 + r) * 22
          const y = yBase + w1 + w2
          if (x === -24) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        const col = r === 0 ? currentRGB.p : r === 1 ? currentRGB.s : currentRGB.a
        ctx.strokeStyle = rgb(col, 0.15)
        ctx.lineWidth = 26 - r * 5
        ctx.filter = 'blur(22px)'
        ctx.stroke()
      }
      ctx.filter = 'none'
      ctx.restore()
    }

    const drawAstrolabe = (cx: number, cy: number) => {
      const minDim = Math.min(width, height)
      const orbits = [
        {
          rx: minDim * 0.34,
          ry: minDim * 0.135,
          rot: -0.31 + Math.sin(time * 0.11) * 0.04,
          speed: 0.3,
          phase: 0.6,
          col: currentRGB.p,
        },
        {
          rx: minDim * 0.47,
          ry: minDim * 0.195,
          rot: 0.25 + Math.cos(time * 0.09) * 0.04,
          speed: -0.2,
          phase: 2.7,
          col: currentRGB.s,
        },
        {
          rx: minDim * 0.6,
          ry: minDim * 0.255,
          rot: -0.1,
          speed: 0.13,
          phase: 4.9,
          col: currentRGB.a,
        },
      ]

      ctx.save()
      ctx.translate(cx, cy - height * 0.02)

      for (const o of orbits) {
        ctx.save()
        ctx.rotate(o.rot)

        // Hairline celestial orbit path
        ctx.beginPath()
        ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2)
        ctx.strokeStyle = rgb(o.col, 0.16)
        ctx.lineWidth = 1
        ctx.stroke()

        // Gliding comet pulse node + luminous arc wake
        const theta = time * o.speed + o.phase
        const nx = Math.cos(theta) * o.rx
        const ny = Math.sin(theta) * o.ry

        ctx.beginPath()
        const wakeDir = o.speed > 0 ? -1 : 1
        ctx.ellipse(0, 0, o.rx, o.ry, 0, theta, theta + wakeDir * 0.56, o.speed > 0)
        ctx.strokeStyle = rgb(o.col, 0.72)
        ctx.lineWidth = 1.65
        ctx.stroke()

        const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, 16)
        ng.addColorStop(0, 'rgba(255, 255, 255, 0.96)')
        ng.addColorStop(0.28, rgb(o.col, 0.65))
        ng.addColorStop(1, rgb(o.col, 0))
        ctx.fillStyle = ng
        ctx.beginPath()
        ctx.arc(nx, ny, 16, 0, Math.PI * 2)
        ctx.fill()

        ctx.restore()
      }
      ctx.restore()
    }

    const drawDeepStars = () => {
      const px = pointer.active ? (pointer.x - width * 0.5) * 0.022 : 0
      const py = pointer.active ? (pointer.y - height * 0.5) * 0.022 : 0

      for (const s of deepStars) {
        const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase))
        const sx = (s.x - px * s.depth + width) % width
        const sy = (s.y - py * s.depth + height) % height
        ctx.fillStyle =
          s.tint > 0.8
            ? rgb(currentRGB.s, twinkle * 0.78)
            : `rgba(241, 246, 255, ${twinkle * 0.74})`
        ctx.beginPath()
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const drawFlowParticles = (cx: number, cy: number) => {
      const nearPointer: Array<{ p: FlowParticle; d: number }> = []
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'

      for (const p of flowParticles) {
        const dxC = p.x - cx
        const dyC = p.y - (cy - height * 0.02)
        const distC = Math.hypot(dxC, dyC) + 0.001
        const tanX = -dyC / distC
        const tanY = dxC / distC

        const fieldAngle =
          Math.sin(p.x * 0.004 + time * 0.32) *
          Math.cos(p.y * 0.004 - time * 0.26) *
          Math.PI *
          2
        let ax = Math.cos(fieldAngle) * 0.036 + tanX * 0.056
        let ay = Math.sin(fieldAngle) * 0.036 + tanY * 0.056

        if (pointer.active) {
          const mdx = pointer.x - p.x
          const mdy = pointer.y - p.y
          const mDist = Math.hypot(mdx, mdy)
          if (mDist < 190 && mDist > 8) {
            const pull = (1 - mDist / 190) * 0.16
            ax += (mdx / mDist) * pull * 0.5 - (mdy / mDist) * pull * 0.9
            ay += (mdy / mDist) * pull * 0.5 + (mdx / mDist) * pull * 0.9
            nearPointer.push({ p, d: mDist })
          }
        }

        p.vx = (p.vx + ax) * 0.962
        p.vy = (p.vy + ay) * 0.962
        const prevX = p.x
        const prevY = p.y
        p.x += p.vx
        p.y += p.vy
        p.life -= 1

        if (
          p.x < -30 ||
          p.x > width + 30 ||
          p.y < -30 ||
          p.y > height + 30 ||
          p.life <= 0
        ) {
          const a = Math.random() * Math.PI * 2
          const rad = (0.08 + Math.random() * 0.46) * Math.min(width, height)
          p.x = cx + Math.cos(a) * rad * 1.38
          p.y = cy + Math.sin(a) * rad
          p.vx = 0
          p.vy = 0
          p.life = 180 + Math.random() * 240
          continue
        }

        const col =
          p.hueMix < 0.44
            ? currentRGB.p
            : p.hueMix < 0.8
              ? currentRGB.s
              : currentRGB.a
        const alpha = p.alpha * 0.86

        ctx.beginPath()
        ctx.moveTo(prevX, prevY)
        ctx.lineTo(p.x + p.vx * 2.5, p.y + p.vy * 2.5)
        ctx.strokeStyle = rgb(col, alpha * 0.65)
        ctx.lineWidth = p.r * 0.92
        ctx.stroke()

        ctx.fillStyle = rgb(col, alpha)
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Delicate starlight filaments ONLY near cursor / finger
      nearPointer.sort((a, b) => a.d - b.d)
      const sub = nearPointer.slice(0, 14)
      for (let i = 0; i < sub.length; i++) {
        for (let j = i + 1; j < sub.length; j++) {
          const d = Math.hypot(
            sub[i].p.x - sub[j].p.x,
            sub[i].p.y - sub[j].p.y,
          )
          if (d < 100) {
            const a = (1 - d / 100) * 0.36
            ctx.beginPath()
            ctx.moveTo(sub[i].p.x, sub[i].p.y)
            ctx.lineTo(sub[j].p.x, sub[j].p.y)
            ctx.strokeStyle = rgb(currentRGB.a, a)
            ctx.lineWidth = 0.8
            ctx.stroke()
          }
        }
      }
      ctx.restore()
    }

    const drawMeteorsAndRipples = () => {
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]
        m.x += m.vx
        m.y += m.vy
        m.life -= m.decay
        if (m.life <= 0) {
          meteors.splice(i, 1)
          continue
        }
        const mag = Math.hypot(m.vx, m.vy)
        const tx = m.x - (m.vx / mag) * m.len * m.life
        const ty = m.y - (m.vy / mag) * m.len * m.life
        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty)
        grad.addColorStop(0, `rgba(255, 255, 255, ${m.life * 0.96})`)
        grad.addColorStop(0.32, rgb(currentRGB.s, m.life * 0.56))
        grad.addColorStop(1, rgb(currentRGB.s, 0))
        ctx.beginPath()
        ctx.moveTo(m.x, m.y)
        ctx.lineTo(tx, ty)
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.75
        ctx.stroke()
      }

      const ripples = ripplesRef.current
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        rp.r += (rp.maxR - rp.r) * 0.055 + 2.4
        rp.alpha *= 0.945
        if (rp.alpha < 0.01) {
          ripples.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
        ctx.strokeStyle = rgb(currentRGB.p, rp.alpha)
        ctx.lineWidth = 1.3
        ctx.stroke()
      }
    }

    const tick = () => {
      animId = requestAnimationFrame(tick)
      time += 0.016

      if (pointer.active) {
        pointer.x = lerp(pointer.x, pointer.tx, 0.11)
        pointer.y = lerp(pointer.y, pointer.ty, 0.11)
      }

      const tgt = paletteRef.current
      for (let i = 0; i < 3; i++) {
        currentRGB.p[i] = lerp(currentRGB.p[i], tgt.p[i], 0.04)
        currentRGB.s[i] = lerp(currentRGB.s[i], tgt.s[i], 0.04)
        currentRGB.a[i] = lerp(currentRGB.a[i], tgt.a[i], 0.04)
      }

      ctx.clearRect(0, 0, width, height)

      const cx = width * 0.5
      const cy = height * 0.47

      drawNebula(cx, cy)
      drawDeepStars()
      drawAstrolabe(cx, cy)
      drawFlowParticles(cx, cy)
      drawMeteorsAndRipples()

      if (time > nextMeteorAt) {
        spawnMeteor()
        nextMeteorAt = time + 2.8 + Math.random() * 3.8
      }
    }

    resize()
    tick()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('resize', resize)
    }
  }, [paused])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  )
}
