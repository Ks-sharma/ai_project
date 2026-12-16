import { useEffect, useRef } from 'react'

const PALETTES = {
  hero: {
    node: 'rgba(64, 197, 184, 0.72)',
    nodeGlow: 'rgba(64, 197, 184, 0.2)',
    line: 'rgba(131, 220, 212, 0.17)',
    activeLine: 'rgba(64, 197, 184, 0.58)',
  },
  dark: {
    node: 'rgba(64, 197, 184, 0.55)',
    nodeGlow: 'rgba(64, 197, 184, 0.14)',
    line: 'rgba(131, 220, 212, 0.14)',
    activeLine: 'rgba(64, 197, 184, 0.48)',
  },
  light: {
    node: 'rgba(21, 158, 150, 0.36)',
    nodeGlow: 'rgba(21, 158, 150, 0.1)',
    line: 'rgba(18, 43, 69, 0.08)',
    activeLine: 'rgba(21, 158, 150, 0.32)',
  },
  cta: {
    node: 'rgba(64, 197, 184, 0.7)',
    nodeGlow: 'rgba(64, 197, 184, 0.22)',
    line: 'rgba(131, 220, 212, 0.18)',
    activeLine: 'rgba(64, 197, 184, 0.56)',
  },
}

function getNodeCount(density, isMobile) {
  if (isMobile) {
    if (density === 'high') return 11
    if (density === 'medium') return 8
    return 6
  }
  if (density === 'high') return 26
  if (density === 'medium') return 18
  return 12
}

/**
 * Shared 2D Canvas interactive civic network background.
 * - Genuine cursor-reactive node displacement and curve bending across a broad 280px region.
 * - Smooth spring recovery when the pointer leaves.
 * - Section-specific network styles ('city', 'infrastructure', 'directional', 'sequential', 'relationship', 'atmospheric').
 * - Pauses when offscreen and renders statically under prefers-reduced-motion.
 */
export function CivicNetworkCanvas({
  variant = 'dark',
  density = 'medium',
  networkStyle = 'city',
  className = '',
  highlightPoint = null,
}) {
  const canvasRef = useRef(null)
  const highlightRef = useRef(highlightPoint)

  useEffect(() => {
    highlightRef.current = highlightPoint
  }, [highlightPoint])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches
    const palette = PALETTES[variant] || PALETTES.dark

    let width = 0
    let height = 0
    let nodes = []
    let rafId = null
    let isVisible = true
    const pointer = {
      targetX: -9999,
      targetY: -9999,
      x: -9999,
      y: -9999,
      active: false,
      influence: 0,
    }

    function initNodes() {
      const isMobile = width <= 768
      const count = getNodeCount(density, isMobile)
      nodes = Array.from({ length: count }, (_, idx) => {
        let bx
        let by

        if (networkStyle === 'sequential' || networkStyle === 'directional') {
          bx = ((idx + 0.5) / count) * width + (Math.random() - 0.5) * 45
          by =
            (0.22 + ((idx % 3) * 0.25)) * height + (Math.random() - 0.5) * 35
        } else {
          bx = ((idx + 0.5) / count) * width + (Math.random() - 0.5) * 90
          by =
            (0.14 + ((idx * 37) % 72) / 100) * height +
            (Math.random() - 0.5) * 40
        }

        return {
          baseX: Math.max(24, Math.min(width - 24, bx)),
          baseY: Math.max(24, Math.min(height - 24, by)),
          x: bx,
          y: by,
          vx: 0,
          vy: 0,
          radius: 2 + (idx % 3) * 0.85,
          phase: idx * 0.85,
          speed: 0.00075 + (idx % 4) * 0.00022,
        }
      })
    }

    function resize() {
      const parent = canvas.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initNodes()
      if (reducedMotion) {
        drawFrame(0)
      }
    }

    function drawFrame(time) {
      ctx.clearRect(0, 0, width, height)

      // Smoothly interpolate pointer & influence strength for natural recovery on leave
      const targetInfluence = pointer.active ? 1 : 0
      pointer.influence += (targetInfluence - pointer.influence) * 0.08
      if (pointer.active) {
        if (pointer.x < -1000) {
          pointer.x = pointer.targetX
          pointer.y = pointer.targetY
        } else {
          pointer.x += (pointer.targetX - pointer.x) * 0.18
          pointer.y += (pointer.targetY - pointer.y) * 0.18
        }
      }

      const maxDist =
        networkStyle === 'city' || networkStyle === 'atmospheric'
          ? Math.min(250, Math.max(150, width * 0.24))
          : Math.min(210, Math.max(130, width * 0.2))
      const influenceRadius = 280

      // Update nodes with organic drift + cursor displacement + spring recovery
      for (const n of nodes) {
        const driftX = reducedMotion
          ? 0
          : Math.sin(time * n.speed + n.phase) * 14
        const driftY = reducedMotion
          ? 0
          : Math.cos(time * n.speed * 0.9 + n.phase) * 11

        const targetX = n.baseX + driftX
        const targetY = n.baseY + driftY

        if (!reducedMotion && !isCoarsePointer && pointer.influence > 0.02) {
          const dx = n.x - pointer.x
          const dy = n.y - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist > 1 && dist < influenceRadius) {
            const strength =
              (1 - dist / influenceRadius) * 3.6 * pointer.influence
            n.vx += (dx / dist) * strength
            n.vy += (dy / dist) * strength
          }
        }

        // Spring back to drifting rest geometry
        n.vx += (targetX - n.x) * 0.05
        n.vy += (targetY - n.y) * 0.05
        n.vx *= 0.85
        n.vy *= 0.85

        n.x += n.vx
        n.y += n.vy
      }

      // Draw curved connections
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i]
          const b = nodes[j]
          const dist = Math.hypot(a.x - b.x, a.y - b.y)
          if (dist > maxDist) continue

          // Directional / sequential styles favor horizontal flow
          if (
            (networkStyle === 'sequential' || networkStyle === 'directional') &&
            Math.abs(a.x - b.x) < 30
          ) {
            continue
          }

          const midX = (a.x + b.x) / 2
          const midY = (a.y + b.y) / 2

          let bendX = ((i + j) % 2 === 0 ? 1 : -1) * 14
          let bendY =
            networkStyle === 'sequential'
              ? -14
              : ((i * j) % 2 === 0 ? -1 : 1) * 12
          let isNearPointer = false

          if (!reducedMotion && !isCoarsePointer && pointer.influence > 0.02) {
            const pDist = Math.hypot(midX - pointer.x, midY - pointer.y)
            if (pDist < influenceRadius) {
              const factor = (1 - pDist / influenceRadius) * pointer.influence
              bendX += (midX - pointer.x) * factor * 0.45
              bendY += (midY - pointer.y) * factor * 0.45
              isNearPointer = true
            }
          }

          // Reduce opacity behind central text zone in atmospheric CTA
          let alphaScale = 1
          if (
            networkStyle === 'atmospheric' &&
            midX > width * 0.26 &&
            midX < width * 0.74 &&
            midY > height * 0.2 &&
            midY < height * 0.8
          ) {
            alphaScale = 0.45
          }

          ctx.save()
          ctx.globalAlpha = alphaScale
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.quadraticCurveTo(midX + bendX, midY + bendY, b.x, b.y)
          ctx.strokeStyle = isNearPointer ? palette.activeLine : palette.line
          ctx.lineWidth = isNearPointer ? 1.65 : 1
          ctx.stroke()
          ctx.restore()
        }
      }

      // Draw nodes
      for (const n of nodes) {
        const nearCursor =
          !isCoarsePointer &&
          pointer.influence > 0.05 &&
          Math.hypot(n.x - pointer.x, n.y - pointer.y) <
            influenceRadius * 0.75

        ctx.beginPath()
        ctx.arc(
          n.x,
          n.y,
          nearCursor ? n.radius + 4.5 : n.radius + 2.5,
          0,
          Math.PI * 2
        )
        ctx.fillStyle = palette.nodeGlow
        ctx.fill()

        ctx.beginPath()
        ctx.arc(n.x, n.y, nearCursor ? n.radius + 1.2 : n.radius, 0, Math.PI * 2)
        ctx.fillStyle = nearCursor ? palette.activeLine : palette.node
        ctx.fill()
      }

      const hp = highlightRef.current
      if (hp && typeof hp.x === 'number' && typeof hp.y === 'number') {
        const hx = hp.x * width
        const hy = hp.y * height
        ctx.beginPath()
        ctx.arc(hx, hy, 28, 0, Math.PI * 2)
        ctx.strokeStyle = palette.activeLine
        ctx.lineWidth = 1.4
        ctx.stroke()
      }
    }

    function loop(time) {
      if (!isVisible || reducedMotion) {
        rafId = null
        return
      }
      drawFrame(time)
      rafId = requestAnimationFrame(loop)
    }

    function handleMouseMove(event) {
      const rect = canvas.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pointer.targetX = x
        pointer.targetY = y
        pointer.active = true
      } else {
        pointer.active = false
      }
    }

    function handleMouseLeave() {
      pointer.active = false
    }

    resize()
    drawFrame(0)

    const parent = canvas.parentElement
    if (!reducedMotion && !isCoarsePointer && parent) {
      parent.addEventListener('mousemove', handleMouseMove, { passive: true })
      parent.addEventListener('mouseleave', handleMouseLeave, { passive: true })
    }

    window.addEventListener('resize', resize, { passive: true })

    let observer = null
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          isVisible = Boolean(entry?.isIntersecting)
          if (isVisible && !reducedMotion && !rafId) {
            rafId = requestAnimationFrame(loop)
          } else if (!isVisible && rafId) {
            cancelAnimationFrame(rafId)
            rafId = null
          }
        },
        { threshold: 0.02 }
      )
      observer.observe(canvas)
    }

    if (!reducedMotion && isVisible) {
      rafId = requestAnimationFrame(loop)
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      if (parent) {
        parent.removeEventListener('mousemove', handleMouseMove)
        parent.removeEventListener('mouseleave', handleMouseLeave)
      }
      if (observer) observer.disconnect()
    }
  }, [variant, density, networkStyle])

  return (
    <canvas
      ref={canvasRef}
      className={`civic-network-canvas ${className}`}
      aria-hidden="true"
    />
  )
}
