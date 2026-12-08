import { useState } from 'react'
import { isNavidadParaSonarPromo } from '../utils/promo.js'
import PreciosPromoModal from './PreciosPromoModal.jsx'

export default function Hero() {
    const [showPreciosPromo, setShowPreciosPromo] = useState(false)

    return (
        <>
        <section id="inicio"
                 className="py-12 lg:py-20 overflow-hidden relative border-b border-brand-100">
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl mx-auto space-y-6 text-center">
                        <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm text-brand-700 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide uppercase shadow-sm border border-white/60">
                            <i className="fa-solid fa-bed"></i> Colección Black &amp; White
                        </div>
                        <div className="bg-white/70 backdrop-blur-sm rounded-3xl px-6 py-8 shadow-sm border border-white/60">
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-normal font-script text-gray-900 leading-tight">
                                Tu descanso ideal, <br className="hidden sm:inline" />
                                <span className="text-brand-500">a un clic de distancia</span>
                            </h1>
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto font-normal leading-relaxed mt-6">
                                Diseñados para ofrecer el equilibrio perfecto entre confort, soporte ortopédico y durabilidad. Espumas de alta densidad y resortes de máxima calidad para un sueño reparador.
                                {isNavidadParaSonarPromo() && (
                                    <span className="block mt-3 font-semibold text-brand-600">
                                        🎄 Promoción “Navidad para Soñar”: 15% de descuento hasta el 25 de diciembre en todos nuestros colchones.{' '}
                                        <button
                                            type="button"
                                            onClick={() => setShowPreciosPromo(true)}
                                            className="inline-block mt-2 sm:mt-0 sm:ml-1 bg-wa-green hover:bg-wa-hover text-white font-semibold px-3 py-1.5 rounded-full text-sm transition-colors cursor-pointer align-middle"
                                        >
                                            Ver precios promoción
                                        </button>
                                    </span>
                                )}
                            </p>
                        </div>

                        {/* HERO ACTION BUTTONS */}
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                            <a href="https://wa.me/573128975247?text=Hola!%20Me%20interesa%20recibir%20informaci%C3%B3n%20y%20cotizar%20un%20colch%C3%B3n%20ama%20sleep."
                               target="_blank"
                               rel="noopener noreferrer"
                               className="w-full sm:w-auto bg-brand-500 hover:bg-brand-600 text-white font-bold font-display px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-3 text-lg">
                                <i className="fa-brands fa-whatsapp text-2xl text-wa-green bg-white rounded-full p-1"></i>
                                <span>COTIZA POR WHATSAPP AHORA</span>
                            </a>
                            <a href="#catalogo"
                               className="w-full sm:w-auto bg-white hover:bg-brand-50 text-brand-600 border-2 border-brand-200 font-semibold font-display px-8 py-4 rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2">
                                <span>Ver Catálogo Completo</span>
                                <i className="fa-solid fa-arrow-down"></i>
                            </a>
                        </div>

                        {/* HIGHLIGHT FEATURES */}
                        <div className="pt-8 grid grid-cols-3 gap-4 border-t border-white/60 max-w-lg mx-auto bg-white/70 backdrop-blur-sm rounded-2xl px-4 py-4 shadow-sm">
                            <div>
                                <p className="text-2xl font-black font-display text-brand-600">Hasta 5 años</p>
                                <p className="text-xs text-gray-500 font-medium">Garantía Directa</p>
                            </div>
                            <div>
                                <p className="text-2xl font-black font-display text-brand-600">Cassata / Resortes</p>
                                <p className="text-xs text-gray-500 font-medium">Tecnología Certificada</p>
                            </div>
                            <div>
                                <p className="text-2xl font-black font-display text-brand-600">Diseño Plegable</p>
                                <p className="text-xs text-gray-500 font-medium">Opción Tipo Libro</p>
                            </div>
                        </div>
                </div>
            </div>
        </section>
        {showPreciosPromo && <PreciosPromoModal onClose={() => setShowPreciosPromo(false)} />}
        </>
    )
}
