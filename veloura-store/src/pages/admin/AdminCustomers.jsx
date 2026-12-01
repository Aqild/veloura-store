import { useState } from 'react'
import useAdminData, { matches } from './useAdminData'
import { date } from '../../data/format'

export default function AdminCustomers() {
  const { data, error } = useAdminData('/admin/customers')
  const [q, setQ] = useState('')
  const rows = (data || []).filter((c) => matches(c, q, ['full_name', 'email', 'phone', 'address']))
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-medium">Customers <span className="text-base font-normal text-neutral-500">({data?.length ?? 0})</span></h1>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers" aria-label="Search customers" className="w-64 border border-neutral-300 bg-white px-3 py-2 text-sm" />
      </div>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      <div className="mt-6 overflow-x-auto bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 text-neutral-500"><tr>{['ID', 'Name', 'Email', 'Phone', 'Address', 'Orders', 'Joined'].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className="border-b border-neutral-100 align-top">
                <td className="px-4 py-3">{c.id}</td><td className="px-4 py-3">{c.full_name}</td><td className="px-4 py-3">{c.email}</td>
                <td className="px-4 py-3">{c.phone}</td><td className="max-w-xs whitespace-pre-line px-4 py-3">{c.address}</td>
                <td className="px-4 py-3">{c.order_count}</td><td className="whitespace-nowrap px-4 py-3">{date(c.created_at)}</td>
              </tr>
            ))}
            {data && !rows.length && <tr><td colSpan={7} className="px-4 py-8 text-center text-neutral-500">No customers found.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
