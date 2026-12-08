import { useEffect, useMemo, useRef, useState } from 'react'
import { WHATSAPP_NUMBER } from '../data/products.js'
import { useCart } from '../context/CartContext.jsx'
import { navidadPromoWaSuffix } from '../utils/promo.js'

const MEASURE_MIN_SCALE = 0.5
const MEASURE_MAX_SCALE = 4

export default function ProductModal({ product, onClose }) {
    const { addItem } = useCart()
    const [selectedSizes, setSelectedSizes] = useState([])
    const [foldable, setFoldable] = useState(false)
    const [added, setAdded] = useState(false)
    const [zoom, setZoom] = useState(false)
    const [origin, setOrigin] = useState('50% 50%')
    const [showMeasuresModal, setShowMeasuresModal] = useState(false)
    const [measureScale, setMeasureScale] = useState(1)
    const [measurePos, setMeasurePos] = useState({ x: 0, y: 0 })
    const [isDragging, setIsDragging] = useState(false)
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
    const measureImgRef = useRef(null)
    const measureViewportRef = useRef(null)
    const measurePinchRef = useRef(null)
    const measureScaleRef = useRef(1)
    const measurePosRef = useRef({ x: 0, y: 0 })

    const applyMeasureTransform = (nextScale, nextPos) => {
        measureScaleRef.current = nextScale
        measurePosRef.current = nextPos
        setMeasureScale(nextScale)
        setMeasurePos(nextPos)
    }

    useEffect(() => {
        if (!product) return
        setSelectedSizes([])
        setFoldable(false)
        setAdded(false)
        setShowMeasuresModal(false)
        applyMeasureTransform(1, { x: 0, y: 0 })
        setIsDragging(false)
    }, [product])

    useEffect(() => {
        if (!product && !showMeasuresModal) return
        const shouldLock = product || showMeasuresModal
        if (!shouldLock) return
        document.body.style.overflow = 'hidden'
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                if (showMeasuresModal) {
                    setShowMeasuresModal(false)
                    applyMeasureTransform(1, { x: 0, y: 0 })
                    setIsDragging(false)
                    return
                }
                onClose()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => {
            document.body.style.overflow = 'auto'
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [product, onClose, showMeasuresModal])

    const waMessage = useMemo(() => {
        if (!product) return ''
        const sizesText = selectedSizes.length
            ? selectedSizes.map((size) => `${size} cm`).join(', ')
            : 'por definir'
        let message = `Hola, quisiera solicitar cotización y asesoría personalizada sobre el ${product.name}. Medidas: ${sizesText}.`
        if (product.optionFoldable) {
            message += ` Diseño: ${foldable ? 'Plegable Tipo Libro' : 'Estándar'}.`
        }
        message += navidadPromoWaSuffix()
        return encodeURIComponent(message)
    }, [product, selectedSizes, foldable])

    if (!product) return null

    const toggleSize = (size) => {
        setSelectedSizes((prev) =>
            prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
        )
    }

    const handleZoomMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = ((e.clientX - rect.left) / rect.width) * 100
        const y = ((e.clientY - rect.top) / rect.height) * 100
        setOrigin(`${x}% ${y}%`)
    }

    const handleAddToCart = () => {
        addItem({
            id: product.id,
            name: product.name,
            image: product.image,
            sizes: selectedSizes,
            foldable: product.optionFoldable ? foldable : false,
        })
        setAdded(true)
    }

    const handleOpenMeasures = (e) => {
        e.preventDefault()
        setShowMeasuresModal(true)
        measurePinchRef.current = null
        applyMeasureTransform(1, { x: 0, y: 0 })
        setIsDragging(false)
    }

    const handleCloseMeasures = () => {
        setShowMeasuresModal(false)
        measurePinchRef.current = null
        applyMeasureTransform(1, { x: 0, y: 0 })
        setIsDragging(false)
    }

    const zoomIn = () => {
        applyMeasureTransform(Math.min(measureScaleRef.current + 0.25, MEASURE_MAX_SCALE), measurePosRef.current)
    }

    const zoomOut = () => {
        applyMeasureTransform(Math.max(measureScaleRef.current - 0.25, MEASURE_MIN_SCALE), measurePosRef.current)
    }

    const resetZoom = () => {
        applyMeasureTransform(1, { x: 0, y: 0 })
    }

    const handleMeasureMouseDown = (e) => {
        if (e.button !== 0) return
        e.preventDefault()
        setIsDragging(true)
        setDragStart({ x: e.clientX - measurePosRef.current.x, y: e.clientY - measurePosRef.current.y })
    }

    const handleMeasureMouseMove = (e) => {
        if (!isDragging) return
        e.preventDefault()
        applyMeasureTransform(measureScaleRef.current, {
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y,
        })
    }

    const handleMeasureMouseUp = () => {
        setIsDragging(false)
    }

    const getMeasureViewportCenter = () => {
        const rect = measureViewportRef.current?.getBoundingClientRect()
        if (!rect) return { x: 0, y: 0 }
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }

    // Pinch-to-zoom: dos dedos para acercar/alejar alrededor del punto medio.
    const startMeasurePinch = (touches) => {
        const [t1, t2] = touches
        const center = getMeasureViewportCenter()
        measurePinchRef.current = {
            dist0: Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1,
            scale0: measureScaleRef.current,
            pos0: measurePosRef.current,
            mid0: {
                x: (t1.clientX + t2.clientX) / 2 - center.x,
                y: (t1.clientY + t2.clientY) / 2 - center.y,
            },
        }
        setIsDragging(true)
    }

    const moveMeasurePinch = (touches) => {
        const pinch = measurePinchRef.current
        if (!pinch) return
        const [t1, t2] = touches
        const center = getMeasureViewportCenter()
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1
        const rawScale = pinch.scale0 * (dist / pinch.dist0)
        const nextScale = Math.min(Math.max(rawScale, MEASURE_MIN_SCALE), MEASURE_MAX_SCALE)
        const ratio = nextScale / pinch.scale0
        const mid = {
            x: (t1.clientX + t2.clientX) / 2 - center.x,
            y: (t1.clientY + t2.clientY) / 2 - center.y,
        }
        applyMeasureTransform(nextScale, {
            x: mid.x - (pinch.mid0.x - pinch.pos0.x) * ratio,
            y: mid.y - (pinch.mid0.y - pinch.pos0.y) * ratio,
        })
    }

    const handleMeasureTouchStart = (e) => {
        if (e.touches.length === 2) {
            startMeasurePinch(e.touches)
            return
        }
        if (e.touches.length !== 1) return
        measurePinchRef.current = null
        const touch = e.touches[0]
        setIsDragging(true)
        setDragStart({ x: touch.clientX - measurePosRef.current.x, y: touch.clientY - measurePosRef.current.y })
    }

    const handleMeasureTouchMove = (e) => {
        if (e.touches.length === 2) {
            e.preventDefault()
            moveMeasurePinch(e.touches)
            return
        }
        if (e.touches.length !== 1 || !isDragging) return
        const touch = e.touches[0]
        e.preventDefault()
        applyMeasureTransform(measureScaleRef.current, {
            x: touch.clientX - dragStart.x,
            y: touch.clientY - dragStart.y,
        })
    }

    const handleMeasureTouchEnd = (e) => {
        measurePinchRef.current = null
        if (e.touches.length === 1) {
            const touch = e.touches[0]
            setIsDragging(true)
            setDragStart({ x: touch.clientX - measurePosRef.current.x, y: touch.clientY - measurePosRef.current.y })
            return
        }
        setIsDragging(false)
    }

    const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`

    return (
        <>
        <div id="product-modal"
             className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
             onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
            <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden relative my-8">

                {/* CLOSE BUTTON */}
                <button onClick={onClose} className="absolute top-4 right-4 z-10 w-10 h-10 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full flex items-center justify-center transition-colors">
                    <i className="fa-solid fa-xmark text-xl"></i>
                </button>

                <div className="p-6 sm:p-8 max-h-[85vh] overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                        <div>
                            <div
                                className="relative overflow-hidden rounded-2xl shadow-md mb-4 h-64 cursor-zoom-in"
                                onMouseEnter={() => setZoom(true)}
                                onMouseLeave={() => { setZoom(false); setOrigin('50% 50%') }}
                                onMouseMove={handleZoomMove}>
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    draggable={false}
                                    className="w-full h-full object-cover object-[center_75%] select-none transition-transform duration-200 ease-out"
                                    style={{ transformOrigin: origin, transform: zoom ? 'scale(2.2)' : 'scale(1)' }}
                                />
                            </div>

                            <div className="bg-brand-50 p-4 rounded-2xl border border-brand-100 space-y-2">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-bold text-brand-800 text-sm">Medidas Disponibles:</h4>
                                    <span className="text-[11px] text-brand-500 font-medium">Puedes elegir una o varias</span>
                                    
                                </div>
                                
                                <div className="flex flex-wrap gap-2">
                                    {product.sizes.map((size) => {
                                        const isSelected = selectedSizes.includes(size)
                                        return (
                                            <button
                                                key={size}
                                                type="button"
                                                onClick={() => toggleSize(size)}
                                                aria-pressed={isSelected}
                                                className={
                                                    isSelected
                                                        ? 'bg-brand-500 text-white border border-brand-500 text-xs font-semibold px-2.5 py-1 rounded-md shadow-sm transition-colors'
                                                        : 'bg-white border border-brand-200 text-brand-700 hover:bg-brand-50 text-xs font-semibold px-2.5 py-1 rounded-md shadow-sm transition-colors'
                                                }>
                                                {size} cm
                                            </button>
                                        )
                                    })}
                                </div>
                                <div>
                                    ¿No sabes cual elegir? 👉 <a id="ver-medidas" style={{color:"blue", cursor:"pointer"}} onClick={handleOpenMeasures}>Mira</a> que medida se ajusta mejor a tu necesidad.
                                </div>
                            </div>

                            {product.optionFoldable && (
                                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 space-y-2 mt-4">
                                    <h4 className="font-bold text-emerald-800 text-sm">Diseño:</h4>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setFoldable(false)}
                                            className={
                                                !foldable
                                                    ? 'bg-emerald-600 text-white text-xs font-semibold px-3 py-1.5 rounded-md shadow-sm transition-colors'
                                                    : 'bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold px-3 py-1.5 rounded-md shadow-sm transition-colors'
                                            }>
                                            Estándar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFoldable(true)}
                                            className={
                                                foldable
                                                    ? 'bg-emerald-600 text-white text-xs font-semibold px-3 py-1.5 rounded-md shadow-sm transition-colors'
                                                    : 'bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold px-3 py-1.5 rounded-md shadow-sm transition-colors'
                                            }>
                                            <i className="fa-solid fa-book-open mr-1"></i> Plegable Tipo Libro
                                        </button>
                                    </div>

                                    {foldable && (
                                        <div className="pt-1">
                                            <img
                                                src="productos/tipo-libro.jpg"
                                                alt="Diseño Plegable Tipo Libro"
                                                className="w-full rounded-xl border border-emerald-100 shadow-sm"
                                            />
                                            <p className="text-[11px] text-emerald-700 font-medium text-center mt-1.5">
                                                Así se ve el diseño Plegable Tipo Libro: se dobla a la mitad para transportarlo y almacenarlo fácilmente.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between">
                                    <span className="bg-brand-100 text-brand-700 text-xs font-bold px-2.5 py-1 rounded-md uppercase">{product.pillow}</span>
                                    <span className="text-xs font-bold text-gray-500"><i className="fa-solid fa-shield text-brand-500"></i> {product.warranty} Garantía</span>
                                </div>
                                <h3 className="text-2xl font-extrabold text-gray-900 mt-2">{product.name}</h3>
                                <p className="text-sm text-gray-600 mt-1">{product.description}</p>
                            </div>

                            <div className="space-y-2 border-t border-b border-gray-100 py-3 text-sm text-gray-700">
                                <p><strong>Altura total:</strong> {product.height}</p>
                                <p><strong>Nivel de firmeza:</strong> {product.firmness.split("Nivel de Firmeza ")[1]}</p>
                                <p><strong>Capacidad de soporte:</strong> {product.weight}</p>
                            </div>

                            <div>
                                <h4 className="font-bold text-gray-900 text-sm mb-2">Tecnología y Confort en cada capa:</h4>
                                <ul className="space-y-1.5 text-xs text-gray-600">
                                    {product.layers.map((layer, index) => (
                                        <li key={index} className="flex items-center gap-2"><i className="fa-solid fa-check text-brand-500"></i> {layer}</li>
                                    ))}
                                </ul>
                            </div>

                            {/* RESUMEN DE SELECCIÓN */}
                            <div className="bg-slate-50 border border-gray-100 rounded-2xl p-4 text-xs text-gray-600 space-y-1">
                                <p>
                                    <strong className="text-gray-700">Medidas seleccionadas:</strong>{' '}
                                    {selectedSizes.length ? selectedSizes.map((s) => `${s} cm`).join(', ') : 'Aún no eliges ninguna'}
                                </p>
                                {product.optionFoldable && (
                                    <p><strong className="text-gray-700">Diseño:</strong> {foldable ? 'Plegable Tipo Libro' : 'Estándar'}</p>
                                )}
                            </div>

                            <div className="pt-2 space-y-2">
                                <a href={waLink} target="_blank" rel="noopener noreferrer" className="w-full bg-wa-green hover:bg-wa-hover text-white font-bold font-display py-3.5 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 text-sm transition-colors">
                                    <i className="fa-brands fa-whatsapp text-xl"></i>
                                    <span>Solicitar Cotización por WhatsApp</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={handleAddToCart}
                                    className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold font-display py-3.5 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 text-sm transition-colors">
                                    <i className={`fa-solid ${added ? 'fa-check' : 'fa-cart-plus'}`}></i>
                                    <span>{added ? 'Agregado al carrito' : 'Agregar al carrito'}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {showMeasuresModal && (
            <div
                className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
                onClick={(e) => { if (e.target === e.currentTarget) handleCloseMeasures() }}
            >
                <div className="relative w-full max-w-5xl h-[90vh] bg-neutral-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                    <button
                        onClick={handleCloseMeasures}
                        className="absolute top-3 right-3 z-20 w-10 h-10 bg-neutral-800/90 hover:bg-neutral-700 text-white rounded-full flex items-center justify-center transition-colors shadow-lg"
                        aria-label="Cerrar"
                    >
                        <i className="fa-solid fa-xmark text-xl"></i>
                    </button>

                    <div className="absolute top-3 left-3 z-20 flex items-center gap-2 bg-neutral-800/90 rounded-full shadow-lg p-1">
                        <button
                            onClick={zoomOut}
                            className="w-9 h-9 flex items-center justify-center text-white hover:bg-neutral-700 rounded-full transition-colors"
                            aria-label="Alejar"
                            title="Alejar"
                        >
                            <i className="fa-solid fa-minus"></i>
                        </button>
                        <button
                            onClick={resetZoom}
                            className="px-3 h-9 text-xs font-semibold text-white hover:bg-neutral-700 rounded-full transition-colors"
                            aria-label="Restablecer"
                            title="Restablecer"
                        >
                            {Math.round(measureScale * 100)}%
                        </button>
                        <button
                            onClick={zoomIn}
                            className="w-9 h-9 flex items-center justify-center text-white hover:bg-neutral-700 rounded-full transition-colors"
                            aria-label="Acercar"
                            title="Acercar"
                        >
                            <i className="fa-solid fa-plus"></i>
                        </button>
                    </div>

                    <div
                        ref={measureViewportRef}
                        className="flex-1 overflow-hidden relative select-none touch-none"
                        onMouseDown={handleMeasureMouseDown}
                        onMouseMove={handleMeasureMouseMove}
                        onMouseUp={handleMeasureMouseUp}
                        onMouseLeave={handleMeasureMouseUp}
                        onTouchStart={handleMeasureTouchStart}
                        onTouchMove={handleMeasureTouchMove}
                        onTouchEnd={handleMeasureTouchEnd}
                        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
                    >
                        <div
                            className="w-full h-full flex items-center justify-center"
                            style={{
                                transform: `translate(${measurePos.x}px, ${measurePos.y}px) scale(${measureScale})`,
                                transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                                transformOrigin: 'center center',
                            }}
                        >
                            <img
                                ref={measureImgRef}
                                src="./medidas-colchones-colchonetas-ama.jpeg"
                                alt="Medidas colchones y colchonetas Ama Sleep"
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
        )}
        </>
    )
}
