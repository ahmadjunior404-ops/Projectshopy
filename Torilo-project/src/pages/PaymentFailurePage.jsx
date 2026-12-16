import { Link, useSearchParams } from 'react-router-dom'
import { FiAlertTriangle, FiArrowLeft, FiRefreshCw } from 'react-icons/fi'

export function PaymentFailurePage() {
  const [searchParams] = useSearchParams()
  const reason = searchParams.get('reason') || 'Your payment was not completed.'
  const orderId = searchParams.get('orderId')

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <FiAlertTriangle className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Payment Not Completed</h1>
        <p className="mt-2 text-sm text-rose-700">{reason}</p>
        <p className="mt-2 text-xs text-slate-500">
          No stock was deducted and your cart items are still safe.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {orderId && (
            <Link
              to={`/orders/${orderId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700"
            >
              <FiRefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry Payment on Order
            </Link>
          )}
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return to Cart
          </Link>
        </div>
      </div>
    </div>
  )
}
