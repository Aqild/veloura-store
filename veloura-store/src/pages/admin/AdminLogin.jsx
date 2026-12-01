import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { api, ADMIN_KEY } from '../../api'

export default function AdminLogin() {
  const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')
  if (localStorage.getItem(ADMIN_KEY)) return <Navigate to="/admin/products" replace />
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    try {
      const { token } = await api('/admin/login', { method: 'POST', body: f })
      localStorage.setItem(ADMIN_KEY, token)
      nav('/admin/products', { replace: true })
    } catch (x) { setErr(x.message) }
  }
  const input = 'mt-1 w-full border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black'
  return (
    <div className="mx-auto max-w-sm px-4 py-24">
      <h1 className="text-2xl font-medium">Veloura admin</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <label className="block text-sm font-medium">Username<input type="text" required className={input} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label className="block text-sm font-medium">Password<input type="password" required className={input} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
        <button className="btn w-full">Sign in</button>
      </form>
    </div>
  )
}
