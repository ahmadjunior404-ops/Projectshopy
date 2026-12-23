import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft, FiCheckCircle, FiCreditCard, FiPackage } from 'react-icons/fi'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useNotification } from '../context/useNotification'
import { apiFetch } from '../lib/api'
import { formatNaira } from '../utils/currency'

const TIMELINE_STEPS = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED']

export function OrderDetailPage() {
  const { id } = useParams()
  const { notifyError } = useNotification()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retrying, setRetrying] = useState(false)

  useEffect(() => {
    let active = true
    apiFetch(`/api/orders/${id}/`, { auth: true })
      .then((data) => {
        if (active) {
          setOrder(data.order)
          setError('')
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Order not found.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  const handlePayNow = async () => {
    if (!order) return
    setRetrying(true)
    try {
      const initRes = await apiFetch('/api/payments/initialize/', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({ order_id: order.id }),
      })
      window.location.assign(initRes.payment_link)
    } catch (err) {
      notifyError(err.message || 'Unable to start payment.')
      setRetrying(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto flex max-w-4xl justify-center px-4 py-20">
        <LoadingSpinner size="lg" label="Loading order details..." />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Order Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link
            to="/orders"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
          >
            <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Orders
          </Link>
        </div>
      </div>
    )
  }

  const activeStepIndex = TIMELINE_STEPS.indexOf(order.order_status)
  const canPay =
    order.payment_status !== 'SUCCESSFUL' && order.order_status !== 'CANCELLED'

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700 hover:underline"
        >
          <FiArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Order History
        </Link>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {order.order_reference}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Placed on {new Date(order.created_at).toLocaleString()}
            </p>
          </div>

          {canPay && (
              <button
                type="button"
                disabled={retrying}
                onClick={handlePayNow}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:opacity-80"
              >
                {retrying ? (
                  <LoadingSpinner size="sm" tone="inverse" label="Connecting Flutterwave..." />
                ) : (
                <>
                  <FiCreditCard className="h-4 w-4" aria-hidden="true" />
                  Pay {formatNaira(order.total_amount)} Now
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Order Progress
        </h2>
        {order.order_status === 'CANCELLED' ? (
          <p className="mt-3 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            This order has been cancelled.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {TIMELINE_STEPS.map((step, index) => {
              const reached = activeStepIndex >= index
              return (
                <div
                  key={step}
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-3 text-xs font-semibold ${
                    reached
                      ? 'border-cyan-200 bg-cyan-50 text-cyan-900'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  <FiCheckCircle
                    className={`h-4 w-4 shrink-0 ${
                      reached ? 'text-cyan-600' : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{step}</span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900">Purchased Products</h2>
          <ul className="divide-y divide-slate-100">
            {order.items?.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-900">
                    {item.product_image_url ? (
                      <img
                        src={item.product_image_url}
                        alt={item.product_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FiPackage className="h-5 w-5 text-slate-500" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{item.product_name}</p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} × {formatNaira(item.unit_price)}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatNaira(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Delivery &amp; Payment</h2>
            <div className="mt-3 space-y-1 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">{order.full_name}</p>
              <p>{order.email}</p>
              <p>{order.phone_number}</p>
              <p>
                {order.delivery_address}, {order.city}, {order.state}
              </p>
            </div>
          </div>

          <dl className="space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Payment Status</dt>
              <dd className="font-semibold text-slate-900">{order.payment_status}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-semibold text-slate-900">{formatNaira(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Delivery Fee</dt>
              <dd className="font-semibold text-slate-900">{formatNaira(order.delivery_fee)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
              <dt>Total</dt>
              <dd>{formatNaira(order.total_amount)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}
