import { Link } from 'react-router-dom'
import {
  FiAlertCircle,
  FiArrowRight,
  FiCpu,
  FiHeadphones,
  FiRefreshCw,
  FiShield,
  FiSmartphone,
  FiTruck,
  FiWatch,
  FiZap,
} from 'react-icons/fi'
import { FaLaptop } from 'react-icons/fa'
import { ProductCard } from '../components/ProductCard'
import { STORE_CONFIG } from '../config/store'
import { useProducts } from '../context/useProducts'
import { formatNaira } from '../utils/currency'

const CATEGORY_ICONS = {
  'smartphones-tablets': FiSmartphone,
  'laptops-workstations': FaLaptop,
  'audio-headphones': FiHeadphones,
  'wearables-power': FiWatch,
}

const TOP_BRANDS = [
  'Apple',
  'Samsung',
  'Sony',
  'Google',
  'Bose',
  'Lenovo',
  'ASUS',
  'Anker',
  'JBL',
  'UGREEN',
]

export function HomePage() {
  const {
    categories,
    featuredProducts,
    latestProducts,
    loading: catalogLoading,
    error: catalogError,
    refreshCatalog,
  } = useProducts()

  const heroSpotlight = featuredProducts[0] || latestProducts[0] || null
  const featuredShowcase = featuredProducts.slice(0, 6)
  const featuredIds = new Set(featuredShowcase.map((item) => item.id))
  const nonFeaturedLatest = latestProducts.filter((item) => !featuredIds.has(item.id))
  const latestShowcase = (
    nonFeaturedLatest.length >= 6
      ? nonFeaturedLatest
      : [...nonFeaturedLatest, ...latestProducts.filter((item) => featuredIds.has(item.id))]
  ).slice(0, 6)

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-3.5 py-5 sm:space-y-14 sm:px-6 sm:py-10 lg:px-8">
      <section className="relative overflow-hidden rounded-2xl bg-slate-900 px-5 py-7 text-white shadow-xl dark:border dark:border-slate-800 sm:rounded-3xl sm:px-10 sm:py-12 lg:px-14 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl"
        />
        <div className="relative grid items-center gap-6 sm:gap-8 lg:grid-cols-12">
          <div className="space-y-4 sm:space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-300 sm:text-xs">
              {STORE_CONFIG.name} · Naira ({STORE_CONFIG.currencySymbol}) · Flutterwave Checkout
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight leading-tight sm:text-5xl sm:leading-[1.1]">
              Authentic Electronics &amp; Smart Gadgets, Delivered Fast.
            </h1>
            <p className="max-w-2xl text-sm text-slate-300 sm:text-lg">
              Shop flagship smartphones, pro laptops, studio audio, and everyday tech in Nigerian
              Naira with secure Flutterwave checkout and real-time order tracking.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:gap-3 sm:pt-2">
              <Link
                to="/products"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-cyan-400 sm:px-5 sm:py-3"
              >
                Explore Catalog
                <FiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/orders"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:px-5 sm:py-3"
              >
                Track Order
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[11px] text-slate-400 sm:gap-x-5 sm:gap-y-2 sm:pt-2 sm:text-xs">
              <span className="inline-flex items-center gap-1.5">
                <FiShield className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                1-Year Hardware Warranty
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FiTruck className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                Same-Day Lagos Dispatch
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FiZap className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                Instant NGN Checkout
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-slate-950/80 p-5 shadow-2xl backdrop-blur lg:col-span-5">
            {heroSpotlight ? (
              <Link to={`/products/${heroSpotlight.slug}`} className="group block space-y-4">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  <span>Featured Spotlight</span>
                  <span className="text-slate-400 transition group-hover:text-cyan-300">
                    View Gadget →
                  </span>
                </div>
                <div className="aspect-[16/10] overflow-hidden rounded-xl bg-gradient-to-b from-slate-50 to-white p-3">
                  <img
                    src={heroSpotlight.image_url}
                    alt={heroSpotlight.name}
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">
                      {heroSpotlight.brand || heroSpotlight.category?.name}
                    </p>
                    <h2 className="text-base font-bold text-white transition group-hover:text-cyan-300">
                      {heroSpotlight.name}
                    </h2>
                  </div>
                  <p className="shrink-0 text-lg font-extrabold text-cyan-300">
                    {formatNaira(heroSpotlight.price)}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="space-y-3 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  Why Shop {STORE_CONFIG.name}
                </p>
                <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5">
                  <span className="text-slate-300">Authentic Hardware</span>
                  <span className="font-medium text-emerald-400">Warranty Backed</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5">
                  <span className="text-slate-300">Same-Day Dispatch</span>
                  <span className="font-medium text-cyan-300">Lagos &amp; Nationwide</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5">
                  <span className="text-slate-300">Secure Payments</span>
                  <span className="font-medium text-cyan-300">NGN · Flutterwave</span>
                </div>
              </div>
            )}

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3 text-center text-[11px] text-slate-400">
              <span>Verified Tech</span>
              <span>NGN Checkout</span>
              <span>Fast Delivery</span>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Shop by brand" className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm sm:px-5 sm:py-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:text-xs">
            Shop by Brand
          </span>
          <div className="no-scrollbar flex snap-x snap-mandatory flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {TOP_BRANDS.map((brand) => (
              <Link
                key={brand}
                to={`/products?q=${encodeURIComponent(brand)}`}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-cyan-500/50 hover:bg-cyan-50 hover:text-cyan-800"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {catalogError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-800"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <FiAlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {catalogError}
          </span>
          <button
            type="button"
            onClick={refreshCatalog}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-800"
          >
            <FiRefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-600">
              Browse smartphones, laptops, audio gear, and everyday power essentials.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <FiShield className="h-4 w-4 text-cyan-600" aria-hidden="true" />
            Warranty-backed hardware
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = CATEGORY_ICONS[category.slug] || FiCpu
            return (
              <Link
                key={category.id}
                to={`/products?category=${category.slug}`}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-cyan-500/40 hover:shadow-md"
              >
                <div className="relative aspect-[16/9] overflow-hidden border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white p-2 dark:border-slate-800 dark:bg-slate-100 dark:bg-none sm:p-3">
                  {category.image_url ? (
                    <img
                      src={category.image_url}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                      <Icon className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 transition group-hover:text-cyan-700 sm:text-base">
                      {category.name}
                    </h3>
                    <p className="mt-1 hidden text-sm text-slate-600 sm:block">{category.description}</p>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-cyan-700 sm:mt-4">
                    {category.product_count} products →
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="space-y-4 sm:space-y-5">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Featured Electronics
            </h2>
            <p className="text-xs text-slate-600 sm:text-sm">
              Top picks ready to ship across Nigeria.
            </p>
          </div>
          <Link
            to="/products"
            className="shrink-0 text-xs font-semibold text-cyan-700 hover:underline sm:text-sm"
          >
            View all →
          </Link>
        </div>

        {catalogLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-white sm:h-72"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {featuredShowcase.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-6 shadow-sm sm:rounded-3xl sm:px-10 sm:py-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center md:gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-800">
              <FiZap className="h-3.5 w-3.5" aria-hidden="true" />
              Nationwide Express Dispatch
            </span>
            <h2 className="text-xl font-bold text-slate-900 sm:text-3xl">
              Upgrade Your Setup with Verified Tech &amp; Fast Delivery
            </h2>
            <p className="max-w-2xl text-xs text-slate-600 sm:text-sm">
              Pay seamlessly in Naira with cards, bank transfer, or USSD via Flutterwave and
              follow your order status from confirmation to doorstep delivery.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 sm:px-4 sm:py-2.5">
              <FiTruck className="h-4 w-4 text-cyan-700" aria-hidden="true" />
              Same-day Lagos dispatch
            </span>
            <Link
              to="/products"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:py-3"
            >
              Shop Now
              <FiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4 sm:space-y-5">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Latest Arrivals
            </h2>
            <p className="text-xs text-slate-600 sm:text-sm">
              Fresh smartphones, laptops, audio, and power accessories in stock.
            </p>
          </div>
          <Link
            to="/products?sort=newest"
            className="shrink-0 text-xs font-semibold text-cyan-700 hover:underline sm:text-sm"
          >
            Browse newest →
          </Link>
        </div>

        {catalogLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-white sm:h-72"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {latestShowcase.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
