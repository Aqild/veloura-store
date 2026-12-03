import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Instagram, Facebook, Youtube, Plus } from 'lucide-react'
import { api } from '../api'

const info = {
  'Shipping & returns': 'Flat Rate: RM 8.00 shipping across Malaysia. Delivery takes 2-4 working days. Unopened items can be returned within 7 days.',
  'About Veloura': 'Veloura is a minimalist label for perfume, bags, t-shirts and accessories. More than a fragrance, a feeling.',
}

export default function Footer() {
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState(null)
  const submit = async (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setMsg({ ok: false, t: 'Enter a valid email address.' })
    try {
      await api('/subscribe', { method: 'POST', body: { email } })
      setMsg({ ok: true, t: 'Thank you, you are on the list.' }); setEmail('')
    } catch (err) { setMsg({ ok: false, t: err.message }) }
  }
  return (
    <footer className="mt-24 border-t border-neutral-200 bg-stone-50">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-4 py-16 md:grid-cols-2 md:px-8">
        <div>
          <h2 className="text-2xl font-medium">Get first access to new scents</h2>
          <p className="mt-2 max-w-md text-sm text-neutral-600">New releases and restocks, sent to your inbox.</p>
          <form onSubmit={submit} noValidate className="mt-6 flex max-w-md border-b border-black">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" aria-label="Email address" className="flex-1 bg-transparent py-3 text-sm outline-none" />
            <button className="px-2 text-sm font-medium">Subscribe</button>
          </form>
          {msg && <p className={`mt-2 text-sm ${msg.ok ? 'text-green-700' : 'text-red-600'}`} role="status">{msg.t}</p>}
        </div>
        <div className="divide-y divide-neutral-300 border-y border-neutral-300">
          {Object.entries(info).map(([k, v]) => (
            <details key={k} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">{k}<Plus size={16} className="transition group-open:rotate-45" /></summary>
              <p className="mt-3 max-w-md text-sm text-neutral-600">{v}</p>
            </details>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-4 border-t border-neutral-200 px-4 py-6 text-xs text-neutral-500 md:flex-row md:px-8">
        <p>© {new Date().getFullYear()} VELOURA. All rights reserved. <Link to="/admin" className="ml-2 underline-offset-2 hover:underline">Admin</Link></p>
        <div className="flex gap-5 text-black">
          <a href="https://instagram.com" aria-label="Instagram"><Instagram size={18} /></a>
          <a href="https://facebook.com" aria-label="Facebook"><Facebook size={18} /></a>
          <a href="https://youtube.com" aria-label="YouTube"><Youtube size={18} /></a>
        </div>
      </div>
    </footer>
  )
}
