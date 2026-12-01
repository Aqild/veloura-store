import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import { useProducts } from '../context/ProductsContext'
import { categories, catLabel, hasGender } from '../data/format'

export default function Shop() {
  const { products } = useProducts()
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') || '', gender = params.get('gender') || '', q = params.get('q') || '', sort = params.get('sort') || 'featured'

  const set = (changes) => {
    const n = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) v ? n.set(k, v) : n.delete(k)
    if (!hasGender(n.get('cat'))) n.delete('gender') // men/women only applies to perfume and t-shirts
    setParams(n)
  }

  const list = useMemo(() => {
    let r = products.filter((p) => (!cat || p.category === cat) && (!gender || p.gender === gender) &&
      (!q || p.name.toLowerCase().includes(q.toLowerCase())))
    if (sort === 'low') r = [...r].sort((a, b) => a.price - b.price)
    if (sort === 'high') r = [...r].sort((a, b) => b.price - a.price)
    return r
  }, [products, cat, gender, q, sort])

  const chip = (active) => `px-4 py-2 text-sm border transition ${active ? 'border-black bg-black text-white' : 'border-neutral-300 hover:border-black'}`
  const title = q ? `Results for “${q}”` : cat ? `${gender ? (gender === 'men' ? "Men's " : "Women's ") : ''}${catLabel(cat)}` : 'All products'

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-10 md:px-8">
      <h1 className="text-3xl font-medium">{title}</h1>
      <p className="mt-1 text-sm text-neutral-500">{list.length} products</p>
      <div className="mt-8 flex flex-col gap-4 border-y border-neutral-200 py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          <button className={chip(!cat)} onClick={() => set({ cat: '' })}>All</button>
          {categories.map((c) => <button key={c.key} className={chip(cat === c.key)} onClick={() => set({ cat: c.key })}>{c.label}</button>)}
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          {hasGender(cat) && (
            <select value={gender} onChange={(e) => set({ gender: e.target.value })} aria-label="For" className="border border-neutral-300 bg-white px-3 py-2">
              <option value="men">Men</option><option value="women">Women</option>
            </select>
          )}
          <select value={sort} onChange={(e) => set({ sort: e.target.value })} aria-label="Sort" className="border border-neutral-300 bg-white px-3 py-2">
            <option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option>
          </select>
        </div>
      </div>
      <div className="mt-8"><ProductGrid items={list} /></div>
    </div>
  )
}
