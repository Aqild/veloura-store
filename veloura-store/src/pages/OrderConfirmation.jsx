import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { rm, statusStyle } from '../data/format'

export default function OrderConfirmation() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { customer, ready } = useAuth()
  const [order, setOrder] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!ready || !customer) return
    const sid = params.get('session_id')
    api(`/orders/${id}${sid ? `?session_id=${encodeURIComponent(sid)}` : ''}`).then(setOrder).catch((e) => setErr(e.message))
  }, [id, ready, customer])

  if (ready && !customer) return <div className="py-32 text-center"><p>Please sign in to see this order.</p><Link to="/login" state={{ from: `/order/${id}` }} className="btn mt-6">Sign in</Link></div>
  if (err) return <div className="py-32 text-center"><p>{err}</p><Link to="/shop" className="btn mt-6">Back to shop</Link></div>
  if (!order) return <p className="py-32 text-center text-neutral-500">Loading...</p>

  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <h1 className="text-3xl font-medium">Thank you for your order</h1>
      <p className="mt-2 text-neutral-600">Your order number is</p>
      <p className="mt-1 text-2xl font-medium" data-testid="order-number">{order.number}</p>
      <p className="mt-3"><span className={`px-2 py-1 text-xs ${statusStyle[order.status]}`}>{order.status}</span></p>
      <ul className="mt-8 divide-y divide-neutral-200 border-y border-neutral-200 text-sm">
        {order.items.map((i, n) => (
          <li key={n} className="flex justify-between py-3"><span>{i.product_name}{i.size && ` (${i.size})`} × {i.quantity}</span><span>{rm(i.price * i.quantity)}</span></li>
        ))}
      </ul>
      <div className="mt-4 space-y-1 text-sm">
        <div className="flex justify-between"><span>Subtotal</span><span>{rm(order.subtotal)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{rm(order.shipping)}</span></div>
        <div className="flex justify-between pt-2 font-medium"><span>Total</span><span>{rm(order.total)}</span></div>
      </div>
      <p className="mt-6 text-sm text-neutral-600">We will deliver to: <span className="whitespace-pre-line">{order.ship_address}</span></p>
      <div className="mt-10 flex gap-3"><Link to="/shop" className="btn">Continue shopping</Link><Link to="/account" className="btn-outline">My account</Link></div>
    </div>
  )
}
