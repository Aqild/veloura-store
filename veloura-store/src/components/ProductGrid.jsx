import ProductCard from './ProductCard'
import { useProducts } from '../context/ProductsContext'

export default function ProductGrid({ items, cols = 'lg:grid-cols-4' }) {
  const { loading, error } = useProducts()
  if (loading) return <p className="py-24 text-center text-neutral-500">Loading products...</p>
  if (error) return <p className="py-24 text-center text-red-600" role="alert">{error}</p>
  if (!items.length) return <p className="py-24 text-center text-neutral-500">No products match your search or filters.</p>
  return <div className={`grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-4 ${cols}`}>{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
}
