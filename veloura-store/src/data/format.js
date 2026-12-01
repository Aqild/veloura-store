export const rm = (n) => `RM ${Number(n).toFixed(2)}`
export const SHIPPING_FEE = 8
export const categories = [
  { key: 'perfume', label: 'Perfume' },
  { key: 'bags', label: 'Bags' },
  { key: 't-shirts', label: 'T-shirts' },
  { key: 'accessories', label: 'Accessories' },
]
export const hasGender = (cat) => cat === 'perfume' || cat === 't-shirts'
export const catLabel = (key) => categories.find((c) => c.key === key)?.label || key
export const date = (s) => new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' })
export const statusStyle = {
  pending: 'bg-amber-100 text-amber-800', paid: 'bg-green-100 text-green-800', shipped: 'bg-blue-100 text-blue-800',
  delivered: 'bg-neutral-200 text-neutral-800', cancelled: 'bg-red-100 text-red-700',
}
