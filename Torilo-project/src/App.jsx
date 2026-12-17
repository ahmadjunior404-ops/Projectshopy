import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { BrandMark } from './components/BrandLogo'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Navbar } from './components/Navbar'
import { RequireAdmin, RequireAuth } from './components/ProtectedRoute'
import { STORE_CONFIG } from './config/store'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { NotificationProvider } from './context/NotificationContext'
import { ProductProvider } from './context/ProductContext'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { CartPage } from './pages/CartPage'
import { CatalogPage } from './pages/CatalogPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { OrderDetailPage } from './pages/OrderDetailPage'
import { OrdersPage } from './pages/OrdersPage'
import { PaymentCallbackPage } from './pages/PaymentCallbackPage'
import { PaymentFailurePage } from './pages/PaymentFailurePage'
import { PaymentSuccessPage } from './pages/PaymentSuccessPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-700">404</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Back Home
          </Link>
          <Link
            to="/products"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    </div>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <NotificationProvider>
        <AuthProvider>
          <ProductProvider>
            <CartProvider>
              <BrowserRouter>
                <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
                  <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
                  >
                    Skip to main content
                  </a>
                  <Navbar />
                  <main id="main-content" className="flex-1">
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/products" element={<CatalogPage />} />
                      <Route path="/products/:slug" element={<ProductDetailPage />} />
                      <Route path="/cart" element={<CartPage />} />
                      <Route
                        path="/profile"
                        element={
                          <RequireAuth>
                            <ProfilePage />
                          </RequireAuth>
                        }
                      />
                      <Route
                        path="/checkout"
                        element={
                          <RequireAuth>
                            <CheckoutPage />
                          </RequireAuth>
                        }
                      />
                      <Route
                        path="/payment/callback"
                        element={
                          <RequireAuth>
                            <PaymentCallbackPage />
                          </RequireAuth>
                        }
                      />
                      <Route
                        path="/payment/success"
                        element={
                          <RequireAuth>
                            <PaymentSuccessPage />
                          </RequireAuth>
                        }
                      />
                      <Route
                        path="/payment/failed"
                        element={
                          <RequireAuth>
                            <PaymentFailurePage />
                          </RequireAuth>
                        }
                      />
                      <Route
                        path="/orders"
                        element={
                          <RequireAuth>
                            <OrdersPage />
                          </RequireAuth>
                        }
                      />
                      <Route
                        path="/orders/:id"
                        element={
                          <RequireAuth>
                            <OrderDetailPage />
                          </RequireAuth>
                        }
                      />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route
                        path="/admin"
                        element={
                          <RequireAdmin>
                            <AdminDashboardPage />
                          </RequireAdmin>
                        }
                      />
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </main>
                  <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-2 px-4 sm:flex-row">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                        <BrandMark className="h-5 w-5" />
                        <span>{STORE_CONFIG.name}</span>
                      </span>
                      <span className="hidden text-slate-300 sm:inline">·</span>
                      <span>
                        {STORE_CONFIG.tagline} · Currency: {STORE_CONFIG.currencyCode} ({STORE_CONFIG.currencySymbol})
                      </span>
                    </div>
                  </footer>
                </div>
              </BrowserRouter>
            </CartProvider>
          </ProductProvider>
        </AuthProvider>
      </NotificationProvider>
    </ErrorBoundary>
  )
}

export default App
