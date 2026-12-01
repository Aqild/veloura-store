import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useProducts } from './ProductsContext'
import { SHIPPING_FEE } from '../data/format'

const Ctx = createContext(null)
export const useCart = () => useContext(Ctx)
const KEY = 'veloura-cart'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }

// The cart lives in the browser (localStorage) until checkout. Each item is { id, size, qty }.
export function CartProvider({ children }) {
  const { products, loading } = useProducts()
  const [items, setItems] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)) } catch {} }, [items])

  const same = (a, id, size) => a.id === id && a.size === size
  const stockOf = (id) => products.find((p) => p.id === id)?.stock ?? Infinity
  const add = (id, size, qty = 1) => setItems((c) => {
    const have = c.find((i) => same(i, id, size))
    const inCart = c.filter((i) => i.id === id).reduce((n, i) => n + i.qty, 0)
    qty = Math.min(qty, stockOf(id) - inCart) // never above stock
    if (qty < 1) return c
    return have ? c.map((i) => (same(i, id, size) ? { ...i, qty: i.qty + qty } : i)) : [...c, { id, size, qty }]
  })
  const setQty = (id, size, qty) => setItems((c) => {
    const others = c.filter((i) => i.id === id && i.size !== size).reduce((n, i) => n + i.qty, 0)
    const max = Math.max(1, stockOf(id) - others)
    return c.map((i) => (same(i, id, size) ? { ...i, qty: Math.min(max, Math.max(1, qty)) } : i))
  })
  const remove = (id, size) => setItems((c) => c.filter((i) => !same(i, id, size)))
  const clear = () => setItems([])

  // Join with live product data (price and stock always come from the database, not the browser)
  const lines = useMemo(() => {
    if (loading) return []
    return items.map((i) => ({ ...i, product: products.find((p) => p.id === i.id) })).filter((l) => l.product)
  }, [items, products, loading])
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + l.qty * l.product.price, 0)
  const shipping = lines.length ? SHIPPING_FEE : 0
  return <Ctx.Provider value={{ lines, count, subtotal, shipping, total: subtotal + shipping, add, setQty, remove, clear }}>{children}</Ctx.Provider>
}
