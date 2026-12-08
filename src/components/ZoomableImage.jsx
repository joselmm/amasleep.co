import { useEffect, useRef, useState } from 'react'

const MIN_SCALE = 0.5
const MAX_SCALE = 4

// Visor interactivo tipo "cover": permite arrastrar para ver la parte de la
// imagen que queda oculta y hacer zoom con botones o pellizco en tactil.
export default function ZoomableImage({ src, alt, initialCropY = 0.75, showControls = true, className = '', children }) {
    const [scale, setScale] = useState(1)
    const [pos, setPos] = useState({ x: 0, y: 0 })
    const [isDragging, setIsDragging] = useState(false)
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
    const [baseSize, setBaseSize] = useState({ width: 0, height: 0 })

    const viewportRef = useRef(null)
    const imgRef = useRef(null)
    const pinchRef = useRef(null)
    const scaleRef = useRef(1)
    const posRef = useRef({ x: 0, y: 0 })
    const baseSizeRef = useRef({ width: 0, height: 0 })
    const initializedRef = useRef(false)

    // Mantiene la imagen cubriendo el contenedor: nunca deja ver el fondo.
    const clampPosition = (nextScale, nextPos) => {
        const rect = viewportRef.current?.getBoundingClientRect()
        const base = baseSizeRef.current
        if (!rect || !base.width || !base.height) return { x: 0, y: 0 }
        const maxX = Math.max((base.width * nextScale - rect.width) / 2, 0)
        const maxY = Math.max((base.height * nextScale - rect.height) / 2, 0)
        return {
            x: Math.min(Math.max(nextPos.x, -maxX), maxX),
            y: Math.min(Math.max(nextPos.y, -maxY), maxY),
        }
    }

    const applyTransform = (nextScale, nextPos) => {
        const clampedScale = Math.min(Math.max(nextScale, MIN_SCALE), MAX_SCALE)
        const clampedPos = clampPosition(clampedScale, nextPos)
        scaleRef.current = clampedScale
        posRef.current = clampedPos
        setScale(clampedScale)
        setPos(clampedPos)
    }

    // Calcula el tamano con el que la imagen cubre el contenedor (como "cover"),
    // pero como elemento real mas grande, para poder recorrer la parte oculta.
    const measureImage = () => {
        const rect = viewportRef.current?.getBoundingClientRect()
        const imgEl = imgRef.current
        if (!rect || !rect.width || !rect.height || !imgEl) return
        const nw = imgEl.naturalWidth
        const nh = imgEl.naturalHeight
        if (!nw || !nh) return

        const cover = Math.max(rect.width / nw, rect.height / nh)
        const nextBase = { width: nw * cover, height: nh * cover }
        baseSizeRef.current = nextBase
        setBaseSize(nextBase)

        if (!initializedRef.current) {
            initializedRef.current = true
            const overflowY = nextBase.height - rect.height
            const initialY = -overflowY * (initialCropY - 0.5)
            applyTransform(scaleRef.current, { x: 0, y: initialY })
        } else {
            applyTransform(scaleRef.current, posRef.current)
        }
    }

    useEffect(() => {
        measureImage()
        const el = viewportRef.current
        if (!el || typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver(() => measureImage())
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    const getInitialPosition = () => {
        const rect = viewportRef.current?.getBoundingClientRect()
        const base = baseSizeRef.current
        if (!rect || !base.height) return { x: 0, y: 0 }
        const overflowY = base.height - rect.height
        return { x: 0, y: -overflowY * (initialCropY - 0.5) }
    }

    const zoomIn = () => applyTransform(scaleRef.current + 0.25, posRef.current)
    const zoomOut = () => applyTransform(scaleRef.current - 0.25, posRef.current)
    const resetZoom = () => applyTransform(1, getInitialPosition())

    const handleMouseDown = (e) => {
        if (e.button !== 0) return
        e.preventDefault()
        setIsDragging(true)
        setDragStart({ x: e.clientX - posRef.current.x, y: e.clientY - posRef.current.y })
    }

    const handleMouseMove = (e) => {
        if (!isDragging) return
        e.preventDefault()
        applyTransform(scaleRef.current, {
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y,
        })
    }

    const handleMouseUp = () => setIsDragging(false)

    const getViewportCenter = () => {
        const rect = viewportRef.current?.getBoundingClientRect()
        if (!rect) return { x: 0, y: 0 }
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }

    // Pinch-to-zoom: dos dedos para acercar/alejar alrededor del punto medio.
    const startPinch = (touches) => {
        const [t1, t2] = touches
        const center = getViewportCenter()
        pinchRef.current = {
            dist0: Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1,
            scale0: scaleRef.current,
            pos0: posRef.current,
            mid0: {
                x: (t1.clientX + t2.clientX) / 2 - center.x,
                y: (t1.clientY + t2.clientY) / 2 - center.y,
            },
        }
        setIsDragging(true)
    }

    const movePinch = (touches) => {
        const pinch = pinchRef.current
        if (!pinch) return
        const [t1, t2] = touches
        const center = getViewportCenter()
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1
        const rawScale = pinch.scale0 * (dist / pinch.dist0)
        const nextScale = Math.min(Math.max(rawScale, MIN_SCALE), MAX_SCALE)
        const ratio = nextScale / pinch.scale0
        const mid = {
            x: (t1.clientX + t2.clientX) / 2 - center.x,
            y: (t1.clientY + t2.clientY) / 2 - center.y,
        }
        applyTransform(nextScale, {
            x: mid.x - (pinch.mid0.x - pinch.pos0.x) * ratio,
            y: mid.y - (pinch.mid0.y - pinch.pos0.y) * ratio,
        })
    }

    const handleTouchStart = (e) => {
        if (e.touches.length === 2) {
            startPinch(e.touches)
            return
        }
        if (e.touches.length !== 1) return
        pinchRef.current = null
        const touch = e.touches[0]
        setIsDragging(true)
        setDragStart({ x: touch.clientX - posRef.current.x, y: touch.clientY - posRef.current.y })
    }

    const handleTouchMove = (e) => {
        if (e.touches.length === 2) {
            e.preventDefault()
            movePinch(e.touches)
            return
        }
        if (e.touches.length !== 1 || !isDragging) return
        e.preventDefault()
        applyTransform(scaleRef.current, {
            x: e.touches[0].clientX - dragStart.x,
            y: e.touches[0].clientY - dragStart.y,
        })
    }

    const handleTouchEnd = (e) => {
        pinchRef.current = null
        if (e.touches.length === 1) {
            const touch = e.touches[0]
            setIsDragging(true)
            setDragStart({ x: touch.clientX - posRef.current.x, y: touch.clientY - posRef.current.y })
            return
        }
        setIsDragging(false)
    }

    return (
        <div
            ref={viewportRef}
            className={`relative overflow-hidden bg-gray-100 select-none touch-none ${className}`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ cursor: isDragging ? 'grabbing' : 'grab' }}>
            <div
                className="absolute inset-0"
                style={{
                    transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
                    transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                    transformOrigin: 'center center',
                }}>
                <img
                    ref={imgRef}
                    src={src}
                    alt={alt}
                    draggable={false}
                    onLoad={measureImage}
                    className="select-none"
                    style={baseSize.width ? {
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        width: `${baseSize.width}px`,
                        height: `${baseSize.height}px`,
                        maxWidth: 'none',
                        maxHeight: 'none',
                        transform: 'translate(-50%, -50%)',
                    } : {
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: `center ${Math.round(initialCropY * 100)}%`,
                    }}
                />
            </div>

            {children}

            {/* ZOOM CONTROLS */}
            {showControls && (
                <div
                    className="absolute bottom-3 left-3 z-10 flex items-center gap-1 bg-neutral-800/90 rounded-full shadow-lg p-0.5"
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}>
                    <button
                        type="button"
                        onClick={zoomOut}
                        className="w-8 h-8 flex items-center justify-center text-white hover:bg-neutral-700 rounded-full transition-colors cursor-pointer"
                        aria-label="Alejar"
                        title="Alejar">
                        <i className="fa-solid fa-minus text-xs"></i>
                    </button>
                    <button
                        type="button"
                        onClick={resetZoom}
                        className="px-2 h-8 text-[10px] font-semibold text-white hover:bg-neutral-700 rounded-full transition-colors cursor-pointer"
                        aria-label="Restablecer zoom"
                        title="Restablecer zoom">
                        {Math.round(scale * 100)}%
                    </button>
                    <button
                        type="button"
                        onClick={zoomIn}
                        className="w-8 h-8 flex items-center justify-center text-white hover:bg-neutral-700 rounded-full transition-colors cursor-pointer"
                        aria-label="Acercar"
                        title="Acercar">
                        <i className="fa-solid fa-plus text-xs"></i>
                    </button>
                </div>
            )}
        </div>
    )
}
