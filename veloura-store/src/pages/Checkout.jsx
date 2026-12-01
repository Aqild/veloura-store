import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useProducts } from '../context/ProductsContext'
import { api } from '../api'
import { rm } from '../data/format'
import Img from '../components/Img'

export default function Checkout() {
  const { customer, ready } = useAuth()
  const { lines, subtotal, shipping, total, clear } = useCart()
  const { reload, loading } = useProducts()
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  if (!ready || loading) return <p className="py-32 text-center text-neutral-500">Loading...</p>
  // Checkout is only for signed-in customers
  if (!customer) return <Navigate to="/login" state={{ from: '/checkout' }} replace />
  if (!lines.length) return <Navigate to="/cart" replace />

  const place = async (payOnline) => {
    setErr(''); setBusy(true)
    try {
      const { order, checkoutUrl } = await api('/orders', {
        method: 'POST',
        body: { payOnline, items: lines.map((l) => ({ productId: l.id, size: l.size, quantity: l.qty })) },
      })
      clear()
      reload() // stock changed
      if (checkoutUrl) window.location.href = checkoutUrl
      else nav(`/order/${order.id}`, { replace: true })
    } catch (e) {
      setErr(e.message); reload()
    } finally { setBusy(false) }
  }

  return (
    <div className="mx-auto grid max-w-[1100px] gap-12 px-4 py-12 md:grid-cols-5 md:px-8">
      <div className="md:col-span-3">
        <h1 className="text-3xl font-medium">Checkout</h1>
        <h2 className="mt-8 font-medium">Delivery details</h2>
        <dl className="mt-3 space-y-2 border border-neutral-200 p-5 text-sm">
          <div><dt className="text-neutral-500">Name</dt><dd>{customer.full_name}</dd></div>
          <div><dt className="text-neutral-500">Phone</dt><dd>{customer.phone}</dd></div>
          <div><dt className="text-neutral-500">Email</dt><dd>{customer.email}</dd></div>
          <div><dt className="text-neutral-500">Address</dt><dd className="whitespace-pre-line">{customer.address}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-neutral-500">These come from your account.</p>
      </div>
      <aside className="h-fit bg-stone-50 p-6 md:col-span-2">
        <h2 className="font-medium">Order summary</h2>
        <ul className="mt-4 space-y-4">
          {lines.map(({ product: p, size, qty }) => (
            <li key={p.id + size} className="flex gap-3 text-sm">
              <div className="w-14 shrink-0 bg-stone-100"><Img src={p.images[0]} alt="" className="aspect-[4/5] w-full object-cover" /></div>
              <div className="flex-1"><p>{p.name}</p><p className="text-neutral-500">{size && `${size} · `}Qty {qty}</p></div>
              <p>{rm(p.price * qty)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-between text-sm"><span>Subtotal</span><span>{rm(subtotal)}</span></div>
        <div className="mt-2 flex justify-between text-sm"><span>Shipping (flat)</span><span>{rm(shipping)}</span></div>
        <div className="mt-4 flex justify-between border-t border-neutral-300 pt-4 font-medium"><span>Total</span><span>{rm(total)}</span></div>
        {err && <p className="mt-4 text-sm text-red-600" role="alert">{err}</p>}
        <button className="btn mt-6 w-full disabled:bg-neutral-400" disabled={busy} onClick={() => place(false)}>{busy ? 'Placing order...' : 'Place order'}</button>
        <button className="btn-outline mt-3 w-full disabled:opacity-50" disabled={busy} onClick={() => place(true)}>Pay with card (test mode)</button>
        <p className="mt-2 text-xs text-neutral-500">Card payment uses Stripe test mode. No real money is taken.</p>
        <Link to="/cart" className="mt-4 block text-center text-sm underline">Back to bag</Link>
      </aside>
    </div>
  )
}
