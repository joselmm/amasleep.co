import { useEffect, useState } from 'react'
import { isNavidadParaSonarPromo } from '../utils/promo.js'

export default function PromoModal() {
    const [open, setOpen] = useState(() => isNavidadParaSonarPromo())

    useEffect(() => {
        if (!open) return
        document.body.style.overflow = 'hidden'
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setOpen(false)
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => {
            document.body.style.overflow = 'auto'
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [open])

    if (!open) return null

    return (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
             role="dialog"
             aria-modal="true"
             aria-label="Promoción Navidad para Soñar"
             onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
            <div className="relative w-full max-w-2xl my-8">
                <button onClick={() => setOpen(false)}
                        aria-label="Cerrar promoción"
                        className="absolute -top-3 -right-3 z-10 w-10 h-10 bg-white hover:bg-gray-100 text-gray-700 rounded-full shadow-lg flex items-center justify-center transition-colors cursor-pointer">
                    <i className="fa-solid fa-xmark text-xl"></i>
                </button>
                <img src="banner_navidad_2026.jpeg"
                     alt="Promoción Navidad para Soñar"
                     className="w-full h-auto rounded-3xl shadow-2xl" />
            </div>
        </div>
    )
}
