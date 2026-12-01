import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Search, ShoppingBag, Menu, X, ChevronDown, User } from 'lucide-react'
import { categories } from '../data/format'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

const link = 'text-sm font-medium hover:opacity-60 transition'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [searching, setSearching] = useState(false)
  const [q, setQ] = useState('')
  const { count } = useCart()
  const { customer } = useAuth()
  const nav = useNavigate()

  const submit = (e) => {
    e.preventDefault()
    nav(`/shop?q=${encodeURIComponent(q.trim())}`)
    setSearching(false); setMobile(false)
  }
  const shopLinks = [
    { to: '/shop', label: 'Shop all' },
    { to: '/shop?cat=perfume&gender=men', label: "Men's perfume" },
    { to: '/shop?cat=perfume&gender=women', label: "Women's perfume" },
    ...categories.filter((c) => c.key !== 'perfume').map((c) => ({ to: `/shop?cat=${c.key}`, label: c.label })),
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white" onMouseLeave={() => setOpen(false)}>
      <div className="mx-auto grid h-16 max-w-[1600px] grid-cols-3 items-center px-4 md:px-8">
        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/" className={link}>Home</NavLink>
          <div className="relative py-5" onMouseEnter={() => setOpen(true)}>
            <button className={`${link} flex items-center gap-1`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              Shop <ChevronDown size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
              <ul className="absolute left-0 top-full w-56 border border-neutral-200 bg-white py-3 shadow-sm">
                {shopLinks.map((l) => (
                  <li key={l.to}><Link to={l.to} onClick={() => setOpen(false)} className="block px-5 py-2 text-sm hover:bg-stone-50">{l.label}</Link></li>
                ))}
              </ul>
            )}
          </div>
        </nav>
        <button className="justify-self-start md:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu size={22} /></button>
        <Link to="/" className="justify-self-center text-xl font-bold tracking-tight">VELOURA</Link>
        <div className="flex items-center gap-5 justify-self-end">
          <button onClick={() => setSearching((s) => !s)} aria-label="Search"><Search size={20} /></button>
          <Link to={customer ? '/account' : '/login'} aria-label={customer ? 'My account' : 'Sign in'} className="relative">
            <User size={20} />
            {customer && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-black" />}
          </Link>
          <Link to="/cart" className="relative" aria-label="Shopping bag">
            <ShoppingBag size={20} />
            {count > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[10px] text-white">{count}</span>}
          </Link>
        </div>
      </div>
      {searching && (
        <form onSubmit={submit} className="border-t border-neutral-200 bg-white px-4 py-4 md:px-8">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="w-full bg-transparent text-lg outline-none" />
        </form>
      )}
      {mobile && (
        <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-white p-6 md:hidden">
          <button onClick={() => setMobile(false)} className="self-end" aria-label="Close menu"><X size={24} /></button>
          <form onSubmit={submit} className="mt-4 border-b border-black pb-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="w-full outline-none" />
          </form>
          <div className="mt-8 space-y-5 text-2xl font-medium" onClick={() => setMobile(false)}>
            <Link to="/" className="block">Home</Link>
            {shopLinks.map((l, i) => (
              <Link key={l.to} to={l.to} className={i === 0 ? 'block' : 'block pl-4 text-lg text-neutral-600'}>{l.label}</Link>
            ))}
            <Link to={customer ? '/account' : '/login'} className="block">{customer ? 'My account' : 'Sign in'}</Link>
          </div>
        </div>
      )}
    </header>
  )
}
