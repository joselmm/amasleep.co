import { useCallback, useEffect, useState } from 'react'
import { products } from './data/products.js'
import { CartProvider } from './context/CartContext.jsx'
import WhatsAppFloat from './components/WhatsAppFloat.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Catalog from './components/Catalog.jsx'
import HowToBuy from './components/HowToBuy.jsx'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import ProductModal from './components/ProductModal.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import PromoModal from './components/PromoModal.jsx'
import Snowfall from './components/Snowfall.jsx'

function productFromHash() {
    if (typeof window === 'undefined') return null
    const raw = decodeURIComponent(window.location.hash.replace(/^#/, ''))
    if (!raw) return null
    const id = raw.startsWith('producto/') ? raw.slice('producto/'.length) : raw
    return products.find((p) => p.id === id) || null
}

export default function App() {
    const [selectedProduct, setSelectedProduct] = useState(null)
    const [cartOpen, setCartOpen] = useState(false)
    const [bgMoved, setBgMoved] = useState(false)

    const openProduct = useCallback((id) => {
        const product = products.find((p) => p.id === id) || null
        if (!product) return
        setSelectedProduct(product)
        const target = `#producto/${product.id}`
        if (window.location.hash !== target) {
            window.history.pushState({ amaProduct: true }, '', target)
        }
    }, [])

    const closeProduct = useCallback(() => {
        setSelectedProduct(null)
        if (window.history.state && window.history.state.amaProduct) {
            window.history.back()
        } else if (window.location.hash.startsWith('#producto/')) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search)
        }
    }, [])

    const openCart = useCallback(() => setCartOpen(true), [])
    const closeCart = useCallback(() => setCartOpen(false), [])

    useEffect(() => {
        const syncFromHash = () => setSelectedProduct(productFromHash())
        syncFromHash()
        window.addEventListener('hashchange', syncFromHash)
        window.addEventListener('popstate', syncFromHash)
        return () => {
            window.removeEventListener('hashchange', syncFromHash)
            window.removeEventListener('popstate', syncFromHash)
        }
    }, [])

    useEffect(() => {
        const section = document.getElementById('catalogo')
        if (!section || typeof IntersectionObserver === 'undefined') return
        const observer = new IntersectionObserver(
            ([entry]) => setBgMoved(entry.isIntersecting),
            { threshold: 0.15 }
        )
        observer.observe(section)
        return () => observer.disconnect()
    }, [])

    return (
        <CartProvider>
            <div
                className="fixed inset-0 bg-cover bg-center"
                aria-hidden="true"
                style={{
                    zIndex: 0,
                    backgroundImage: `url("${import.meta.env.BASE_URL}fondo_gemini.jpg")`,
                    transform: bgMoved
                        ? 'scale(1.14) translate3d(-2.5%, -2.5%, 0)'
                        : 'scale(1.12) translate3d(0, 0, 0)',
                    transition: 'transform 4s ease-in-out',
                    willChange: 'transform',
                }}
            />
            <WhatsAppFloat />
            <Snowfall />
            <div className="relative z-10">
                <Header onOpenCart={openCart} />
                <main className="flex-grow">
                    <Hero onOpenProduct={openProduct} />
                    <Catalog onOpenProduct={openProduct} />
                    <HowToBuy />
                    <About />
                    <Contact />
                </main>
                <Footer />
            </div>
            <ProductModal product={selectedProduct} onClose={closeProduct} />
            <CartDrawer open={cartOpen} onClose={closeCart} />
            <PromoModal />
        </CartProvider>
    )
}
