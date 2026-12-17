# Project Progress — Full-Stack Electronics & Gadgets E-Commerce

**Stack:** React + Vite + Tailwind CSS + React Icons + Context API | Django + Django REST Framework + SimpleJWT | Neon PostgreSQL | Flutterwave (`NGN` / `₦`) | Cloudinary

**Store Name:** `SonicGadgets` (configured in `src/config/store.js`, `src/components/BrandLogo.jsx`, and `public/favicon.svg`)

---

## Completed Vertical Slices

### Slice 1 — Foundation, Environment & Database Connection
- [x] Configured `.env` and `.env.example` (Neon `DATABASE_URL`, JWT, Flutterwave, Cloudinary placeholders) and updated `.gitignore`.
- [x] Fixed Tailwind CSS (`tailwind.config.js`, `postcss.config.js`, `src/index.css`) and Vite `/api` proxy (`vite.config.js`).
- [x] Set up Python `3.12.10` virtual environment (`Djangobackend/.venv`), Django `6.1.4`, DRF, SimpleJWT, CORS headers, and Neon PostgreSQL connection (`dj-database-url` + `psycopg[binary]`).
- [x] Implemented `GET /api/health/` verifying Django API + Neon PostgreSQL connectivity.

### Slice 2 — Accounts & Authentication
- [x] Custom email-based `User` model (`CUSTOMER` and `ADMIN` roles) migrated to Neon PostgreSQL.
- [x] JWT auth endpoints: `POST /api/auth/register/`, `POST /api/auth/login/`, `POST /api/auth/refresh/`, `GET` / `PATCH /api/auth/me/`.
- [x] Dev admin seed command (`manage.py seed_admin` → `admin@store.com`).
- [x] Frontend `AuthContext`, token refresh handling in `src/lib/api.js`, `/login`, `/register`, and `RequireAuth` / `RequireAdmin` route guards.

### Slice 3 — Electronics & Gadgets Catalog
- [x] `Category` and `Product` models (`NGN` pricing, `stock`, `sku`, `specs`, `is_featured`, `is_active`) migrated to Neon DB.
- [x] Catalog endpoints: `GET /api/categories/`, `GET /api/products/` (search, category filter, sort), `GET /api/products/<slug>/`.
- [x] Seeded 4 electronics categories and 9 products (`manage.py seed_catalog`) with local SVG product artwork.
- [x] Frontend `/products` catalog grid, `/products/:slug` product detail page with specs & stock cap, and live categories/featured products on `/`.

### Slice 4 — Shopping Cart
- [x] `CartItem` model migrated to Neon DB and authenticated endpoints (`GET`/`DELETE /api/cart/`, `POST /api/cart/items/`, `PATCH`/`DELETE /api/cart/items/<id>/`, `POST /api/cart/merge/`).
- [x] `CartContext` with guest `localStorage` persistence + automatic DB merge on sign-in.
- [x] Live cart count badge in `Navbar`, quick Add-to-Cart on `ProductCard` & `ProductDetailPage`, and full `/cart` page.

### Step A — PRD Alignment Updates
- [x] Installed `react-icons` (frontend) and `cloudinary` (Django backend) with Cloudinary `.env` placeholders.
- [x] Added `NotificationContext` (toast feedback across login, register, cart, profile) and `ProductContext` (shared categories, featured, and latest products).
- [x] Built `/profile` (`ProfilePage`) for updating customer name and phone number.
- [x] Updated `HomePage` with **Latest Arrivals** and **Promotional Dispatch Banner**, and standardized icons on `react-icons` and `LoadingSpinner`.

### Slice 5 — Checkout & Flutterwave Payment (`NGN`)
- [x] `Order`, `OrderItem`, and `Payment` models migrated to Neon PostgreSQL (`0004_order_orderitem_payment`).
- [x] Server-calculated `subtotal`, `delivery_fee`, and `total_amount` (`POST /api/orders/`, `GET /api/orders/delivery-fee/`).
- [x] Flutterwave hosted checkout initialization (`POST /api/payments/initialize/`) and backend verification (`GET`/`POST /api/payments/verify/` + `/api/webhooks/flutterwave/`) with duplicate-payment guard and atomic stock deduction.
- [x] Frontend `/checkout`, `/payment/callback`, `/payment/success`, and `/payment/failed` pages.

### Slice 6 — Customer Order History & Tracking
- [x] Customer-scoped `GET /api/orders/` and `GET /api/orders/<id>/` endpoints.
- [x] `/orders` order history and `/orders/:id` order details with status timeline and retry-payment support.

---

### Slice 7 — Cloudinary Media & Admin Dashboard
- [x] Admin-only Cloudinary upload endpoint (`POST /api/uploads/`) with JPEG/PNG/WEBP/GIF type & 5MB size validation.
- [x] `IsAdminRole` enforced across all admin endpoints (`/api/admin/stats/`, `/api/admin/products/`, `/api/admin/customers/`, `/api/admin/orders/`, and Product/Category write endpoints).
- [x] `/admin` dashboard with KPI stat cards (customers, products, orders, successful sales in `₦`, pending orders), Products CRUD + Cloudinary upload, Categories CRUD, Orders status updates, and Customers list.

---

## Remaining / Optional Next
- [x] Replace placeholder brand name in `src/config/store.js` with `SonicGadgets` and add custom logo + favicon.
- [ ] Production deployment configuration (Section 11).
