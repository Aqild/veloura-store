# Veloura store

Minimalist store for perfume, bags, t-shirts and accessories (built from the PRD).
React + Vite + Tailwind on the front, Express + SQLite on the back.

## Run it

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env   (then edit JWT_SECRET and the admin password)
npm run dev               # starts the API (port 4000) and the site (http://localhost:5173)
```

The first start creates the database (`server/data/veloura.db`), adds the 20 launch products and the admin account.
Admin dashboard: http://localhost:5173/admin  (login = `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`).
Want to start the products again from scratch? `npm run seed` (this also deletes all orders).

## What is in it (PRD features)

Home, Shop (category, men/women filter for perfume and t-shirts, sort, search), Product page (volume/size picker),
Cart (saved in the browser), customer sign-up / sign-in, Checkout (signed-in only, RM 8 flat shipping),
Order confirmation with order number, My account (details + past orders), Stock tracking (stock goes down when an order is placed,
sold-out items cannot be added, cancelling an order puts stock back), Admin dashboard (Products add/edit/delete,
Orders with status change, Customers view-only, all searchable), Stripe test-mode payment.

## Photos

Perfume photos are already set up. Bags, tees, socks, rug and bandana have no photos yet, so they show a grey "Add photo" box.
Put your pictures in `public/images/products/` with these names (.webp, .jpg or .png all work, see below):

- `tote-bag-1`, `backpack-1`, `handbag-1`, `sling-bag-1` (a `-2` file is optional, it shows on hover)
- `crop-tee-1`, `boxy-tee-1`
- `socks-black-1`, `socks-white-1`, `rug-1`, `bandana-1`

The files are `.webp` by default. If your pictures are `.jpg`/`.png`, either rename the extension in the admin dashboard
(Products > Edit > Photos) or change the file paths in `server/seed.js` and run `npm run seed`.
Easiest: edit each product in the admin dashboard and type the path of the new photo.

Site photos (hero, banners) are listed in `src/data/images.js`.
Tip: keep each photo under about 300 KB (use https://squoosh.app to shrink them).

## Stripe test mode (optional)

Put your test secret key (`sk_test_...`) in `.env` as `STRIPE_SECRET_KEY`. The checkout page then works with the
"Pay with card (test mode)" button. Use card `4242 4242 4242 4242`, any future date, any CVC. The order becomes "paid" when you return to the site.
Without a key, "Place order" still works and the order stays "pending".

## Run it on your computer

1. Install Node.js 20 or 22 from https://nodejs.org
2. In this folder (delete any old `node_modules` first):
```bash
npm install
npm run dev
```
3. Open http://localhost:5173 (site). The API runs on port 4000.
4. Admin: http://localhost:5173/admin , login with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`
   (default `admin@veloura.com` / `Admin12345`).

## Deploy on Render

1. Push this folder to a GitHub repo (`.env` is ignored, good).
2. On Render: New > Blueprint (uses `render.yaml`), or New > Web Service with:
   - Build command: `npm install --include=dev && npm run build`
   - Start command: `npm start`
3. Environment variables: `JWT_SECRET` (long random text), `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
   `CLIENT_URL` (your Render URL, e.g. https://veloura-store.onrender.com), optional `STRIPE_SECRET_KEY` (test key).
4. Database: SQLite is a file. To keep data between deploys, add a Render Disk (paid plan) mounted at `/var/data`
   and set `DB_PATH=/var/data/veloura.db`. On the free plan it works, but data resets on every restart/deploy
   (the 20 products and the admin are re-created automatically).
