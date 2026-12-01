import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const input = 'mt-1 w-full border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black'

function Field({ label, ...props }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {props.as === 'textarea' ? <textarea rows={3} {...props} as={undefined} className={input} /> : <input {...props} className={input} />}
    </label>
  )
}

function useAfterAuth() {
  const { state } = useLocation()
  return state?.from || '/account'
}

export function Login() {
  const { customer, login, ready } = useAuth()
  const nav = useNavigate()
  const after = useAfterAuth()
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  if (ready && customer) return <Navigate to={after} replace />
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await login(f.email, f.password); nav(after, { replace: true }) } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-medium">Sign in</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <Field label="Email" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Field label="Password" type="password" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
        <button className="btn w-full disabled:bg-neutral-400" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <p className="mt-6 text-sm text-neutral-600">New to Veloura? <Link to="/register" state={{ from: after }} className="font-medium text-black underline">Create an account</Link></p>
    </div>
  )
}

export function Register() {
  const { customer, register, ready } = useAuth()
  const nav = useNavigate()
  const after = useAfterAuth()
  const [f, setF] = useState({ fullName: '', phone: '', email: '', address: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  if (ready && customer) return <Navigate to={after} replace />
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await register(f); nav(after, { replace: true }) } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-medium">Create account</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <Field label="Full name" required autoComplete="name" value={f.fullName} onChange={set('fullName')} />
        <Field label="Phone number" type="tel" required autoComplete="tel" placeholder="012-345 6789" value={f.phone} onChange={set('phone')} />
        <Field label="Email" type="email" required autoComplete="email" value={f.email} onChange={set('email')} />
        <Field label="Delivery address" as="textarea" required autoComplete="street-address" value={f.address} onChange={set('address')} />
        <Field label="Password (at least 8 characters)" type="password" required minLength={8} autoComplete="new-password" value={f.password} onChange={set('password')} />
        {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
        <button className="btn w-full disabled:bg-neutral-400" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-sm text-neutral-600">Already have an account? <Link to="/login" state={{ from: after }} className="font-medium text-black underline">Sign in</Link></p>
    </div>
  )
}
