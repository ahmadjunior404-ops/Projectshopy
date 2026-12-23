import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FiArrowRight,
  FiMinus,
  FiPackage,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
} from 'react-icons/fi'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'
import { useNotification } from '../context/useNotification'
import { formatNaira } from '../utils/currency'

export function CartPage() {
  const { isAuthenticated } = useAuth()
  const { notifyInfo, notifyError } = useNotification()
  const { items, itemCount, subtotal, loading, syncing, updateQuantity, removeItem, clearCart } =
    useCart()
  const [error, setError] = useState('')

  const handleQtyChange = async (item, nextQty) => {
    setError('')
    try {
      await updateQuantity(item, nextQty)
    } catch (err) {
      const msg = err.message || 'Could not update quantity.'
      setError(msg)
      notifyError(msg)
    }
  }

  const handleRemove = async (item) => {
    setError('')
    try {
      await removeItem(item)
      notifyInfo(`${item.product.name} removed from cart.`)
    } catch (err) {
      const msg = err.message || 'Could not remove item.'
      setError(msg)
      notifyError(msg)
    }
  }

  const handleClear = async () => {
    if (!window.confirm('Remove all items from your shopping cart?')) return
    setError('')
    try {
      await clearCart()
      notifyInfo('Cart cleared.')
    } catch (err) {
      const msg = err.message || 'Could not clear cart.'
      setError(msg)
      notifyError(msg)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto flex max-w-5xl justify-center px-4 py-20">
        <LoadingSpinner size="lg" label="Loading your shopping cart..." />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3.5 py-6 sm:space-y-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 sm:pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Shopping Cart</h1>
          <p className="mt-1 text-sm text-slate-600">
            {itemCount === 0
              ? 'Your cart is currently empty.'
              : `${itemCount} item${itemCount === 1 ? '' : 's'} ready for checkout`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {syncing && <LoadingSpinner size="sm" label="Saving..." />}
          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              disabled={syncing}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Clear Cart
            </button>
          )}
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

      {items.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
            <FiShoppingBag className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-slate-900">No items in your cart yet</h2>
          <p className="mt-2 text-sm text-slate-600">
            Explore smartphones, laptops, headphones, and accessories priced in Naira (₦).
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Browse Catalog
            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => {
              const product = item.product
              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      to={`/products/${product.slug}`}
                      className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-1.5 dark:bg-slate-100"
                    >
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-500">
                          <FiPackage className="h-7 w-7" aria-hidden="true" />
                        </div>
                      )}
                    </Link>

                    <div>
                      <p className="text-xs font-medium text-cyan-700">
                        {product.brand || product.category?.name || 'Electronics'}
                      </p>
                      <Link
                        to={`/products/${product.slug}`}
                        className="text-base font-semibold text-slate-900 hover:text-cyan-700"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-sm font-medium text-slate-600">
                        {formatNaira(product.price)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:justify-end sm:gap-4 sm:border-t-0 sm:pt-0">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                      <button
                        type="button"
                        disabled={syncing}
                        onClick={() => handleQtyChange(item, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="flex h-10 w-10 items-center justify-center text-slate-700 hover:bg-slate-200/70 disabled:opacity-50"
                      >
                        <FiMinus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[2.25rem] text-center text-sm font-semibold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={syncing || item.quantity >= product.stock}
                        onClick={() => handleQtyChange(item, item.quantity + 1)}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="flex h-10 w-10 items-center justify-center text-slate-700 hover:bg-slate-200/70 disabled:opacity-40"
                      >
                        <FiPlus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="min-w-[5.5rem] text-right sm:min-w-[6.5rem]">
                      <p className="text-base font-bold tabular-nums text-slate-900">
                        {formatNaira(item.line_total)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={syncing}
                      onClick={() => handleRemove(item)}
                      aria-label={`Remove ${product.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

            <dl className="mt-4 space-y-3 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Items ({itemCount})</dt>
                <dd className="font-semibold text-slate-900">{formatNaira(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Delivery</dt>
                <dd className="text-slate-500">Calculated at checkout</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-base font-semibold text-slate-900">Subtotal</span>
              <span className="text-xl font-bold text-slate-900">{formatNaira(subtotal)}</span>
            </div>

            {!isAuthenticated && (
              <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Sign in to sync your cart across devices and complete Flutterwave checkout.
              </p>
            )}

            <Link
              to={isAuthenticated ? '/checkout' : '/login'}
              state={isAuthenticated ? undefined : { from: { pathname: '/checkout' } }}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              {isAuthenticated ? 'Proceed to Checkout' : 'Sign In to Checkout'}
              <FiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
