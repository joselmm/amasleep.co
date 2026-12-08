import { useMemo, useState } from 'react'
import { WHATSAPP_NUMBER } from '../data/products.js'
import { useCart } from '../context/CartContext.jsx'
import { navidadPromoWaSuffix } from '../utils/promo.js'

export default function CartDrawer({ open, onClose }) {
    const { items, removeItem, clear, count } = useCart()
    const [note, setNote] = useState('')

    const waMessage = useMemo(() => {
        if (items.length === 0) return ''
        const lines = items.map((item, index) => {
            const sizes = item.sizes.length
                ? item.sizes.map((size) => `${size} cm`).join(', ')
                : 'por definir'
            const fold = item.foldable ? ' — Diseño: Plegable Tipo Libro' : ''
            const qty = item.qty > 1 ? ` (x${item.qty})` : ''
            return `${index + 1}) ${item.name} — Medidas: ${sizes}${fold}${qty}`
        })
        let message = `Hola, quisiera cotizar los siguientes productos:\n${lines.join('\n')}`
        if (note.trim()) message += `\n\nNota: ${note.trim()}`
        message += navidadPromoWaSuffix()
        return encodeURIComponent(message)
    }, [items, note])

    const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`

    return (
        <>
            <div
                className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />
            <aside
                className={`fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-2xl flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}
                aria-hidden={!open}>
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                        <i className="fa-solid fa-cart-shopping text-brand-500"></i>
                        Tu Carrito
                        <span className="text-sm font-bold text-white bg-brand-500 rounded-full px-2 py-0.5">{count}</span>
                    </h3>
                    <button onClick={onClose} className="w-9 h-9 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full flex items-center justify-center transition-colors" aria-label="Cerrar carrito">
                        <i className="fa-solid fa-xmark text-lg"></i>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                    {items.length === 0 ? (
                        <div className="text-center text-gray-400 pt-16 space-y-3">
                            <i className="fa-solid fa-cart-shopping text-5xl text-gray-200"></i>
                            <p className="text-sm">Tu carrito está vacío.<br />Explora el catálogo y agrega productos.</p>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.key} className="flex gap-3 bg-slate-50 border border-gray-100 rounded-2xl p-3">
                                <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-xl flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-gray-900 leading-tight">{item.name}</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        <strong className="text-gray-600">Medidas:</strong>{' '}
                                        {item.sizes.length ? item.sizes.map((s) => `${s} cm`).join(', ') : 'por definir'}
                                    </p>
                                    {item.foldable && (
                                        <p className="text-xs text-emerald-700 font-semibold mt-0.5"><i className="fa-solid fa-book-open mr-1"></i> Plegable Tipo Libro</p>
                                    )}
                                    <div className="flex items-center justify-between mt-2">
                                        <span className="text-xs text-gray-500">Cantidad: <strong className="text-gray-700">{item.qty}</strong></span>
                                        <button onClick={() => removeItem(item.key)} className="text-xs text-red-500 hover:text-red-700 font-semibold">
                                            <i className="fa-solid fa-trash-can mr-1"></i> Quitar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="border-t border-gray-100 px-5 py-4 space-y-3">
                        <div>
                            <label htmlFor="cart-note" className="text-xs font-semibold text-gray-600">Personaliza tu mensaje (opcional)</label>
                            <textarea
                                id="cart-note"
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                rows={2}
                                placeholder="Ej: Necesito entrega en Medellín, ¿manejan descuento por varias unidades?"
                                className="mt-1 w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-300 resize-none"
                            />
                        </div>
                        <a href={waLink} target="_blank" rel="noopener noreferrer" className="w-full bg-wa-green hover:bg-wa-hover text-white font-bold font-display py-3.5 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 text-sm transition-colors">
                            <i className="fa-brands fa-whatsapp text-xl"></i>
                            <span>Enviar Pedido por WhatsApp</span>
                        </a>
                        <button onClick={clear} className="w-full text-xs text-gray-500 hover:text-red-600 font-semibold transition-colors">
                            Vaciar carrito
                        </button>
                    </div>
                )}
            </aside>
        </>
    )
}
