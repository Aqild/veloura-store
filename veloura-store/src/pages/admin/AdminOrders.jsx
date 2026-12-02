import { useState } from 'react'
import useAdminData, { matches } from './useAdminData'
import { api } from '../../api'
import { date, rm, statusStyle } from '../../data/format'

const STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled']

export default function AdminOrders() {
  const { data, error, reload } = useAdminData('/admin/orders')
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')
  const rows = (data || []).filter((o) => matches(o, q, ['number', 'customer', 'email', 'status']))

  const setStatus = async (id, status) => {
    setMsg('')
    try { await api(`/admin/orders/${id}/status`, { method: 'PUT', body: { status }, admin: true }); reload() } catch (e) { setMsg(e.message) }
  }
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Orders <span className="text-base font-normal text-neutral-500">({data?.length ?? 0})</span></h1>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search orders" aria-label="Search orders" className="w-64 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm text-black" />
      </div>
      {(error || msg) && <p className="mt-4 text-red-600" role="alert">{error || msg}</p>}
      <div className="mt-6 overflow-x-auto rounded-3xl border border-neutral-200 bg-white text-black">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 text-neutral-500"><tr>{['Order', 'Date', 'Customer', 'Items', 'Total', 'Status'].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className="border-b border-neutral-100 align-top">
                <td className="whitespace-nowrap px-4 py-3 font-medium">{o.number}</td>
                <td className="whitespace-nowrap px-4 py-3">{date(o.created_at)}</td>
                <td className="px-4 py-3">{o.customer}<br /><span className="text-neutral-500">{o.email}</span><br /><span className="whitespace-pre-line text-xs text-neutral-500">{o.ship_address}</span></td>
                <td className="px-4 py-3">{o.items.map((i, n) => <div key={n}>{i.product_name}{i.size && ` (${i.size})`} × {i.quantity}</div>)}</td>
                <td className="whitespace-nowrap px-4 py-3">{rm(o.total)}</td>
                <td className="px-4 py-3">
                  <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} aria-label={`Status of ${o.number}`} className={`border border-neutral-300 px-2 py-1 ${statusStyle[o.status]}`}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {data && !rows.length && <tr><td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No orders found.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
