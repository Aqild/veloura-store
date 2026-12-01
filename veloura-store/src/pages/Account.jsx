import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { date, rm, statusStyle } from '../data/format'

export default function Account() {
  const { customer, ready, logout } = useAuth()
  const nav = useNavigate()
  const [orders, setOrders] = useState(null)
  useEffect(() => { if (customer) api('/orders/mine').then(setOrders).catch(() => setOrders([])) }, [customer])

  if (!ready) return <p className="py-32 text-center text-neutral-500">Loading...</p>
  if (!customer) return <Navigate to="/login" state={{ from: '/account' }} replace />

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-medium">My account</h1>
        <button className="btn-outline !px-5 !py-2.5" onClick={() => { logout(); nav('/') }}>Sign out</button>
      </div>
      <dl className="mt-8 grid gap-4 border border-neutral-200 p-5 text-sm sm:grid-cols-2">
        <div><dt className="text-neutral-500">Name</dt><dd>{customer.full_name}</dd></div>
        <div><dt className="text-neutral-500">Email</dt><dd>{customer.email}</dd></div>
        <div><dt className="text-neutral-500">Phone</dt><dd>{customer.phone}</dd></div>
        <div><dt className="text-neutral-500">Address</dt><dd className="whitespace-pre-line">{customer.address}</dd></div>
      </dl>
      <h2 className="mt-12 text-xl font-medium">Past orders</h2>
      {!orders ? <p className="mt-4 text-sm text-neutral-500">Loading...</p> : !orders.length ? (
        <p className="mt-4 text-sm text-neutral-500">No orders yet. <Link to="/shop" className="underline">Start shopping</Link></p>
      ) : (
        <ul className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">
          {orders.map((o) => (
            <li key={o.id} className="py-4 text-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium">{o.number} <span className="ml-2 font-normal text-neutral-500">{date(o.created_at)}</span></p>
                <span className={`px-2 py-1 text-xs ${statusStyle[o.status]}`}>{o.status}</span>
              </div>
              <p className="mt-1 text-neutral-600">{o.items.map((i) => `${i.product_name}${i.size ? ` (${i.size})` : ''} × ${i.quantity}`).join(', ')}</p>
              <p className="mt-1">{rm(o.total)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
