'use client'

import { useEffect, useRef } from 'react'

type CelebrationDetail = { x?: number; y?: number }
type SnowflakeParticle = { x: number; y: number; radius: number; speed: number; drift: number; phase: number; opacity: number }
type SnowBurstParticle = { x: number; y: number; vx: number; vy: number; life: number; radius: number }

export function celebrateChristmas(x?: number, y?: number) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<CelebrationDetail>('amba:christmas-celebrate', { detail: { x, y } }))
  }
}

export function ChristmasAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const mobile = window.matchMedia('(max-width: 700px)')
    const snowflakes: SnowflakeParticle[] = []
    const bursts: SnowBurstParticle[] = []
    let width = 0
    let height = 0
    let frame = 0
    let lastFrame = 0
    let disposed = false

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, mobile.matches ? 1 : 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = mobile.matches ? 36 : 64
      snowflakes.length = 0
      for (let index = 0; index < count; index += 1) {
        snowflakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 1 + Math.random() * 2.2,
          speed: 0.35 + Math.random() * 0.75,
          drift: (Math.random() - 0.5) * 0.45,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.22 + Math.random() * 0.5,
        })
      }
    }

    const draw = (timestamp: number) => {
      if (disposed || document.hidden) {
        frame = 0
        return
      }
      const delta = Math.min((timestamp - (lastFrame || timestamp)) / 16.67, 2)
      lastFrame = timestamp
      context.clearRect(0, 0, width, height)

      for (const flake of snowflakes) {
        flake.phase += 0.012 * delta
        flake.x += (flake.drift + Math.sin(flake.phase) * 0.28) * delta
        flake.y += flake.speed * delta
        if (flake.y > height + 5) {
          flake.y = -5
          flake.x = Math.random() * width
        }
        if (flake.x < -5) flake.x = width + 5
        if (flake.x > width + 5) flake.x = -5
        context.globalAlpha = flake.opacity
        context.fillStyle = '#edf7f1'
        context.beginPath()
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        context.fill()
      }

      for (let index = bursts.length - 1; index >= 0; index -= 1) {
        const flake = bursts[index]
        flake.x += flake.vx * delta
        flake.y += flake.vy * delta
        flake.vy += 0.025 * delta
        flake.life -= delta
        if (flake.life <= 0) {
          bursts.splice(index, 1)
          continue
        }
        context.globalAlpha = Math.min(flake.life / 18, 1) * 0.82
        context.beginPath()
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        context.fill()
      }

      context.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }

    const celebrate = (event: Event) => {
      const { x, y } = (event as CustomEvent<CelebrationDetail>).detail ?? {}
      const centerX = x ?? width * (0.4 + Math.random() * 0.2)
      const centerY = y ?? height * 0.32
      for (let index = 0; index < 24 && bursts.length < 120; index += 1) {
        const angle = (Math.PI * 2 * index) / 24 + Math.random() * 0.2
        const speed = 0.8 + Math.random() * 2
        bursts.push({
          x: centerX,
          y: centerY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          life: 32 + Math.random() * 24,
          radius: 1.2 + Math.random() * 1.5,
        })
      }
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (frame) cancelAnimationFrame(frame)
        frame = 0
        lastFrame = 0
      } else if (!frame) {
        frame = requestAnimationFrame(draw)
      }
    }

    resize()
    frame = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    window.addEventListener('amba:christmas-celebrate', celebrate)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      disposed = true
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('amba:christmas-celebrate', celebrate)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="christmas-snow" aria-hidden="true" />
      <div className="christmas-lights" aria-hidden="true">
        {Array.from({ length: 19 }, (_, index) => <span key={index} />)}
      </div>
    </>
  )
}
