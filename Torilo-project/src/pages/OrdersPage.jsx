import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiPackage, FiShoppingBag } from 'react-icons/fi'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { apiFetch } from '../lib/api'
import { formatNaira } from '../utils/currency'

const ORDER_BADGES = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  PROCESSING: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  SHIPPED: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  DELIVERED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-800 border-rose-200',
}

const PAYMENT_BADGES = {
  PENDING: 'bg-slate-100 text-slate-700',
  SUCCESSFUL: 'bg-emerald-100 text-emerald-800',
  FAILED: 'bg-rose-100 text-rose-800',
}

export function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiFetch('/api/orders/', { auth: true })
      .then((data) => {
        if (active) {
          setOrders(data.orders || [])
          setError('')
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load your orders.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="mx-auto flex max-w-5xl justify-center px-4 py-20">
        <LoadingSpinner size="lg" label="Loading your orders..." />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Order History</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track your purchases, payment status, and delivery progress.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
            <FiShoppingBag className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-slate-900">No orders yet</h2>
          <p className="mt-2 text-sm text-slate-600">
            Once you place an order, you can track every step here.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Start Shopping
            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-slate-900">
                    <FiPackage className="h-4 w-4 text-cyan-700" aria-hidden="true" />
                    {order.order_reference}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      ORDER_BADGES[order.order_status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {order.order_status}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      PAYMENT_BADGES[order.payment_status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Payment: {order.payment_status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Placed on {new Date(order.created_at).toLocaleString()} ·{' '}
                  {order.items?.length || 0} item(s) · {order.city}, {order.state}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className="text-lg font-bold text-slate-900">
                  {formatNaira(order.total_amount)}
                </span>
                <Link
                  to={`/orders/${order.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  Details
                  <FiArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
