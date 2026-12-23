import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FiSearch, FiSliders, FiX } from 'react-icons/fi'
import { ProductCard } from '../components/ProductCard'
import { apiFetch } from '../lib/api'

const PAGE_SIZE = 12

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A to Z' },
]

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeCategory = searchParams.get('category') || ''
  const activeSort = searchParams.get('sort') || 'newest'
  const urlQuery = searchParams.get('q') || ''

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiFetch('/api/categories/')
      .then((data) => {
        if (active) {
          setCategories(data.categories || [])
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    const params = new URLSearchParams()
    if (urlQuery) params.set('q', urlQuery)
    if (activeCategory) params.set('category', activeCategory)
    if (activeSort) params.set('sort', activeSort)

    apiFetch(`/api/products/?${params.toString()}`)
      .then((data) => {
        if (active) {
          setProducts(data.products || [])
          setVisibleCount(PAGE_SIZE)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Failed to load products.')
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [urlQuery, activeCategory, activeSort])

  const updateParam = (key, value) => {
    setLoading(true)
    const next = new URLSearchParams(searchParams)
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    setSearchParams(next)
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const query = String(formData.get('q') || '').trim()
    updateParam('q', query)
  }

  const clearFilters = () => {
    setLoading(true)
    setSearchParams({})
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-3.5 py-6 sm:space-y-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Electronics &amp; Gadgets Catalog
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Browse verified hardware priced in Nigerian Naira (₦).
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 md:w-auto">
          <div className="relative flex-1 md:w-72">
            <FiSearch
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              key={urlQuery}
              name="q"
              type="search"
              defaultValue={urlQuery}
              placeholder="Search phones, laptops, Sony..."
              aria-label="Search electronics catalog"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            aria-pressed={!activeCategory}
            onClick={() => updateParam('category', '')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              !activeCategory
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={activeCategory === cat.slug}
              onClick={() => updateParam('category', cat.slug)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeCategory === cat.slug
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat.name} ({cat.product_count})
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
          {!loading && (
            <span className="text-xs font-medium text-slate-500">
              Showing {Math.min(visibleCount, products.length)} of {products.length}
            </span>
          )}
          <div className="flex items-center gap-2">
            <FiSliders className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <select
              value={activeSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort products"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-cyan-600"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-3 sm:h-80 sm:p-4"
            >
              <div className="h-32 rounded-xl bg-slate-200 sm:h-44" />
              <div className="mt-4 h-4 w-2/3 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No matching gadgets found
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search or selecting another category.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <FiX className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {products.slice(0, visibleCount).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {products.length > visibleCount && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-100"
              >
                Show More ({products.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
