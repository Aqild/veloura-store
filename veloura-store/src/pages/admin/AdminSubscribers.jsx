import { useState } from 'react'
import useAdminData, { matches } from './useAdminData'
import { date } from '../../data/format'

const TABS = [['all', 'All'], ['subscriber', 'Subscribers'], ['member', 'Members']]

export default function AdminSubscribers() {
  const { data, error } = useAdminData('/admin/subscribers')
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('all')
  const count = (t) => (data || []).filter((r) => t === 'all' || r.type === t).length
  const rows = (data || []).filter((r) => (tab === 'all' || r.type === tab) && matches(r, q, ['name', 'email', 'phone']))
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Subscribers <span className="text-base font-normal text-neutral-500">({data?.length ?? 0})</span></h1>
          <p className="mt-2 max-w-2xl text-sm text-neutral-600">
            <b className="font-medium text-black">Subscriber</b> = signed up to the newsletter only. <b className="font-medium text-black">Member</b> = created an account but has not ordered yet.
            Once someone places an order they move to Customers.
          </p>
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search subscribers" aria-label="Search subscribers" className="w-64 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm text-black" />
      </div>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter">
        {TABS.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 text-sm ${tab === k ? 'bg-accent font-medium text-black' : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'}`}>{label} ({count(k)})</button>
        ))}
      </div>
      {error && <p className="mt-4 text-red-600" role="alert">{error}</p>}
      <div className="mt-6 overflow-x-auto rounded-3xl border border-neutral-200 bg-white text-black">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 text-neutral-500"><tr>{['Name', 'Email', 'Type', 'Newsletter', 'Phone', 'Joined'].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b border-neutral-100">
                <td className="px-4 py-3">{r.name || <span className="text-neutral-400">-</span>}</td>
                <td className="px-4 py-3">{r.email}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-3 py-1 text-xs font-medium ${r.type === 'member' ? 'bg-accent text-black' : 'bg-neutral-200 text-neutral-800'}`}>{r.type === 'member' ? 'Member' : 'Subscriber'}</span></td>
                <td className="px-4 py-3">{r.newsletter ? 'Yes' : 'No'}</td>
                <td className="px-4 py-3">{r.phone || <span className="text-neutral-400">-</span>}</td>
                <td className="whitespace-nowrap px-4 py-3">{date(r.joined)}</td>
              </tr>
            ))}
            {data && !rows.length && <tr><td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No one here yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
