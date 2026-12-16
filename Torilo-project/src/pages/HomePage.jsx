import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FiArrowRight,
  FiCpu,
  FiDatabase,
  FiHeadphones,
  FiShield,
  FiSmartphone,
  FiTruck,
  FiWatch,
  FiZap,
} from 'react-icons/fi'
import { FaLaptop } from 'react-icons/fa'
import { ProductCard } from '../components/ProductCard'
import { useProducts } from '../context/useProducts'

const CATEGORY_ICONS = {
  'smartphones-tablets': FiSmartphone,
  'laptops-workstations': FaLaptop,
  'audio-headphones': FiHeadphones,
  'wearables-power': FiWatch,
}

export function HomePage() {
  const [health, setHealth] = useState({ loading: true, data: null, error: null })
  const { categories, featuredProducts, latestProducts, loading: catalogLoading } =
    useProducts()

  useEffect(() => {
    let active = true

    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setHealth({ loading: false, data, error: null })
        }
      })
      .catch(() => {
        if (active) {
          setHealth({
            loading: false,
            data: null,
            error: 'Backend API not reachable yet. Start both servers with npm run dev.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [])

  const dbStatus = health.data?.database

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-white shadow-xl sm:px-10 lg:px-14 lg:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Electronics &amp; Gadgets · Naira (₦) · Flutterwave Ready
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Authentic Electronics &amp; Smart Gadgets, Delivered Fast.
            </h1>
            <p className="max-w-2xl text-base text-slate-300 sm:text-lg">
              Shop smartphones, laptops, audio gear, and everyday tech in Nigerian Naira
              with secure Flutterwave checkout and real-time order tracking.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                Explore Catalog
                <FiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/orders"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Track an Order
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 lg:col-span-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <FiDatabase className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              <span>Full-Stack Connection Status</span>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5">
                <span className="text-slate-400">Django API Server</span>
                <span className="font-medium text-emerald-400">
                  {health.loading
                    ? 'Checking...'
                    : health.error
                      ? 'Offline'
                      : 'Online'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5">
                <span className="text-slate-400">Neon PostgreSQL</span>
                <span
                  className={`font-medium ${
                    dbStatus === 'connected'
                      ? 'text-emerald-400'
                      : dbStatus === 'unconfigured'
                        ? 'text-amber-300'
                        : 'text-rose-400'
                  }`}
                >
                  {health.loading
                    ? 'Checking...'
                    : dbStatus === 'connected'
                      ? 'Connected'
                      : dbStatus === 'unconfigured'
                        ? 'Waiting for .env URL'
                        : 'Not Connected'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5">
                <span className="text-slate-400">Currency &amp; Payments</span>
                <span className="font-medium text-cyan-300">NGN (₦) · Flutterwave</span>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              {health.error || health.data?.message}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-600">
              Live gadget categories from your Neon PostgreSQL catalog.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <FiShield className="h-4 w-4 text-cyan-600" aria-hidden="true" />
            Warranty-backed hardware
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = CATEGORY_ICONS[category.slug] || FiCpu
            return (
              <Link
                key={category.id}
                to={`/products?category=${category.slug}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-cyan-500/40 hover:shadow-md"
              >
                <div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{category.description}</p>
                </div>
                <p className="mt-4 text-xs font-semibold text-cyan-700">
                  {category.product_count} products →
                </p>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Featured Electronics
            </h2>
            <p className="text-sm text-slate-600">
              Top picks ready to ship across Nigeria.
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-cyan-700 hover:underline"
          >
            View all →
          </Link>
        </div>

        {catalogLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl bg-gradient-to-r from-cyan-600 to-slate-900 px-6 py-10 text-white shadow-lg sm:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
              <FiZap className="h-3.5 w-3.5" aria-hidden="true" />
              Nationwide Express Dispatch
            </span>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Upgrade Your Setup with Verified Tech &amp; Fast Delivery
            </h2>
            <p className="max-w-2xl text-sm text-cyan-50">
              Pay seamlessly in Naira with cards, bank transfer, or USSD via Flutterwave and
              follow your order status from confirmation to doorstep delivery.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-medium">
              <FiTruck className="h-4 w-4 text-cyan-200" aria-hidden="true" />
              Same-day Lagos dispatch
            </span>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-cyan-50"
            >
              Shop Now
              <FiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Latest Arrivals
            </h2>
            <p className="text-sm text-slate-600">
              Newest smartphones, laptops, audio, and power accessories in stock.
            </p>
          </div>
          <Link
            to="/products?sort=newest"
            className="text-sm font-semibold text-cyan-700 hover:underline"
          >
            Browse newest →
          </Link>
        </div>

        {catalogLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
