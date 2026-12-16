import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { FiArrowRight, FiCheckCircle, FiPackage } from 'react-icons/fi'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { apiFetch } from '../lib/api'
import { formatNaira } from '../utils/currency'

export function PaymentSuccessPage() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('orderId')
  const [order, setOrder] = useState(location.state?.order || null)
  const [loading, setLoading] = useState(!location.state?.order && Boolean(orderId))

  useEffect(() => {
    if (order || !orderId) return
    let active = true
    apiFetch(`/api/orders/${orderId}/`, { auth: true })
      .then((data) => {
        if (active) setOrder(data.order)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [order, orderId])

  if (loading) {
    return (
      <div className="mx-auto flex max-w-lg justify-center px-4 py-20">
        <LoadingSpinner size="lg" label="Loading confirmation..." />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <FiCheckCircle className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Payment Successful!</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your payment has been verified and your order is now being processed.
        </p>

        {order && (
          <div className="mt-6 space-y-2 rounded-2xl bg-slate-50 p-4 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Order Reference</span>
              <span className="font-bold text-slate-900">{order.order_reference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Paid</span>
              <span className="font-bold text-slate-900">{formatNaira(order.total_amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Order Status</span>
              <span className="font-semibold text-cyan-700">{order.order_status}</span>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to={order ? `/orders/${order.id}` : '/orders'}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <FiPackage className="h-4 w-4" aria-hidden="true" />
            View Order Details
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Continue Shopping
            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}
