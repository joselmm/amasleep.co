import { useEffect, useRef, useState } from 'react'

export default function PreciosPromoModal({ onClose }) {
    const [scale, setScale] = useState(1)
    const [pos, setPos] = useState({ x: 0, y: 0 })
    const [isDragging, setIsDragging] = useState(false)
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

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

    const zoomIn = () => setScale((prev) => Math.min(prev + 0.25, 4))
    const zoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.5))

    const resetZoom = () => {
        setScale(1)
        setPos({ x: 0, y: 0 })
    }

    const handleMouseDown = (e) => {
        if (e.button !== 0) return
        e.preventDefault()
        setIsDragging(true)
        setDragStart({ x: e.clientX - pos.x, y: e.clientY - pos.y })
    }

    const handleMouseMove = (e) => {
        if (!isDragging) return
        e.preventDefault()
        setPos({
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y,
        })
    }

    const handleMouseUp = () => setIsDragging(false)

    const handleTouchStart = (e) => {
        if (e.touches.length !== 1) return
        const touch = e.touches[0]
        setIsDragging(true)
        setDragStart({ x: touch.clientX - pos.x, y: touch.clientY - pos.y })
    }

    const handleTouchMove = (e) => {
        if (!isDragging || e.touches.length !== 1) return
        e.preventDefault()
        setPos({
            x: e.touches[0].clientX - dragStart.x,
            y: e.touches[0].clientY - dragStart.y,
        })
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
                    className="flex-1 overflow-hidden relative select-none touch-none"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleMouseUp}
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
                    Arrastra para mover y usa los botones para zoom
                </div>
            </div>
        </div>
    )
}
