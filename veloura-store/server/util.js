export const slugify = (s) =>
  String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export const orderNumber = (id) => `VL-${String(id).padStart(5, '0')}`
export const SHIPPING_FEE = 8
export const CATEGORIES = ['perfume', 'bags', 't-shirts', 'accessories']
export const STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled']
