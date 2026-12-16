# Shopora / Electronics & Gadgets E-Commerce Platform

Full-stack e-commerce web application built with **React + Vite + Tailwind CSS** (`Torilo-project/`) and **Django + Django REST Framework + SimpleJWT** (`Djangobackend/`), backed by **Neon PostgreSQL**, **Flutterwave (`NGN`)**, and **Cloudinary**.

---

## Project Structure

```text
Projectshopy/
├── Djangobackend/           # Django REST API, models, migrations, management commands
│   ├── api/                 # Models, serializers, views, services, tests, seed commands
│   ├── config/              # Django settings and root URL routing
│   ├── .env.example         # Backend environment variable template
│   └── requirements.txt     # Python dependencies
└── Torilo-project/          # React + Vite + Tailwind CSS storefront & admin dashboard
    ├── public/images/       # Product photography
    ├── src/
    │   ├── components/      # Navbar, ProductCard, ProtectedRoute, admin tabs
    │   ├── config/          # Central store configuration (store.js)
    │   ├── context/         # AuthContext, CartContext, ProductContext, NotificationContext
    │   ├── lib/             # API fetch helper with JWT refresh handling
    │   ├── pages/           # Customer and Admin pages
    │   └── utils/           # Naira currency formatter
    └── package.json         # Frontend + concurrent dev/migrate scripts
```

---

## Features

- **Customer Storefront:** Hero banner, categories, featured & latest arrivals, search/filter/sort catalog, product specs & stock limits, persistent guest + authenticated shopping cart with automatic merge on sign-in, checkout with server-calculated delivery fees and totals, Flutterwave hosted payment & verification, profile updates, and order history/tracking.
- **Admin Dashboard (`/admin`):** Role-protected KPI stats (`customers`, `products`, `orders`, `successful sales` in `₦`, `pending orders`), Product CRUD with Cloudinary image uploads, Category CRUD, Order status management (`PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`), and Customers list.
- **Security:** Email-based custom user authentication, JWT access + refresh tokens, backend role enforcement (`IsAdminRole`), server-side price/total calculation, atomic stock deduction on verified payment, and duplicate-payment protection.

---

## Prerequisites

- **Node.js** 18+ and `npm`
- **Python** 3.12+
- **Neon PostgreSQL** database connection string
- **Flutterwave** test/live keys (`FLW_PUBLIC_KEY`, `FLW_SECRET_KEY`, `FLW_SECRET_HASH`)
- **Cloudinary** credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`)

---

## Installation & Configuration

### 1. Backend (`Djangobackend`)

```powershell
cd Djangobackend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create `Djangobackend/.env` from `Djangobackend/.env.example` and fill in your credentials:

```env
DEBUG=True
DJANGO_SECRET_KEY="replace-with-a-long-random-secret-key"
CLIENT_URL="http://localhost:5173"

DATABASE_URL="postgresql://USER:PASSWORD@YOUR-NEON-HOST.neon.tech/neondb?sslmode=require"

FLW_PUBLIC_KEY="FLWPUBK_TEST-..."
FLW_SECRET_KEY="FLWSECK_TEST-..."
FLW_SECRET_HASH="your-flutterwave-webhook-secret-hash"

CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"
```

Run migrations and seed initial admin + catalog data:

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_admin
.\.venv\Scripts\python.exe manage.py seed_catalog
```

### 2. Frontend (`Torilo-project`)

```powershell
cd Torilo-project
npm install
```

---

## Running Locally

From `Torilo-project/`, a single command starts both the Django API (`http://127.0.0.1:8000`) and Vite dev server (`http://localhost:5173`) with `/api` proxying:

```powershell
cd Torilo-project
npm run dev
```

Useful scripts in `Torilo-project/package.json`:
- `npm run dev` — Run Django API and Vite frontend concurrently
- `npm run dev:client` — Run only the Vite frontend
- `npm run server` — Run only the Django API on port `8000`
- `npm run migrate` — Apply Django database migrations
- `npm run makemigrations` — Create new Django migrations
- `npm run lint` — Run ESLint across the frontend
- `npm run build` — Build production frontend bundle to `dist/`

---

## Running Tests

Run the Django REST API test suite (uses an isolated local SQLite test database so your Neon database is untouched):

```powershell
Djangobackend\.venv\Scripts\python.exe Djangobackend\manage.py test api -v 2
```

---

## Main API Endpoints

| Area | Endpoints |
| :--- | :--- |
| Health | `GET /api/health/` |
| Auth | `POST /api/auth/register/`, `POST /api/auth/login/`, `POST /api/auth/refresh/`, `GET` / `PATCH /api/auth/profile/` |
| Catalog | `GET` / `POST /api/categories/`, `PATCH` / `DELETE /api/categories/<id>/`, `GET` / `POST /api/products/`, `GET` / `PATCH` / `DELETE /api/products/<id>/`, `GET /api/products/<slug>/` |
| Cart | `GET` / `DELETE /api/cart/`, `POST /api/cart/items/`, `PATCH` / `DELETE /api/cart/items/<id>/`, `POST /api/cart/merge/` |
| Orders | `GET /api/orders/delivery-fee/`, `GET` / `POST /api/orders/`, `GET /api/orders/<id>/` |
| Payments & Uploads | `POST /api/payments/initialize/`, `GET` / `POST /api/payments/verify/`, `POST /api/webhooks/flutterwave/`, `POST /api/uploads/` |
| Admin | `GET /api/admin/stats/`, `GET /api/admin/products/`, `GET /api/admin/customers/`, `GET /api/admin/orders/`, `GET` / `PATCH /api/admin/orders/<id>/` |
