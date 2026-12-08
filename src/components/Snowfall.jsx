import { useEffect, useRef } from 'react'
import { isSnowSeason } from '../utils/promo.js'

export default function Snowfall() {
    const canvasRef = useRef(null)
    const active = isSnowSeason()

    useEffect(() => {
        if (!active) return
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d')
        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
        let width = 0
        let height = 0
        let flakes = []
        let frame = 0
        let running = true

        const random = (min, max) => Math.random() * (max - min) + min

        const createFlake = (fromTop = false) => ({
            x: random(0, width),
            y: fromTop ? random(-height, 0) : random(0, height),
            radius: random(0.8, 2.6),
            speed: random(0.4, 1.4),
            drift: random(-0.4, 0.4),
            phase: random(0, Math.PI * 2),
            alpha: random(0.35, 0.9),
        })

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            width = window.innerWidth
            height = window.innerHeight
            canvas.width = width * dpr
            canvas.height = height * dpr
            canvas.style.width = `${width}px`
            canvas.style.height = `${height}px`
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

            const count = Math.min(160, Math.max(40, Math.round(width / 12)))
            flakes = Array.from({ length: count }, () => createFlake())
        }

        const draw = () => {
            if (!running) return
            ctx.clearRect(0, 0, width, height)
            const t = performance.now() / 1000

            flakes.forEach((flake) => {
                flake.y += flake.speed
                flake.x += flake.drift + Math.sin(t + flake.phase) * 0.35

                if (flake.y - flake.radius > height) {
                    const next = createFlake(true)
                    next.y = -next.radius
                    Object.assign(flake, next)
                }
                if (flake.x < -10) flake.x = width + 10
                if (flake.x > width + 10) flake.x = -10

                ctx.beginPath()
                ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`
                ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
                ctx.fill()
            })

            frame = requestAnimationFrame(draw)
        }

        resize()
        window.addEventListener('resize', resize)

        if (reduceMotion) {
            // Sin movimiento: dibuja una capa estática de copos.
            flakes.forEach((flake) => {
                ctx.beginPath()
                ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`
                ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
                ctx.fill()
            })
        } else {
            frame = requestAnimationFrame(draw)
        }

        return () => {
            running = false
            cancelAnimationFrame(frame)
            window.removeEventListener('resize', resize)
        }
    }, [active])

    if (!active) return null

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="fixed inset-0 w-full h-full pointer-events-none select-none"
            style={{ zIndex: 30 }}
        />
    )
}
