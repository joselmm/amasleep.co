import { useEffect, useRef, useState } from 'react'

const MIN_SCALE = 0.5
const MAX_SCALE = 4

export default function PreciosPromoModal({ onClose }) {
    const [scale, setScale] = useState(1)
    const [pos, setPos] = useState({ x: 0, y: 0 })
    const [isDragging, setIsDragging] = useState(false)
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

    const viewportRef = useRef(null)
    const pinchRef = useRef(null)
    const scaleRef = useRef(1)
    const posRef = useRef({ x: 0, y: 0 })

    const applyTransform = (nextScale, nextPos) => {
        scaleRef.current = nextScale
        posRef.current = nextPos
        setScale(nextScale)
        setPos(nextPos)
    }

    useEffect(() => {
        document.body.style.overflow = 'hidden'
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => {
            document.body.style.overflow = 'auto'
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [onClose])

    const zoomIn = () => applyTransform(Math.min(scaleRef.current + 0.25, MAX_SCALE), posRef.current)
    const zoomOut = () => applyTransform(Math.max(scaleRef.current - 0.25, MIN_SCALE), posRef.current)

    const resetZoom = () => applyTransform(1, { x: 0, y: 0 })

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
            className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
            onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
            role="dialog"
            aria-modal="true"
            aria-label="Precios promoción Navidad para Soñar"
        >
            <div className="relative w-full max-w-4xl h-[90vh] bg-neutral-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 z-20 w-10 h-10 bg-neutral-800/90 hover:bg-neutral-700 text-white rounded-full flex items-center justify-center transition-colors shadow-lg cursor-pointer"
                    aria-label="Cerrar"
                >
                    <i className="fa-solid fa-xmark text-xl"></i>
                </button>

                <div className="absolute top-3 left-3 z-20 flex items-center gap-2 bg-neutral-800/90 rounded-full shadow-lg p-1">
                    <button
                        onClick={zoomOut}
                        className="w-9 h-9 flex items-center justify-center text-white hover:bg-neutral-700 rounded-full transition-colors cursor-pointer"
                        aria-label="Alejar"
                        title="Alejar"
                    >
                        <i className="fa-solid fa-minus"></i>
                    </button>
                    <button
                        onClick={resetZoom}
                        className="px-3 h-9 text-xs font-semibold text-white hover:bg-neutral-700 rounded-full transition-colors cursor-pointer"
                        aria-label="Restablecer"
                        title="Restablecer"
                    >
                        {Math.round(scale * 100)}%
                    </button>
                    <button
                        onClick={zoomIn}
                        className="w-9 h-9 flex items-center justify-center text-white hover:bg-neutral-700 rounded-full transition-colors cursor-pointer"
                        aria-label="Acercar"
                        title="Acercar"
                    >
                        <i className="fa-solid fa-plus"></i>
                    </button>
                </div>

                <div
                    ref={viewportRef}
                    className="flex-1 overflow-hidden relative select-none touch-none"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
                >
                    <div
                        className="w-full h-full flex items-center justify-center p-2"
                        style={{
                            transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
                            transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                            transformOrigin: 'center center',
                        }}
                    >
                        <img
                            src="precios_promo_nps.jpeg"
                            alt="Precios promoción Navidad para Soñar"
                            draggable={false}
                            className="max-w-full max-h-full object-contain select-none"
                        />
                    </div>
                </div>

                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 bg-neutral-800/90 text-xs text-white px-3 py-1.5 rounded-full shadow-lg hidden sm:block">
                    Usa los botones para acercar/alejar o arrastra la imagen
                </div>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 bg-neutral-800/90 text-xs text-white px-3 py-1.5 rounded-full shadow-lg sm:hidden">
                    Pellizca para hacer zoom y arrastra para mover
                </div>
            </div>
        </div>
    )
}
