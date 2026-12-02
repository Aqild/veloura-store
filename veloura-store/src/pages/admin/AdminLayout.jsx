import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingBag, Users, Mail, Store, LogOut } from 'lucide-react'
import { ADMIN_KEY } from '../../api'

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', Icon: Package },
  { to: '/admin/orders', label: 'Orders', Icon: ShoppingBag },
  { to: '/admin/customers', label: 'Customers', Icon: Users },
  { to: '/admin/subscribers', label: 'Subscribers', Icon: Mail },
]

export default function AdminLayout() {
  const nav = useNavigate()
  if (!localStorage.getItem(ADMIN_KEY)) return <Navigate to="/admin/login" replace />
  const signOut = () => { localStorage.removeItem(ADMIN_KEY); nav('/admin/login') }

  // Left panel keeps the original Veloura colours: white, grey and black.
  const item = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${isActive ? 'bg-black font-medium text-white' : 'text-neutral-600 hover:bg-neutral-100 hover:text-black'}`

  return (
    <div className="min-h-screen bg-stone-50 text-black md:pl-64">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-neutral-200 bg-white p-5 text-black md:flex">
        <Link to="/admin/dashboard" className="px-2 pb-8 pt-2 text-xl font-bold tracking-tight">VELOURA <span className="text-sm font-normal text-neutral-500">admin</span></Link>
        <nav className="flex flex-col gap-1" aria-label="Admin">
          {links.map(({ to, label, Icon }) => <NavLink key={to} to={to} className={item}><Icon size={18} />{label}</NavLink>)}
        </nav>
        <p className="mb-2 mt-10 px-4 text-xs font-medium tracking-wide text-neutral-400">STORE</p>
        <div className="flex flex-col gap-1">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-neutral-600 hover:bg-neutral-100 hover:text-black"><Store size={18} />View store</Link>
          <button onClick={signOut} className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-neutral-600 hover:bg-neutral-100 hover:text-black"><LogOut size={18} />Sign out</button>
        </div>
      </aside>

      {/* phone / tablet top bar */}
      <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white text-black md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/admin/dashboard" className="font-bold tracking-tight">VELOURA <span className="text-xs font-normal text-neutral-500">admin</span></Link>
          <div className="flex gap-4 text-sm"><Link to="/" className="underline">Store</Link><button onClick={signOut}>Sign out</button></div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3" aria-label="Admin">
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `whitespace-nowrap rounded-full px-4 py-2 text-sm ${isActive ? 'bg-black text-white' : 'bg-neutral-100 text-neutral-700'}`}>{label}</NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-[1500px] px-4 py-8 md:px-10 md:py-10"><Outlet /></main>
    </div>
  )
}
