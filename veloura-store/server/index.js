import 'dotenv/config'
import express from 'express'
import bcrypt from 'bcryptjs'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import db from './db.js'
import './seed.js' // creates the 20 launch products and the admin account on the first run
import { sign, requireCustomer, requireAdmin } from './auth.js'
import { slugify, orderNumber, SHIPPING_FEE, CATEGORIES, STATUSES } from './util.js'

const app = express()
app.use(express.json({ limit: '100kb' }))

const CLIENT_URL = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '')
const bad = (res, msg, code = 400) => res.status(code).json({ error: msg })
const str = (v) => (typeof v === 'string' ? v.trim() : '')

// ---------- helpers ----------
const productOut = (p) => ({ ...p, options: JSON.parse(p.options), images: JSON.parse(p.images) })
const customerOut = ({ password_hash, ...c }) => c

function loadOrder(id) {
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(id)
  if (!o) return null
  o.number = orderNumber(o.id)
  o.items = db.prepare('SELECT product_id, product_name, size, quantity, price FROM order_items WHERE order_id = ?').all(id)
  return o
}

// ---------- health check (shows which code version is live; never shows passwords) ----------
app.get('/api/health', (req, res) => res.json({
  ok: true,
  version: 'admin-sync-v2',
  adminEmailSet: Boolean(process.env.ADMIN_EMAIL),
  adminPasswordSet: Boolean(process.env.ADMIN_PASSWORD),
  adminPasswordLength: String(process.env.ADMIN_PASSWORD || '').trim().length,
  adminCount: db.prepare('SELECT COUNT(*) AS n FROM admins').get().n,
  adminUsernameHint: (() => { const e = db.prepare('SELECT email FROM admins LIMIT 1').get()?.email || ''; return e ? e.slice(0, 2) + '***' + e.slice(e.indexOf('@')) + ' (' + e.length + ' characters)' : '' })(),
}))

// ---------- public: products ----------
app.get('/api/products', (req, res) => {
  const { category, gender, q, sort } = req.query
  const where = [], args = []
  if (category) { where.push('category = ?'); args.push(category) }
  if (gender) { where.push('gender = ?'); args.push(gender) }
  if (q) { where.push('name LIKE ?'); args.push(`%${q}%`) }
  const order = sort === 'low' ? 'price ASC, id' : sort === 'high' ? 'price DESC, id' : 'id'
  const rows = db.prepare(`SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order}`).all(...args)
  res.json(rows.map(productOut))
})

app.get('/api/products/:slug', (req, res) => {
  const p = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug)
  p ? res.json(productOut(p)) : bad(res, 'Product not found.', 404)
})

// ---------- customers: sign-up / sign-in ----------
app.post('/api/auth/register', (req, res) => {
  const full_name = str(req.body.fullName), phone = str(req.body.phone), email = str(req.body.email).toLowerCase()
  const address = str(req.body.address), password = String(req.body.password || '')
  if (!full_name || !phone || !email || !address) return bad(res, 'Please fill in every field.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad(res, 'Enter a valid email address.')
  if (!/^[0-9+\-\s]{8,15}$/.test(phone)) return bad(res, 'Enter a valid phone number.')
  if (password.length < 8) return bad(res, 'Password must be at least 8 characters.')
  if (db.prepare('SELECT id FROM customers WHERE email = ?').get(email)) return bad(res, 'That email is already registered. Try signing in.', 409)
  const info = db.prepare('INSERT INTO customers (full_name, phone, email, address, password_hash) VALUES (?,?,?,?,?)')
    .run(full_name, phone, email, address, bcrypt.hashSync(password, 10))
  const c = db.prepare('SELECT * FROM customers WHERE id = ?').get(info.lastInsertRowid)
  res.status(201).json({ token: sign({ role: 'customer', id: c.id }), customer: customerOut(c) })
})

app.post('/api/auth/login', (req, res) => {
  const c = db.prepare('SELECT * FROM customers WHERE email = ?').get(str(req.body.email).toLowerCase())
  if (!c || !bcrypt.compareSync(String(req.body.password || ''), c.password_hash)) return bad(res, 'Wrong email or password.', 401)
  res.json({ token: sign({ role: 'customer', id: c.id }), customer: customerOut(c) })
})

app.get('/api/auth/me', requireCustomer, (req, res) => {
  const c = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.user.id)
  c ? res.json(customerOut(c)) : bad(res, 'Please sign in.', 401)
})

// ---------- newsletter: anyone can subscribe with just an email ----------
const subscribeHits = new Map() // very small rate limit: 10 per minute per address
app.post('/api/subscribe', (req, res) => {
  const ip = req.ip || 'x', now = Date.now()
  const hits = (subscribeHits.get(ip) || []).filter((t) => now - t < 60000)
  if (hits.length >= 10) return bad(res, 'Too many tries. Please wait a minute.', 429)
  subscribeHits.set(ip, [...hits, now])
  const email = str(req.body.email).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return bad(res, 'Enter a valid email address.')
  db.prepare('INSERT OR IGNORE INTO subscribers (email) VALUES (?)').run(email)
  res.status(201).json({ ok: true })
})

// ---------- stripe (optional, test mode) ----------
let stripe = null
if (process.env.STRIPE_SECRET_KEY) {
  const { default: Stripe } = await import('stripe')
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  console.log('Stripe is on (use test keys only while building).')
}

// ---------- orders (signed-in customers) ----------
app.post('/api/orders', requireCustomer, async (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : []
  if (!items.length) return bad(res, 'Your bag is empty.')
  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.user.id)
  if (!customer) return bad(res, 'Please sign in.', 401)

  let orderId
  try {
    orderId = db.transaction(() => {
      const lines = []
      for (const it of items) {
        const qty = Number(it.quantity)
        const p = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(it.productId))
        if (!p) throw new Error('A product in your bag no longer exists.')
        if (!Number.isInteger(qty) || qty < 1) throw new Error('Invalid quantity.')
        const options = JSON.parse(p.options)
        const size = str(it.size)
        if (options.length && !options.includes(size)) throw new Error(`Choose a size for ${p.name}.`)
        lines.push({ p, size: options.length ? size : '', qty })
      }
      // stock is per product (all sizes together)
      const wanted = new Map()
      for (const l of lines) wanted.set(l.p.id, (wanted.get(l.p.id) || 0) + l.qty)
      for (const [id, qty] of wanted) {
        const p = db.prepare('SELECT name, stock FROM products WHERE id = ?').get(id)
        if (p.stock < qty) throw new Error(p.stock === 0 ? `${p.name} is sold out.` : `Only ${p.stock} of ${p.name} left.`)
      }
      const subtotal = lines.reduce((n, l) => n + l.p.price * l.qty, 0)
      const info = db.prepare(`INSERT INTO orders (customer_id, subtotal, shipping, total, ship_name, ship_phone, ship_address)
        VALUES (?,?,?,?,?,?,?)`).run(customer.id, subtotal, SHIPPING_FEE, subtotal + SHIPPING_FEE, customer.full_name, customer.phone, customer.address)
      const insItem = db.prepare('INSERT INTO order_items (order_id, product_id, product_name, size, quantity, price) VALUES (?,?,?,?,?,?)')
      for (const l of lines) insItem.run(info.lastInsertRowid, l.p.id, l.p.name, l.size, l.qty, l.p.price)
      for (const [id, qty] of wanted) db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(qty, id)
      return info.lastInsertRowid
    })()
  } catch (e) {
    return bad(res, e.message)
  }

  const order = loadOrder(orderId)
  let checkoutUrl = null
  if (stripe && req.body.payOnline) {
    try {
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: customer.email,
        line_items: [
          ...order.items.map((i) => ({
            quantity: i.quantity,
            price_data: { currency: 'myr', unit_amount: Math.round(i.price * 100), product_data: { name: i.size ? `${i.product_name} (${i.size})` : i.product_name } },
          })),
          { quantity: 1, price_data: { currency: 'myr', unit_amount: SHIPPING_FEE * 100, product_data: { name: 'Shipping' } } },
        ],
        success_url: `${CLIENT_URL}/order/${order.id}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${CLIENT_URL}/order/${order.id}`,
      })
      db.prepare('UPDATE orders SET stripe_session_id = ? WHERE id = ?').run(session.id, order.id)
      checkoutUrl = session.url
    } catch (e) {
      console.error('Stripe error:', e.message) // the order still exists as "pending"
    }
  }
  res.status(201).json({ order, checkoutUrl })
})

app.get('/api/orders/mine', requireCustomer, (req, res) => {
  const ids = db.prepare('SELECT id FROM orders WHERE customer_id = ? ORDER BY id DESC').all(req.user.id)
  res.json(ids.map(({ id }) => loadOrder(id)))
})

app.get('/api/orders/:id', requireCustomer, async (req, res) => {
  let order = loadOrder(Number(req.params.id))
  if (!order || order.customer_id !== req.user.id) return bad(res, 'Order not found.', 404)
  // Coming back from Stripe: confirm the test payment and mark the order paid
  const sid = str(req.query.session_id)
  if (stripe && sid && sid === order.stripe_session_id && order.status === 'pending') {
    try {
      const session = await stripe.checkout.sessions.retrieve(sid)
      if (session.payment_status === 'paid') {
        db.prepare("UPDATE orders SET status = 'paid' WHERE id = ?").run(order.id)
        order = loadOrder(order.id)
      }
    } catch (e) { console.error('Stripe error:', e.message) }
  }
  res.json(order)
})

// ---------- admin ----------
app.post('/api/admin/login', (req, res) => {
  const a = db.prepare('SELECT * FROM admins WHERE email = ?').get(str(req.body.email).toLowerCase())
  if (!a) return bad(res, 'Username not found. Use the ADMIN_EMAIL value from Render.', 401)
  if (!bcrypt.compareSync(String(req.body.password || '').trim(), a.password_hash)) return bad(res, 'Username is correct but the password is wrong. Use the ADMIN_PASSWORD value from Render.', 401)
  res.json({ token: sign({ role: 'admin', id: a.id }), email: a.email })
})

function readProduct(body) {
  const name = str(body.name), category = str(body.category)
  const price = Number(body.price), stock = Number(body.stock)
  const gender = ['perfume', 't-shirts'].includes(category) ? str(body.gender) || null : null
  const list = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((s) => String(s).trim()).filter(Boolean)
  if (!name) return { error: 'Name is required.' }
  if (!CATEGORIES.includes(category)) return { error: 'Pick a category.' }
  if (gender && !['men', 'women'].includes(gender)) return { error: 'Gender must be men or women.' }
  if (!Number.isFinite(price) || price < 0) return { error: 'Enter a valid price.' }
  if (!Number.isInteger(stock) || stock < 0) return { error: 'Stock must be a whole number.' }
  return { value: { name, category, gender, price, stock, options: JSON.stringify(list(body.options)), images: JSON.stringify(list(body.images)), description: str(body.description) } }
}

function uniqueSlug(name, ignoreId = 0) {
  const base = slugify(name) || 'product'
  let slug = base, n = 2
  while (db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?').get(slug, ignoreId)) slug = `${base}-${n++}`
  return slug
}

app.get('/api/admin/products', requireAdmin, (req, res) => {
  res.json(db.prepare('SELECT * FROM products ORDER BY id').all().map(productOut))
})

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const { error, value } = readProduct(req.body)
  if (error) return bad(res, error)
  const info = db.prepare(`INSERT INTO products (name, slug, price, category, gender, options, images, description, stock)
    VALUES (@name, @slug, @price, @category, @gender, @options, @images, @description, @stock)`).run({ ...value, slug: uniqueSlug(value.name) })
  res.status(201).json(productOut(db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid)))
})

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id)
  if (!db.prepare('SELECT id FROM products WHERE id = ?').get(id)) return bad(res, 'Product not found.', 404)
  const { error, value } = readProduct(req.body)
  if (error) return bad(res, error)
  db.prepare(`UPDATE products SET name=@name, slug=@slug, price=@price, category=@category, gender=@gender,
    options=@options, images=@images, description=@description, stock=@stock WHERE id=@id`).run({ ...value, id, slug: uniqueSlug(value.name, id) })
  res.json(productOut(db.prepare('SELECT * FROM products WHERE id = ?').get(id)))
})

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const rows = db.prepare(`SELECT o.id, c.full_name AS customer, c.email FROM orders o JOIN customers c ON c.id = o.customer_id ORDER BY o.id DESC`).all()
  res.json(rows.map((r) => ({ ...loadOrder(r.id), customer: r.customer, email: r.email })))
})

app.put('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  const status = str(req.body.status)
  if (!STATUSES.includes(status)) return bad(res, 'Unknown status.')
  const id = Number(req.params.id)
  const order = db.prepare('SELECT status FROM orders WHERE id = ?').get(id)
  if (!order) return bad(res, 'Order not found.', 404)
  db.transaction(() => {
    // cancelling an order puts its items back in stock (and un-cancelling takes them out again)
    if (status === 'cancelled' && order.status !== 'cancelled')
      for (const i of db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(id))
        db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(i.quantity, i.product_id)
    if (order.status === 'cancelled' && status !== 'cancelled')
      for (const i of db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(id))
        db.prepare('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?').run(i.quantity, i.product_id)
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id)
  })()
  res.json(loadOrder(id))
})

// Customers = only people who have placed at least one order.
app.get('/api/admin/customers', requireAdmin, (req, res) => {
  const rows = db.prepare(`SELECT c.*, COUNT(o.id) AS order_count,
      COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total END), 0) AS total_spent,
      MAX(o.created_at) AS last_order
    FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY last_order DESC`).all()
  res.json(rows.map(customerOut))
})

// Subscribers page = people who have NOT ordered yet:
//   "subscriber" = signed up to the newsletter only (no account)
//   "member"     = has a store account but no order yet
function subscriberRows() {
  const members = db.prepare(`SELECT c.id, c.full_name, c.email, c.phone, c.created_at FROM customers c
    WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`).all()
  const subs = db.prepare('SELECT id, email, created_at FROM subscribers').all()
  const subscribed = new Set(subs.map((r) => r.email))
  const accountEmails = new Set(db.prepare('SELECT email FROM customers').all().map((r) => r.email))
  return [
    ...members.map((m) => ({ key: `m-${m.id}`, type: 'member', name: m.full_name, email: m.email, phone: m.phone, newsletter: subscribed.has(m.email), joined: m.created_at })),
    ...subs.filter((r) => !accountEmails.has(r.email)).map((r) => ({ key: `s-${r.id}`, type: 'subscriber', name: '', email: r.email, phone: '', newsletter: true, joined: r.created_at })),
  ].sort((a, b) => (a.joined < b.joined ? 1 : -1))
}

app.get('/api/admin/subscribers', requireAdmin, (req, res) => res.json(subscriberRows()))

// Numbers and chart data for the dashboard home page. Days are counted in Malaysia time (UTC+8).
app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const DAY = 86400000
  const local = (s) => new Date(new Date(String(s).replace(' ', 'T') + 'Z').getTime() + 8 * 3600000) // UTC fields = Malaysia time
  const dayNo = (d) => Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / DAY)
  const nowL = new Date(Date.now() + 8 * 3600000)
  const today = dayNo(nowL)
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const dayLabel = (n) => { const d = new Date(n * DAY); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}` }

  const all = db.prepare('SELECT id, customer_id, total, status, created_at FROM orders').all().map((o) => ({ ...o, d: local(o.created_at) }))
  const counted = all.filter((o) => o.status !== 'cancelled')

  const week = Array.from({ length: 7 }, (_, i) => { const n = today - 6 + i; return { label: DOW[new Date(n * DAY).getUTCDay()], hint: dayLabel(n), value: 0, n } })
  const month = Array.from({ length: 4 }, (_, j) => ({ label: dayLabel(today - (7 * (4 - j) - 1)), hint: `${dayLabel(today - (7 * (4 - j) - 1))} - ${dayLabel(today - 7 * (3 - j))}`, value: 0 }))
  const year = Array.from({ length: 12 }, (_, k) => { const d = new Date(Date.UTC(nowL.getUTCFullYear(), nowL.getUTCMonth() - (11 - k), 1)); return { label: MON[d.getUTCMonth()], hint: `${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`, value: 0, y: d.getUTCFullYear(), m: d.getUTCMonth() } })
  const thisYear = nowL.getUTCFullYear()
  const ordersThis = Array(12).fill(0), ordersLast = Array(12).fill(0)

  for (const o of counted) {
    const n = dayNo(o.d), diff = today - n
    const w = week.find((x) => x.n === n); if (w) w.value += o.total
    if (diff >= 0 && diff < 28) month[3 - Math.floor(diff / 7)].value += o.total
    const y = year.find((x) => x.y === o.d.getUTCFullYear() && x.m === o.d.getUTCMonth()); if (y) y.value += o.total
    if (o.d.getUTCFullYear() === thisYear) ordersThis[o.d.getUTCMonth()]++
    else if (o.d.getUTCFullYear() === thisYear - 1) ordersLast[o.d.getUTCMonth()]++
  }
  const round = (a) => a.map(({ label, hint, value }) => ({ label, hint, value: Math.round(value * 100) / 100 }))

  const statusCounts = Object.fromEntries(STATUSES.map((s) => [s, 0]))
  for (const o of all) statusCounts[o.status]++

  const rows = subscriberRows()
  res.json({
    revenue: Math.round(counted.reduce((t, o) => t + o.total, 0) * 100) / 100,
    orderCount: all.length,
    pending: statusCounts.pending,
    customers: db.prepare('SELECT COUNT(DISTINCT customer_id) AS n FROM orders').get().n,
    members: rows.filter((r) => r.type === 'member').length,
    subscribers: rows.filter((r) => r.type === 'subscriber').length,
    lowStock: db.prepare('SELECT COUNT(*) AS n FROM products WHERE stock <= 5').get().n,
    earnings: { week: round(week), month: round(month), year: round(year) },
    orders: { labels: MON, thisYear: ordersThis, lastYear: ordersLast, thisYearLabel: String(thisYear), lastYearLabel: String(thisYear - 1) },
    statusCounts,
    topCustomers: db.prepare(`SELECT c.full_name AS name, COUNT(o.id) AS orders, ROUND(SUM(o.total), 2) AS total FROM orders o JOIN customers c ON c.id = o.customer_id
      WHERE o.status != 'cancelled' GROUP BY c.id ORDER BY total DESC LIMIT 4`).all(),
    recentOrders: db.prepare(`SELECT o.id, o.total, o.status, o.created_at, c.full_name AS customer FROM orders o JOIN customers c ON c.id = o.customer_id ORDER BY o.id DESC LIMIT 5`).all()
      .map((o) => ({ ...o, number: orderNumber(o.id) })),
  })
})

app.use('/api', (req, res) => bad(res, 'Not found.', 404))

// ---------- production: serve the built React app ----------
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
if (fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')))
}

const PORT = process.env.PORT || 4000
app.listen(PORT, '0.0.0.0', () => console.log(`Veloura server running on port ${PORT}`))
