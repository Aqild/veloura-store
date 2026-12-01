import 'dotenv/config'
import bcrypt from 'bcryptjs'
import db from './db.js'
import { slugify } from './util.js'

const reset = process.argv.includes('--reset')
const IMG = '/images/products'
const sizes = ['S', 'M', 'L', 'XL']

const perfumeText = (name, who) =>
  `${name} Eau de Parfum for ${who}. A 150 ml bottle from the Veloura fragrance collection: more than a fragrance, a feeling.`

// Launch catalog from the PRD: 20 products
// Photos: put your own file in public/images/products/ and use the same name (or edit the product in the admin dashboard).
const catalog = [
  // 10 perfumes, 150 ml, RM 120, stock 50
  ...[
    ['Amber Charm', 'men'], ['Noir Legacy', 'men'], ['Ocean Vantage', 'men'], ['Rouge Intense', 'men'], ['Vetiver Edge', 'men'],
    ['Rosé Embrace', 'women'], ['Golden Allure', 'women'], ['Velvet Bloom', 'women'], ['Pure Éclat', 'women'], ['Rouge Désir', 'women'],
  ].map(([name, gender]) => {
    const slug = slugify(name)
    return {
      name, gender, category: 'perfume', price: 120, stock: 50, options: ['150 ml'],
      images: [`${IMG}/${slug}-1.webp`, `${IMG}/${gender}-group.webp`],
      description: perfumeText(name, gender),
    }
  }),
  // 4 bags, RM 90, stock 30
  ...['Tote Bag', 'Backpack', 'Handbag', 'Sling Bag'].map((name) => ({
    name: `Veloura ${name}`, category: 'bags', price: 90, stock: 30, options: [],
    images: [`${IMG}/${slugify(name)}-1.webp`, `${IMG}/${slugify(name)}-2.webp`],
    description: `${name} with the Veloura mark. Clean lines, roomy and made for every day.`,
  })),
  // 2 t-shirts, RM 120, stock 30, sizes S-XL
  { name: 'Veloura Crop Tee', gender: 'women', category: 't-shirts', price: 120, stock: 30, options: sizes,
    images: [`${IMG}/crop-tee-1.webp`, `${IMG}/crop-tee-2.webp`], description: 'Cropped cotton tee for women with a soft, structured feel.' },
  { name: 'Veloura Boxy Tee', gender: 'men', category: 't-shirts', price: 120, stock: 30, options: sizes,
    images: [`${IMG}/boxy-tee-1.webp`, `${IMG}/boxy-tee-2.webp`], description: 'Boxy-fit heavyweight cotton tee for men.' },
  // accessories, stock 30 each
  { name: 'Veloura Socks (Black)', category: 'accessories', price: 20, stock: 30, options: [],
    images: [`${IMG}/socks-black-1.webp`], description: 'Soft ribbed socks with the Veloura mark.' },
  { name: 'Veloura Socks (White)', category: 'accessories', price: 20, stock: 30, options: [],
    images: [`${IMG}/socks-white-1.webp`], description: 'Soft ribbed socks with the Veloura mark.' },
  { name: 'Veloura Rug', category: 'accessories', price: 100, stock: 30, options: [],
    images: [`${IMG}/rug-1.webp`], description: 'A rug with the Veloura brand woven in.' },
  { name: 'Veloura Bandana', category: 'accessories', price: 20, stock: 30, options: [],
    images: [`${IMG}/bandana-1.webp`], description: 'Printed cotton bandana. Wear it on your head, neck or bag.' },
]

if (reset) {
  db.exec('DELETE FROM order_items; DELETE FROM orders; DELETE FROM products;')
  console.log('Products, orders and order items cleared.')
}

if (db.prepare('SELECT COUNT(*) AS n FROM products').get().n === 0) {
  const ins = db.prepare(`INSERT INTO products (name, slug, price, category, gender, options, images, description, stock)
    VALUES (@name, @slug, @price, @category, @gender, @options, @images, @description, @stock)`)
  db.transaction(() => {
    for (const p of catalog) {
      ins.run({
        ...p, gender: p.gender || null, slug: slugify(p.name),
        options: JSON.stringify(p.options), images: JSON.stringify(p.images),
      })
    }
  })()
  console.log(`Seeded ${catalog.length} products.`)
}

const email = (process.env.ADMIN_EMAIL || 'admin@veloura.com').toLowerCase()
const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!'
if (!db.prepare('SELECT id FROM admins WHERE email = ?').get(email)) {
  db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run(email, bcrypt.hashSync(password, 10))
  console.log(`Admin account created: ${email}`)
}
