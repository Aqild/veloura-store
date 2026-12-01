import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Minus, Plus } from 'lucide-react'
import ProductGrid from '../components/ProductGrid'
import Img from '../components/Img'
import { useProducts } from '../context/ProductsContext'
import { useCart } from '../context/CartContext'
import { rm } from '../data/format'

export default function Product() {
  const { slug } = useParams()
  const { products, loading } = useProducts()
  const p = products.find((x) => x.slug === slug)
  const { add, lines } = useCart()
  const [size, setSize] = useState(null)
  const [qty, setQty] = useState(1)
  const [img, setImg] = useState(0)
  const [added, setAdded] = useState(false)
  const [warn, setWarn] = useState(false)

  // reset the form when moving to another product; pre-select the size if there is only one option
  useEffect(() => { setSize(p?.options.length === 1 ? p.options[0] : null); setQty(1); setImg(0); setWarn(false) }, [slug, p?.id])

  if (loading) return <p className="py-32 text-center text-neutral-500">Loading...</p>
  if (!p) return <div className="py-32 text-center"><p>Product not found.</p><Link to="/shop" className="btn mt-6">Back to shop</Link></div>

  const soldOut = p.stock <= 0
  const inCart = lines.filter((l) => l.id === p.id).reduce((n, l) => n + l.qty, 0)
  const left = Math.max(0, p.stock - inCart)
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4)
  const label = p.category === 'perfume' ? 'Volume' : 'Size'

  const onAdd = () => {
    if (p.options.length && !size) return setWarn(true)
    add(p.id, size || '', qty); setAdded(true); setTimeout(() => setAdded(false), 1800)
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 md:px-8">
      <div className="grid gap-8 md:grid-cols-12 md:gap-12">
        <div className="grid gap-3 md:col-span-7 md:grid-cols-[80px_1fr]">
          {p.images.length > 1 && (
            <div className="order-2 flex gap-3 md:order-1 md:flex-col">
              {p.images.map((s, i) => (
                <button key={i} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`} className={`aspect-[4/5] w-20 overflow-hidden border ${img === i ? 'border-black' : 'border-transparent'}`}><Img src={s} alt="" className="h-full w-full object-cover" /></button>
              ))}
            </div>
          )}
          <div className={`order-1 aspect-[4/5] overflow-hidden bg-stone-100 md:order-2 ${p.images.length > 1 ? '' : 'md:col-span-2'}`}><Img src={p.images[img]} alt={p.name} className="h-full w-full object-cover" /></div>
        </div>
        <div className="md:sticky md:top-24 md:col-span-5 md:self-start">
          <h1 className="text-3xl font-medium">{p.name}</h1>
          <p className="mt-2 text-lg">{rm(p.price)}</p>
          <p className={`mt-1 text-sm ${soldOut ? 'text-red-600' : p.stock <= 5 ? 'text-amber-700' : 'text-green-700'}`}>{soldOut ? 'Sold out' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}</p>
          <p className="mt-6 text-sm leading-relaxed text-neutral-600">{p.description}</p>

          {p.options.length > 0 && (
            <>
              <p className="mt-8 text-sm font-medium">{label}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {p.options.map((s) => (
                  <button key={s} disabled={soldOut} onClick={() => { setSize(s); setWarn(false) }} aria-pressed={size === s}
                    className={`h-11 min-w-14 border px-3 text-sm transition disabled:opacity-30 ${size === s ? 'border-black bg-black text-white' : 'border-neutral-300 hover:border-black'}`}>{s}</button>
                ))}
              </div>
              {warn && <p className="mt-2 text-sm text-red-600" role="alert">Select a {label.toLowerCase()} to add this to your bag.</p>}
            </>
          )}

          <p className="mt-6 text-sm font-medium">Quantity</p>
          <div className="mt-2 inline-flex items-center border border-neutral-300">
            <button className="p-3" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease"><Minus size={14} /></button>
            <span className="w-10 text-center text-sm">{qty}</span>
            <button className="p-3" onClick={() => setQty((q) => Math.min(Math.max(1, left), q + 1))} aria-label="Increase"><Plus size={14} /></button>
          </div>
          <button onClick={onAdd} disabled={soldOut || left === 0} className="btn mt-8 w-full disabled:bg-neutral-300">
            {soldOut ? 'Sold out' : left === 0 ? 'All available stock is in your bag' : added ? 'Added to bag' : 'Add to Cart'}
          </button>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 text-2xl font-medium">You may also like</h2>
          <ProductGrid items={related} />
        </section>
      )}
    </div>
  )
}
