import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)

const STORAGE_KEY = 'amasleep_cart'

function loadStoredItems() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        const parsed = raw ? JSON.parse(raw) : []
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

export function CartProvider({ children }) {
    const [items, setItems] = useState(loadStoredItems)

    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
        } catch {
        }
    }, [items])

    const addItem = useCallback((item) => {
        const key = JSON.stringify({ id: item.id, sizes: item.sizes, foldable: item.foldable })
        setItems((prev) => {
            const existing = prev.find((i) => i.key === key)
            if (existing) {
                return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
            }
            return [...prev, { ...item, key, qty: 1 }]
        })
    }, [])

    const removeItem = useCallback((key) => {
        setItems((prev) => prev.filter((i) => i.key !== key))
    }, [])

    const clear = useCallback(() => setItems([]), [])

    const value = useMemo(() => ({
        items,
        addItem,
        removeItem,
        clear,
        count: items.reduce((total, item) => total + item.qty, 0),
    }), [items, addItem, removeItem, clear])

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
    const ctx = useContext(CartContext)
    if (!ctx) throw new Error('useCart must be used within a CartProvider')
    return ctx
}
