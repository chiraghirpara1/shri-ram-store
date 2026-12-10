# Shri Ram Mobile & Xerox - Online Store

React (Vite) + Node/Express + MongoDB. Storefront, cart, checkout (COD / UPI / pickup), WhatsApp ordering and a full admin panel.

## 1. Requirements
- Node.js 18+ 
- MongoDB: local install, OR a free MongoDB Atlas cluster (copy its connection string)

## 2. Setup
```bash
npm run install:all          # installs root, server and client packages
cp server/.env.example server/.env
```
Edit `server/.env`:
- `MONGO_URI`   - your MongoDB connection string
- `JWT_SECRET`  - any long random text
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` - your admin login (created automatically on first start; change the password later from the admin panel)

Optional: add 6 sample products with `npm run seed`.

## 3. Run (development)
```bash
npm run dev
```
- Website: http://localhost:5173
- Admin:   http://localhost:5173/admin/login

## 4. Run (production, single server)
```bash
npm run build
npm start        # serves API + website on http://localhost:5000
```
Deploy on any Node host (Render, Railway, VPS). Note: product photos are saved in `server/uploads`, so use a host with a persistent disk, or paste image links instead.

## 5. Shop details
Edit `client/src/config.js`: shop name, WhatsApp number, address, categories.

## Admin panel
- Dashboard: orders, revenue, low-stock
- Products: add/edit/delete, multiple photos, MRP & discount %, stock, specs, featured, hide/show
- Orders: status updates (cancelling returns stock), WhatsApp / call the customer

## Important - product names
Write the real name and brand of what you sell. Selling look-alike / replica watches under a real brand name (e.g. "Tissot") or calling them genuine/automatic when they are not can cause legal trouble (trademark, consumer law) and customer disputes. Use honest titles like "Chronograph Style Watch".
