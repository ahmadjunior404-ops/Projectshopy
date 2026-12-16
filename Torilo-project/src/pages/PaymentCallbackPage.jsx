import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useCart } from '../context/useCart'
import { useNotification } from '../context/useNotification'
import { apiFetch } from '../lib/api'

export function PaymentCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { refreshCart } = useCart()
  const { notifySuccess, notifyError } = useNotification()

  useEffect(() => {
    let active = true
    const status = searchParams.get('status') || ''
    const txRef = searchParams.get('tx_ref') || ''
    const transactionId = searchParams.get('transaction_id') || ''

    if (!txRef) {
      navigate('/payment/failed?reason=Missing%20transaction%20reference', { replace: true })
      return
    }

    const params = new URLSearchParams({
      tx_ref: txRef,
      ...(transactionId ? { transaction_id: transactionId } : {}),
      ...(status ? { status } : {}),
    })

    apiFetch(`/api/payments/verify/?${params.toString()}`, { auth: true })
      .then(async (data) => {
        if (!active) return
        if (data.verified) {
          await refreshCart()
          notifySuccess('Payment successful!')
          navigate(`/payment/success?orderId=${data.order.id}`, {
            replace: true,
            state: { order: data.order },
          })
        } else {
          const reason = encodeURIComponent(data.detail || 'Payment failed.')
          const orderParam = data.order?.id ? `&orderId=${data.order.id}` : ''
          notifyError(data.detail || 'Payment failed.')
          navigate(`/payment/failed?reason=${reason}${orderParam}`, { replace: true })
        }
      })
      .catch((err) => {
        if (!active) return
        const msg = err.message || 'Payment verification failed.'
        const orderId = err.payload?.order?.id
        const orderParam = orderId ? `&orderId=${orderId}` : ''
        notifyError(msg)
        navigate(`/payment/failed?reason=${encodeURIComponent(msg)}${orderParam}`, {
          replace: true,
        })
      })

    return () => {
      active = false
    }
  }, [searchParams, navigate, refreshCart, notifySuccess, notifyError])

  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
      <LoadingSpinner size="lg" label="Verifying your payment with Flutterwave..." />
      <p className="mt-3 text-xs text-slate-500">
        Please wait while we confirm your transaction on our server.
      </p>
    </div>
  )
}
