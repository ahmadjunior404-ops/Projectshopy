import { Link, Navigate, useLocation } from 'react-router-dom'
import { FiShieldOff } from 'react-icons/fi'
import { useAuth } from '../context/useAuth'
import { LoadingSpinner } from './LoadingSpinner'

function AuthLoadingScreen() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-20 text-center">
      <LoadingSpinner size="lg" label="Checking your session..." />
    </div>
  )
}

export function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export function RequireAdmin({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <FiShieldOff className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-xl font-bold text-slate-900">Admin Access Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your account does not have administrator permissions for the management dashboard.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    )
  }

  return children
}
