import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiCheck, FiPackage, FiShoppingCart } from 'react-icons/fi'
import { useCart } from '../context/useCart'
import { useNotification } from '../context/useNotification'
import { formatNaira } from '../utils/currency'
import { LoadingSpinner } from './LoadingSpinner'

export function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { notifySuccess, notifyError } = useNotification()
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const [error, setError] = useState('')

  const outOfStock = product.stock <= 0
  const lowStock = product.stock > 0 && product.stock <= 5

  const handleQuickAdd = async () => {
    setError('')
    setAdding(true)
    try {
      await addToCart(product, 1)
      setAdded(true)
      notifySuccess('Product added to cart successfully.')
      setTimeout(() => setAdded(false), 1800)
    } catch (err) {
      const msg = err.message || 'Could not add item.'
      setError(msg)
      notifyError(msg)
    } finally {
      setAdding(false)
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-cyan-500/40 hover:shadow-md">
      <Link
        to={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-slate-900"
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-500">
            <FiPackage className="h-12 w-12" aria-hidden="true" />
          </div>
        )}
        {product.is_featured && (
          <span className="absolute left-3 top-3 rounded-full bg-cyan-500 px-2.5 py-0.5 text-[11px] font-semibold text-slate-950">
            Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="font-medium text-cyan-700">
              {product.category?.name || 'Gadget'}
            </span>
            {product.brand && <span>{product.brand}</span>}
          </div>

          <Link to={`/products/${product.slug}`} className="mt-1.5 block">
            <h3 className="line-clamp-2 text-base font-semibold text-slate-900 transition group-hover:text-cyan-700">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">
            {product.description}
          </p>
        </div>

        <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-lg font-bold text-slate-900">
                {formatNaira(product.price)}
              </p>
              <p
                className={`text-[11px] font-medium ${
                  outOfStock
                    ? 'text-rose-600'
                    : lowStock
                      ? 'text-amber-600'
                      : 'text-emerald-600'
                }`}
              >
                {outOfStock
                  ? 'Out of stock'
                  : lowStock
                    ? `Only ${product.stock} left`
                    : `${product.stock} in stock`}
              </p>
            </div>

            <button
              type="button"
              disabled={outOfStock || adding}
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {adding ? (
                <LoadingSpinner size="sm" />
              ) : added ? (
                <>
                  <FiCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Added
                </>
              ) : (
                <>
                  <FiShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                  Add
                </>
              )}
            </button>
          </div>

          {error && <p className="text-[11px] font-medium text-rose-600">{error}</p>}
        </div>
      </div>
    </article>
  )
}
