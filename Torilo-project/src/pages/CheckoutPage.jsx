import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowLeft, FiLock, FiPackage, FiShield } from 'react-icons/fi'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'
import { useNotification } from '../context/useNotification'
import { apiFetch } from '../lib/api'
import { formatNaira } from '../utils/currency'

const NIGERIA_STATES = [
  'Lagos',
  'Abuja (FCT)',
  'Rivers',
  'Oyo',
  'Ogun',
  'Kano',
  'Enugu',
  'Kaduna',
  'Delta',
  'Edo',
  'Anambra',
  'Other State',
]

export function CheckoutPage() {
  const { user } = useAuth()
  const { items, itemCount, subtotal, loading: cartLoading } = useCart()
  const { notifyError } = useNotification()

  const [form, setForm] = useState({
    full_name: user?.name || '',
    email: user?.email || '',
    phone_number: user?.phone || '',
    delivery_address: '',
    city: '',
    state: 'Lagos',
  })
  const [deliveryFee, setDeliveryFee] = useState('3500.00')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiFetch(`/api/orders/delivery-fee/?state=${encodeURIComponent(form.state)}`)
      .then((data) => {
        if (active && data.delivery_fee !== undefined) {
          setDeliveryFee(data.delivery_fee)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [form.state])

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const totalAmount = Number(subtotal || 0) + Number(deliveryFee || 0)

  const handleCheckout = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const orderRes = await apiFetch('/api/orders/', {
        method: 'POST',
        auth: true,
        body: JSON.stringify(form),
      })
      const order = orderRes.order

      const initRes = await apiFetch('/api/payments/initialize/', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({ order_id: order.id }),
      })

      window.location.assign(initRes.payment_link)
    } catch (err) {
      const msg = err.message || 'Something went wrong. Please try again.'
      setError(msg)
      notifyError(msg)
      setSubmitting(false)
    }
  }

  if (cartLoading) {
    return (
      <div className="mx-auto flex max-w-5xl justify-center px-4 py-20">
        <LoadingSpinner size="lg" label="Loading checkout..." />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Your cart is empty</h1>
          <p className="mt-2 text-sm text-slate-600">
            Add gadgets to your cart before proceeding to checkout.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-5">
        <div>
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700 hover:underline"
          >
            <FiArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Cart
          </Link>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Checkout</h1>
          <p className="text-sm text-slate-600">
            Review your order and complete payment securely in Naira (₦) via Flutterwave.
          </p>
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

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleCheckout}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7"
        >
          <h2 className="text-lg font-bold text-slate-900">Delivery Information</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="chk-name" className="block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="chk-name"
                type="text"
                required
                autoComplete="name"
                value={form.full_name}
                onChange={handleChange('full_name')}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20"
              />
            </div>

            <div>
              <label htmlFor="chk-email" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="chk-email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={handleChange('email')}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="chk-phone" className="block text-sm font-medium text-slate-700">
              Phone Number
            </label>
            <input
              id="chk-phone"
              type="tel"
              required
              autoComplete="tel"
              value={form.phone_number}
              onChange={handleChange('phone_number')}
              placeholder="+234 800 000 0000"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20"
            />
          </div>

          <div>
            <label htmlFor="chk-address" className="block text-sm font-medium text-slate-700">
              Street Delivery Address
            </label>
            <textarea
              id="chk-address"
              required
              rows={3}
              autoComplete="street-address"
              value={form.delivery_address}
              onChange={handleChange('delivery_address')}
              placeholder="House number, street, landmark..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="chk-city" className="block text-sm font-medium text-slate-700">
                City
              </label>
              <input
                id="chk-city"
                type="text"
                required
                autoComplete="address-level2"
                value={form.city}
                onChange={handleChange('city')}
                placeholder="Ikeja"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20"
              />
            </div>

            <div>
              <label htmlFor="chk-state" className="block text-sm font-medium text-slate-700">
                State
              </label>
              <select
                id="chk-state"
                value={form.state}
                onChange={handleChange('state')}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20"
              >
                {NIGERIA_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-80"
          >
            {submitting ? (
              <LoadingSpinner
                size="sm"
                tone="inverse"
                label="Initializing Flutterwave checkout..."
              />
            ) : (
              <>
                <FiLock className="h-4 w-4" aria-hidden="true" />
                Pay {formatNaira(totalAmount)} with Flutterwave
              </>
            )}
          </button>

          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <FiShield className="h-4 w-4 text-cyan-700" aria-hidden="true" />
            Final prices and totals are verified securely by our backend before payment.
          </p>
        </form>

        <aside className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="text-lg font-bold text-slate-900">
            Order Review ({itemCount} item{itemCount === 1 ? '' : 's'})
          </h2>

          <ul className="divide-y divide-slate-100">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-900">
                    {item.product.image_url ? (
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FiPackage className="h-5 w-5 text-slate-500" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{item.product.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} × {formatNaira(item.product.price)}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatNaira(item.line_total)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2.5 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-semibold text-slate-900">{formatNaira(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Delivery Fee ({form.state})</dt>
              <dd className="font-semibold text-slate-900">{formatNaira(deliveryFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
              <dt>Total Amount</dt>
              <dd>{formatNaira(totalAmount)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}
