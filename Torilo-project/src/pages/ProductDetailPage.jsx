import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiCheckCircle,
  FiMinus,
  FiPackage,
  FiPlus,
  FiShield,
  FiShoppingCart,
} from 'react-icons/fi'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ProductCard } from '../components/ProductCard'
import { useCart } from '../context/useCart'
import { useNotification } from '../context/useNotification'
import { apiFetch } from '../lib/api'
import { formatNaira } from '../utils/currency'

export function ProductDetailPage() {
  const { slug } = useParams()
  const { addToCart } = useCart()
  const { notifySuccess, notifyError } = useNotification()
  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [cartNotice, setCartNotice] = useState({ type: '', message: '' })

  useEffect(() => {
    let active = true
    apiFetch(`/api/products/${slug}/`)
      .then(async (data) => {
        if (!active) return
        setProduct(data.product)
        setQuantity(1)
        setCartNotice({ type: '', message: '' })
        setError('')

        const catSlug = data.product?.category?.slug
        if (catSlug) {
          try {
            const rel = await apiFetch(`/api/products/?category=${encodeURIComponent(catSlug)}`)
            if (active) {
              setRelatedProducts(
                (rel.products || []).filter((item) => item.id !== data.product.id).slice(0, 3),
              )
            }
          } catch {
            if (active) setRelatedProducts([])
          }
        } else {
          setRelatedProducts([])
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Product not found.')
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
  }, [slug])

  const handleAddToCart = async () => {
    if (!product) return
    setCartNotice({ type: '', message: '' })
    setAdding(true)
    try {
      await addToCart(product, quantity)
      const msg = `Added ${quantity}x ${product.name} to your cart.`
      setCartNotice({
        type: 'success',
        message: msg,
      })
      notifySuccess('Product added to cart successfully.')
    } catch (err) {
      const msg = err.message || 'Could not add this product to your cart.'
      setCartNotice({
        type: 'error',
        message: msg,
      })
      notifyError(msg)
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto flex max-w-5xl justify-center px-4 py-20 sm:px-6">
        <LoadingSpinner size="lg" label="Loading product details..." />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Product Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">{error || 'This gadget is unavailable.'}</p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
          >
            <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Catalog
          </Link>
        </div>
      </div>
    )
  }

  const specEntries = Object.entries(product.specs || {})
  const outOfStock = product.stock <= 0

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3.5 py-5 sm:space-y-8 sm:px-6 sm:py-10 lg:px-8">
      <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-500" aria-label="Breadcrumb">
        <Link to="/products" className="hover:text-slate-900">
          Catalog
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link
              to={`/products?category=${product.category.slug}`}
              className="hover:text-slate-900"
            >
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="font-medium text-slate-900">{product.name}</span>
      </nav>

      <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:gap-8 sm:rounded-3xl sm:p-6 lg:grid-cols-12 lg:p-8">
        <div className="group flex items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-gradient-to-b from-slate-50 to-white p-4 dark:border-slate-800 dark:bg-slate-100 dark:bg-none sm:p-6 lg:col-span-6">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full max-h-[260px] w-full object-contain transition duration-300 group-hover:scale-105 sm:max-h-[420px]"
            />
          ) : (
            <div className="flex h-64 w-full items-center justify-center rounded-xl bg-slate-100 text-slate-400 sm:h-80">
              <FiPackage className="h-16 w-16" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {product.brand && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {product.brand}
                </span>
              )}
              {product.category && (
                <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
                  {product.category.name}
                </span>
              )}
              <span className="text-xs text-slate-400">SKU: {product.sku}</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <p className="text-3xl font-extrabold tabular-nums text-slate-900">
              {formatNaira(product.price)}
            </p>

            <p className="text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>

            {specEntries.length > 0 && (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {specEntries.slice(0, 4).map(([key, value]) => (
                  <div
                    key={key}
                    className="rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2"
                  >
                    <p className="text-[11px] font-medium text-slate-500">{key}</p>
                    <p className="truncate text-xs font-semibold text-slate-900">{String(value)}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 text-sm">
              <FiCheckCircle
                className={`h-4 w-4 ${outOfStock ? 'text-rose-600' : 'text-emerald-600'}`}
                aria-hidden="true"
              />
              <span className={outOfStock ? 'font-medium text-rose-600' : 'font-medium text-emerald-700'}>
                {outOfStock ? 'Currently out of stock' : `${product.stock} units available`}
              </span>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center justify-between gap-3 sm:justify-start">
                <span className="text-sm font-medium text-slate-700">Quantity</span>
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    disabled={outOfStock || adding || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-11 w-11 items-center justify-center text-slate-700 transition hover:bg-slate-200/70 disabled:opacity-40"
                  >
                    <FiMinus className="h-4 w-4" />
                  </button>
                  <span
                    aria-live="polite"
                    className="min-w-[2.5rem] text-center text-sm font-bold tabular-nums text-slate-900"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={outOfStock || adding || quantity >= product.stock}
                    onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-11 w-11 items-center justify-center text-slate-700 transition hover:bg-slate-200/70 disabled:opacity-40"
                  >
                    <FiPlus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={outOfStock || adding}
                onClick={handleAddToCart}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-80"
              >
                {adding ? (
                  <LoadingSpinner size="sm" tone="inverse" label="Adding..." />
                ) : (
                  <>
                    <FiShoppingCart className="h-4 w-4" aria-hidden="true" />
                    {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                  </>
                )}
              </button>
            </div>

            {cartNotice.message && (
              <div
                role={cartNotice.type === 'error' ? 'alert' : 'status'}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  cartNotice.type === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-800'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                }`}
              >
                <span>{cartNotice.message}</span>
                {cartNotice.type === 'success' && (
                  <Link to="/cart" className="font-semibold underline">
                    View Cart →
                  </Link>
                )}
              </div>
            )}

            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <FiShield className="h-4 w-4 text-cyan-700" aria-hidden="true" />
              Verified genuine hardware · Pay securely in NGN via Flutterwave
            </p>
          </div>
        </div>
      </div>

      {specEntries.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-bold text-slate-900">Technical Specifications</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            {specEntries.map(([key, value]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3 text-sm"
              >
                <dt className="font-medium text-slate-500">{key}</dt>
                <dd className="font-semibold text-slate-900">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {relatedProducts.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Similar in {product.category?.name || 'This Category'}
              </h2>
              <p className="text-sm text-slate-600">
                More verified options you can compare.
              </p>
            </div>
            {product.category?.slug && (
              <Link
                to={`/products?category=${product.category.slug}`}
                className="text-sm font-semibold text-cyan-700 hover:underline"
              >
                View category →
              </Link>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
