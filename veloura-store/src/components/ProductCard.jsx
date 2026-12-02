import { Link } from 'react-router-dom'
import { rm } from '../data/format'
import Img from './Img'

export default function ProductCard({ p }) {
  const soldOut = p.stock <= 0
  return (
    <Link to={`/product/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-stone-100">
        <Img
          src={p.images[0]}
          alt={p.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {soldOut && <span className="absolute left-2 top-2 bg-white px-2 py-1 text-xs">Sold out</span>}
      </div>
      <h3 className="mt-3 text-sm">{p.name}</h3>
      <p className={`text-sm ${soldOut ? 'text-neutral-400' : 'text-neutral-600'}`}>{rm(p.price)}</p>
    </Link>
  )
}