import { useState } from 'react'
import useAdminData, { matches } from './useAdminData'
import { api } from '../../api'
import { categories, catLabel, hasGender, rm } from '../../data/format'
import Img from '../../components/Img'

const blank = { name: '', category: 'perfume', gender: 'men', price: '', stock: '', options: '', images: '', description: '' }
const toForm = (p) => ({ ...p, gender: p.gender || '', options: p.options.join(', '), images: p.images.join(', ') })
const input = 'mt-1 w-full border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-black'

function ProductForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState(initial)
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    try { await onSave(f) } catch (x) { setErr(x.message) }
  }
  return (
    <form onSubmit={submit} className="mt-6 grid gap-4 rounded-3xl border border-neutral-200 bg-white p-6 text-black md:grid-cols-2">
      <h2 className="text-lg font-medium md:col-span-2">{initial.id ? 'Edit product' : 'Add product'}</h2>
      <label className="text-sm font-medium">Name<input required className={input} value={f.name} onChange={set('name')} /></label>
      <label className="text-sm font-medium">Category
        <select className={input} value={f.category} onChange={set('category')}>{categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select>
      </label>
      {hasGender(f.category) && (
        <label className="text-sm font-medium">For<select className={input} value={f.gender} onChange={set('gender')}><option value="men">Men</option><option value="women">Women</option></select></label>
      )}
      <label className="text-sm font-medium">Price (RM)<input required type="number" min="0" step="0.01" className={input} value={f.price} onChange={set('price')} /></label>
      <label className="text-sm font-medium">Stock quantity<input required type="number" min="0" step="1" className={input} value={f.stock} onChange={set('stock')} /></label>
      <label className="text-sm font-medium">Sizes or volume (separate with commas)<input className={input} placeholder="S, M, L, XL   or   150 ml" value={f.options} onChange={set('options')} /></label>
      <label className="text-sm font-medium md:col-span-2">Photos (file paths, separate with commas; first one is the main photo)
        <input className={input} placeholder="/images/products/my-photo.webp, /images/products/my-photo-2.webp" value={f.images} onChange={set('images')} />
        <span className="mt-1 block text-xs font-normal text-neutral-500">Put the picture files in the folder public/images/products/ first.</span>
      </label>
      <label className="text-sm font-medium md:col-span-2">Description<textarea rows={3} className={input} value={f.description} onChange={set('description')} /></label>
      {err && <p className="text-sm text-red-600 md:col-span-2" role="alert">{err}</p>}
      <div className="flex gap-3 md:col-span-2"><button className="btn">Save</button><button type="button" className="btn-outline" onClick={onCancel}>Cancel</button></div>
    </form>
  )
}

export default function AdminProducts() {
  const { data, error, reload } = useAdminData('/admin/products')
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null) // null = list, object = form
  const rows = (data || []).filter((p) => matches(p, q, ['name', 'category', 'gender']))

  const save = async (f) => {
    const body = { ...f }
    if (f.id) await api(`/admin/products/${f.id}`, { method: 'PUT', body, admin: true })
    else await api('/admin/products', { method: 'POST', body, admin: true })
    setEditing(null); reload()
  }
  const del = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? Past orders keep their record.`)) return
    await api(`/admin/products/${p.id}`, { method: 'DELETE', admin: true }); reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Products <span className="text-base font-normal text-neutral-500">({data?.length ?? 0})</span></h1>
        <div className="flex gap-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="w-56 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm text-black" />
          <button className="rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700" onClick={() => setEditing(blank)}>Add product</button>
        </div>
      </div>
      {error && <p className="mt-4 text-red-600" role="alert">{error}</p>}
      {editing && <ProductForm key={editing.id || 'new'} initial={editing} onSave={save} onCancel={() => setEditing(null)} />}
      <div className="mt-6 overflow-x-auto rounded-3xl border border-neutral-200 bg-white text-black">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 text-neutral-500"><tr>{['', 'Name', 'Category', 'Price', 'Stock', ''].map((h, i) => <th key={i} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-neutral-100">
                <td className="px-4 py-2"><div className="h-14 w-11 bg-stone-100"><Img src={p.images[0]} alt="" className="h-full w-full object-cover" /></div></td>
                <td className="px-4 py-3">{p.name}</td>
                <td className="px-4 py-3">{catLabel(p.category)}{p.gender && ` (${p.gender})`}</td>
                <td className="px-4 py-3">{rm(p.price)}</td>
                <td className={`px-4 py-3 ${p.stock === 0 ? 'text-red-600' : ''}`}>{p.stock}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button className="mr-4 underline" onClick={() => { setEditing(toForm(p)); window.scrollTo(0, 0) }}>Edit</button>
                  <button className="text-red-600 underline" onClick={() => del(p)}>Delete</button>
                </td>
              </tr>
            ))}
            {data && !rows.length && <tr><td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No products found.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
