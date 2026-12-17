import { useState } from 'react'
import { FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { apiFetch } from '../../lib/api'
import { formatNaira } from '../../utils/currency'

const ORDER_STATUSES = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export function AdminOrdersTab({ orders, onRefresh }) {
  const [statusFilter, setStatusFilter] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const filtered = statusFilter
    ? orders.filter((order) => order.order_status === statusFilter)
    : orders

  const handleStatusChange = async (orderId, nextStatus) => {
    if (
      nextStatus === 'CANCELLED' &&
      !window.confirm('Mark this order as CANCELLED? Customers will no longer be able to pay for it.')
    ) {
      return
    }
    setFeedback({ type: '', message: '' })
    setUpdatingId(orderId)
    try {
      await apiFetch(`/api/admin/orders/${orderId}/`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ order_status: nextStatus }),
      })
      setFeedback({ type: 'success', message: `Order status updated to ${nextStatus}.` })
      await onRefresh()
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Could not update order status.' })
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Customer Orders</h2>
          <p className="text-xs text-slate-500">
            Inspect payment details and update order fulfillment status.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter orders by status"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {feedback.message && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No orders found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const isOpen = expandedId === order.id
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{order.order_reference}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          order.payment_status === 'SUCCESSFUL'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.payment_status === 'FAILED'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        Payment: {order.payment_status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {order.customer_name || order.full_name} ({order.customer_email || order.email}) ·{' '}
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-base font-bold text-slate-900">
                      {formatNaira(order.total_amount)}
                    </span>

                    <select
                      value={order.order_status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      aria-label={`Order status for ${order.order_reference}`}
                      className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : order.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Details
                      {isOpen ? (
                        <FiChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <FiChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
                    <div>
                      <p className="font-semibold text-slate-700">Shipping Address</p>
                      <p className="mt-1 text-slate-600">
                        {order.full_name} · {order.phone_number}
                      </p>
                      <p className="text-slate-600">
                        {order.delivery_address}, {order.city}, {order.state}
                      </p>
                      {order.payments?.length > 0 && (
                        <p className="mt-2 text-slate-500">
                          Latest Tx Ref: {order.payments[0].transaction_reference}{' '}
                          {order.payments[0].flutterwave_transaction_id
                            ? `(FLW ID: ${order.payments[0].flutterwave_transaction_id})`
                            : ''}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="font-semibold text-slate-700">Items</p>
                      <ul className="mt-1 space-y-1 text-slate-600">
                        {order.items?.map((item) => (
                          <li key={item.id} className="flex justify-between">
                            <span>
                              {item.quantity}× {item.product_name}
                            </span>
                            <span className="font-semibold text-slate-900">
                              {formatNaira(item.subtotal)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
