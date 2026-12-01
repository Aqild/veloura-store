import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { rm } from '../data/format'
import Img from '../components/Img'

export default function Cart() {
  const { lines, subtotal, shipping, total, setQty, remove } = useCart()
  const { customer } = useAuth()
  const nav = useNavigate()
  // Checkout needs a signed-in customer: guests are sent to sign in first, then brought back to checkout
  const goCheckout = () => nav(customer ? '/checkout' : '/login', { state: { from: '/checkout' } })

  if (!lines.length) return (
    <div className="mx-auto max-w-md px-4 py-32 text-center">
      <h1 className="text-2xl font-medium">Your bag is empty</h1>
      <p className="mt-2 text-sm text-neutral-500">Items you add will appear here.</p>
      <Link to="/shop" className="btn mt-8">Continue Shopping</Link>
    </div>
  )
  return (
    <div className="mx-auto grid max-w-[1200px] gap-12 px-4 py-12 md:grid-cols-3 md:px-8">
      <div className="md:col-span-2">
        <h1 className="mb-6 text-3xl font-medium">Shopping bag</h1>
        <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
          {lines.map(({ product: p, size, qty }) => (
            <li key={p.id + size} className="flex gap-4 py-6">
              <Link to={`/product/${p.slug}`} className="w-24 shrink-0 bg-stone-100 md:w-28"><Img src={p.images[0]} alt={p.name} className="aspect-[4/5] w-full object-cover" /></Link>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link to={`/product/${p.slug}`} className="text-sm font-medium">{p.name}</Link>
                    {size && <p className="text-sm text-neutral-500">{size}</p>}
                    {p.stock <= 0 && <p className="text-sm text-red-600">Sold out: remove to continue</p>}
                  </div>
                  <button onClick={() => remove(p.id, size)} aria-label={`Remove ${p.name}`}><X size={18} /></button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center border border-neutral-300">
                    <button className="p-2.5" onClick={() => setQty(p.id, size, qty - 1)} aria-label="Decrease"><Minus size={14} /></button>
                    <span className="w-8 text-center text-sm">{qty}</span>
                    <button className="p-2.5" onClick={() => setQty(p.id, size, qty + 1)} aria-label="Increase"><Plus size={14} /></button>
                  </div>
                  <p className="text-sm">{rm(p.price * qty)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit bg-stone-50 p-6">
        <h2 className="font-medium">Order summary</h2>
        <div className="mt-4 flex justify-between text-sm"><span>Subtotal</span><span>{rm(subtotal)}</span></div>
        <div className="mt-2 flex justify-between text-sm"><span>Shipping</span><span>{rm(shipping)}</span></div>
        <div className="mt-4 flex justify-between border-t border-neutral-300 pt-4 font-medium"><span>Total</span><span>{rm(total)}</span></div>
        <button className="btn mt-6 w-full disabled:bg-neutral-300" onClick={goCheckout} disabled={lines.some((l) => l.product.stock <= 0)}>Checkout</button>
        {!customer && <p className="mt-2 text-xs text-neutral-500">You will be asked to sign in first.</p>}
        <Link to="/shop" className="btn-outline mt-3 w-full">Continue Shopping</Link>
      </aside>
    </div>
  )
}
