import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { ADMIN_KEY } from '../../api'

export default function AdminLayout() {
  const nav = useNavigate()
  if (!localStorage.getItem(ADMIN_KEY)) return <Navigate to="/admin/login" replace />
  const tab = ({ isActive }) => `px-4 py-2 text-sm border-b-2 ${isActive ? 'border-black font-medium' : 'border-transparent text-neutral-500 hover:text-black'}`
  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-4 md:px-8">
          <Link to="/admin/products" className="font-bold tracking-tight">VELOURA <span className="font-normal text-neutral-500">admin</span></Link>
          <div className="flex gap-4 text-sm">
            <Link to="/" className="underline">View store</Link>
            <button onClick={() => { localStorage.removeItem(ADMIN_KEY); nav('/admin/login') }}>Sign out</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1400px] px-4 md:px-8">
          <NavLink to="/admin/products" className={tab}>Products</NavLink>
          <NavLink to="/admin/orders" className={tab}>Orders</NavLink>
          <NavLink to="/admin/customers" className={tab}>Customers</NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-[1400px] px-4 py-8 md:px-8"><Outlet /></main>
    </div>
  )
}
