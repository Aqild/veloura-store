import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronRight, Banknote, ShoppingBag, Users, Mail, TriangleAlert } from 'lucide-react'
import useAdminData from './useAdminData'
import { rm } from '../../data/format'

const ACCENT = 'var(--accent)' // defined in src/index.css
const card = 'rounded-3xl border border-neutral-200 bg-white p-6'
const darkCard = 'rounded-3xl bg-black p-6 text-white'
const money = (n) => `RM ${Number(n).toLocaleString('en-MY', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
const short = (v) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : `${Math.round(v)}`)
const niceMax = (max) => { if (max <= 0) return 100; const mag = 10 ** (String(Math.ceil(max)).length - 1); return Math.ceil(max / mag) * mag }
const shortDate = (s) => new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })
const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

/* ---------- Store earnings: rounded bars, the best period is highlighted in lime ---------- */
function EarningsChart({ series }) {
  const values = series.map((s) => s.value)
  const peak = values.indexOf(Math.max(...values))
  const [hover, setHover] = useState(null)
  const active = hover ?? (values[peak] > 0 ? peak : -1)
  const top = niceMax(Math.max(...values))
  const ticks = [top, (top * 2) / 3, top / 3, 0]
  return (
    <div className="mt-8 flex gap-3">
      <div className="relative h-56 w-9 shrink-0 text-xs text-neutral-400" aria-hidden="true">
        {ticks.map((t, i) => <span key={i} className="absolute right-0 -translate-y-1/2" style={{ top: `${(i / 3) * 100}%` }}>{short(t)}</span>)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-56">
          {ticks.map((_, i) => <div key={i} className="absolute inset-x-0 border-t border-neutral-200" style={{ top: `${(i / 3) * 100}%` }} />)}
          <div className="absolute inset-0 flex items-end justify-around">
            {series.map((s, i) => {
              const pct = Math.max((s.value / top) * 100, 3)
              const isActive = i === active
              return (
                <div key={i} className="relative flex h-full flex-1 items-end justify-center" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} title={`${s.hint}: ${rm(s.value)}`}>
                  {isActive && s.value > 0 && (
                    <span className="absolute z-10 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold text-black" style={{ bottom: `calc(${pct}% + 10px)`, background: ACCENT }}>{money(s.value)}</span>
                  )}
                  <div
                    className="w-full max-w-[38px] rounded-full transition-all"
                    style={{
                      height: `${pct}%`,
                      background: isActive && s.value > 0 ? `repeating-linear-gradient(135deg, ${ACCENT} 0 8px, var(--accent-deep) 8px 16px)` : s.value > 0 ? '#e5e5e5' : '#f0f0f0',
                    }}
                  />
                </div>
              )
            })}
          </div>
        </div>
        <div className="mt-3 flex justify-around text-xs text-neutral-400">
          {series.map((s, i) => <span key={i} className="flex-1 text-center">{s.label}</span>)}
        </div>
      </div>
    </div>
  )
}

/* ---------- Orders per month, this year vs last year (smooth lines) ---------- */
function OrdersChart({ data }) {
  const W = 400, H = 180, L = 28, R = 12, T = 30, B = 26
  const max = Math.max(4, Math.ceil(Math.max(...data.thisYear, ...data.lastYear) / 4) * 4)
  const x = (i) => L + (i * (W - L - R)) / 11
  const y = (v) => T + (1 - v / max) * (H - T - B)
  const path = (arr) => arr.map((v, i) => {
    if (!i) return `M${x(0)},${y(v)}`
    const mx = (x(i - 1) + x(i)) / 2
    return `C${mx},${y(arr[i - 1])} ${mx},${y(v)} ${x(i)},${y(v)}`
  }).join(' ')
  const now = new Date().getMonth()
  const cur = data.thisYear[now]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="Orders per month, this year compared with last year">
      {[0, max / 2, max].map((t) => (
        <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#e5e5e5" /><text x={L - 6} y={y(t) + 3} textAnchor="end" fontSize="10.5" fill="#737373">{t}</text></g>
      ))}
      {data.labels.map((m, i) => <text key={m} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#737373">{m}</text>)}
      <path d={path(data.lastYear)} fill="none" style={{ stroke: ACCENT }} strokeWidth="3.5" strokeLinecap="round" />
      <path d={path(data.thisYear)} fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" />
      <line x1={x(now)} x2={x(now)} y1={y(cur) + 4} y2={H - B} stroke="#111" strokeDasharray="3 3" />
      <circle cx={x(now)} cy={y(cur)} r="4.5" fill="#111" stroke="#fff" strokeWidth="2" />
      <g transform={`translate(${Math.min(Math.max(x(now), 44), W - 44)}, ${Math.max(y(cur) - 20, 14)})`}>
        <rect x="-38" y="-12" width="76" height="22" rx="11" fill="#111" />
        <text textAnchor="middle" y="3" fontSize="11" fontWeight="600" fill="#fff">{cur} order{cur === 1 ? '' : 's'}</text>
      </g>
    </svg>
  )
}

/* ---------- Order status donut ---------- */
const STATUS_COLORS = { pending: ACCENT, paid: '#ffffff', shipped: '#a3a3a3', delivered: '#5f5f5f', cancelled: '#e0574f' }
function StatusDonut({ counts }) {
  const entries = Object.entries(counts)
  const total = entries.reduce((n, [, v]) => n + v, 0)
  const R = 54, C = 2 * Math.PI * R
  let offset = 0
  return (
    <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-center lg:flex-col xl:flex-row">
      <svg viewBox="0 0 140 140" className="h-36 w-36 shrink-0" role="img" aria-label="Orders by status">
        <circle cx="70" cy="70" r={R} fill="none" stroke="#262626" strokeWidth="14" />
        {total > 0 && entries.filter(([, v]) => v > 0).map(([k, v]) => {
          const len = (v / total) * C
          const seg = <circle key={k} cx="70" cy="70" r={R} fill="none" style={{ stroke: STATUS_COLORS[k] }} strokeWidth="14" strokeLinecap="butt" strokeDasharray={`${Math.max(len - 3, 0.1)} ${C}`} strokeDashoffset={-offset} transform="rotate(-90 70 70)" />
          offset += len
          return seg
        })}
        <text x="70" y="68" textAnchor="middle" fontSize="26" fontWeight="600" fill="#fff">{total}</text>
        <text x="70" y="86" textAnchor="middle" fontSize="10" fill="#a3a3a3">orders</text>
      </svg>
      <ul className="w-full space-y-2 text-sm">
        {entries.map(([k, v]) => (
          <li key={k} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: STATUS_COLORS[k] }} />
            <span className="capitalize">{k}</span>
            <span className="ml-auto text-neutral-300">{total ? ((v / total) * 100).toFixed(1) : '0.0'}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const Stat = ({ to, Icon, label, value, note }) => (
  <Link to={to} className={`${card} flex items-center gap-4 transition hover:bg-neutral-50`}>
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black text-white"><Icon size={20} /></span>
    <span className="min-w-0">
      <span className="block text-sm text-neutral-500">{label}</span>
      <span className="block truncate text-2xl font-semibold">{value}</span>
      {note && <span className="block text-xs leading-snug text-neutral-500">{note}</span>}
    </span>
  </Link>
)

const ArrowLink = ({ to, label, dark }) => (
  <Link to={to} aria-label={label} className={`flex h-9 w-16 items-center justify-center rounded-full border transition ${dark ? 'border-white text-white hover:bg-white hover:text-black' : 'border-black text-black hover:bg-black hover:text-white'}`}><ArrowRight size={18} /></Link>
)

export default function AdminDashboard() {
  const { data: d, error } = useAdminData('/admin/stats')
  const [period, setPeriod] = useState('week')
  const periods = [['week', 'Week'], ['month', 'Month'], ['year', 'Year']]

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Manage your store</h1>
          <p className="mt-2 text-sm text-neutral-600">Here you can track orders, customers and subscribers.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/" className="rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-neutral-100">View store</Link>
          <span className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-black" style={{ background: ACCENT }} aria-hidden="true">A</span>
        </div>
      </div>

      {error && <p className="mt-6 text-red-600" role="alert">{error}</p>}
      {!d && !error && <p className="mt-10 text-neutral-500">Loading dashboard…</p>}

      {d && (
        <div className="mt-8 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <Stat to="/admin/orders" Icon={Banknote} label="Revenue" value={money(d.revenue)} note="Excludes cancelled orders" />
            <Stat to="/admin/orders" Icon={ShoppingBag} label="Orders" value={d.orderCount} note={`${d.pending} pending`} />
            <Stat to="/admin/customers" Icon={Users} label="Customers" value={d.customers} note="Placed at least one order" />
            <Stat to="/admin/subscribers" Icon={Mail} label="Subscribers" value={d.subscribers + d.members} note={`${d.subscribers} subscribers · ${d.members} members`} />
          </div>

          {d.lowStock > 0 && (
            <Link to="/admin/products" className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-800 hover:bg-amber-100"><TriangleAlert size={16} />{d.lowStock} product{d.lowStock === 1 ? ' is' : 's are'} low on stock (5 or fewer left)</Link>
          )}

          <div className="grid gap-5 lg:grid-cols-3">
            <section className={`${card} lg:col-span-2`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-medium">Store Earnings</h2>
                  <p className="mt-2 max-w-xs text-xs text-neutral-500">Sales from every order that is not cancelled. Hover a bar to see the amount.</p>
                </div>
                <div className="flex rounded-full bg-neutral-100 p-1 text-sm text-black" role="tablist" aria-label="Period">
                  {periods.map(([k, label]) => (
                    <button key={k} role="tab" aria-selected={period === k} onClick={() => setPeriod(k)} className={`rounded-full px-4 py-1.5 font-medium ${period === k ? '' : 'hover:bg-neutral-200'}`} style={period === k ? { background: ACCENT } : undefined}>{label}</button>
                  ))}
                </div>
              </div>
              <EarningsChart key={period} series={d.earnings[period]} />
            </section>

            <section className={darkCard}>
              <div className="flex items-center justify-between"><h2 className="text-xl font-medium">Recent Orders</h2><ArrowLink to="/admin/orders" label="All orders" dark /></div>
              <div className="mt-3 border-t border-neutral-800 pt-2">
                {d.recentOrders.length === 0 && <p className="py-8 text-center text-sm text-neutral-400">No orders yet.</p>}
                {d.recentOrders.map((o, i) => {
                  const hi = i === 0
                  return (
                    <Link key={o.id} to="/admin/orders" className={`group mt-1 flex items-center gap-3 rounded-xl px-3 py-3 transition ${hi ? 'bg-accent text-black' : 'hover:bg-accent hover:text-black'}`}>
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${hi ? 'bg-black text-white' : 'bg-white text-black group-hover:bg-black group-hover:text-white'}`}><ShoppingBag size={16} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{o.customer}</span>
                        <span className={`block truncate text-[11px] ${hi ? 'text-neutral-700' : 'text-neutral-400 group-hover:text-neutral-700'}`}>{o.number} · {shortDate(o.created_at)}</span>
                      </span>
                      <span className="text-right">
                        <span className="block text-sm font-medium">{rm(o.total)}</span>
                        <span className={`block text-[11px] capitalize ${hi ? 'text-neutral-700' : 'text-neutral-400 group-hover:text-neutral-700'}`}>{o.status}</span>
                      </span>
                      <ChevronRight size={16} />
                    </Link>
                  )
                })}
              </div>
            </section>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <section className="rounded-3xl p-6 text-black" style={{ background: ACCENT }}>
              <div className="flex items-center justify-between"><h2 className="text-xl font-medium">Top Customers</h2><ArrowLink to="/admin/customers" label="All customers" /></div>
              <div className="mt-3 border-t border-black/30 pt-6">
                {d.topCustomers.length === 0 && <p className="py-6 text-center text-sm">No orders yet.</p>}
                <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                  {d.topCustomers.map((c) => (
                    <div key={c.name} className="text-center">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-black text-sm font-semibold text-white">{initials(c.name)}</span>
                      <p className="mt-2 break-words text-xs leading-tight">{c.name}</p>
                      <p className="mt-1 text-sm font-bold">{money(c.total)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className={card}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-medium">Orders</h2>
                <div className="space-y-1 text-xs">
                  <p className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-black" />{d.orders.thisYearLabel}</p>
                  <p className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: ACCENT }} />{d.orders.lastYearLabel}</p>
                </div>
              </div>
              <OrdersChart data={d.orders} />
            </section>

            <section className={darkCard}>
              <h2 className="text-xl font-medium">Order Status</h2>
              <StatusDonut counts={d.statusCounts} />
            </section>
          </div>
        </div>
      )}
    </>
  )
}
