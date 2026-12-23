import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { BrandLogo } from './components/BrandLogo'
import { ErrorBoundary } from './components/ErrorBoundary'
import { MobileBottomNav } from './components/MobileBottomNav'
import { Navbar } from './components/Navbar'
import { RequireAdmin, RequireAuth } from './components/ProtectedRoute'
import { SplashScreen } from './components/SplashScreen'
import { STORE_CONFIG } from './config/store'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { NotificationProvider } from './context/NotificationContext'
import { ProductProvider } from './context/ProductContext'
import { ThemeProvider } from './context/ThemeContext'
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
      <ThemeProvider>
        <NotificationProvider>
          <AuthProvider>
            <ProductProvider>
              <CartProvider>
                <BrowserRouter>
                  <SplashScreen />
                  <div className="flex min-h-screen flex-col bg-slate-50 pb-16 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 md:pb-0">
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
                  <footer className="border-t border-slate-800 bg-slate-900 text-slate-300">
                    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:px-8">
                      <div className="space-y-3 lg:col-span-5">
                        <BrandLogo inverted />
                        <p className="max-w-sm text-xs leading-relaxed text-slate-400">
                          Authentic smartphones, creator laptops, studio audio, and high-output power
                          gear priced in Nigerian Naira ({STORE_CONFIG.currencySymbol}) with secure
                          Flutterwave checkout.
                        </p>
                      </div>

                      <div className="space-y-2.5 text-xs lg:col-span-4">
                        <p className="font-display text-xs font-bold uppercase tracking-wider text-white">
                          Shop Categories
                        </p>
                        <ul className="space-y-2 text-slate-400">
                          <li>
                            <Link to="/products?category=smartphones-tablets" className="hover:text-cyan-400">
                              Smartphones &amp; Tablets
                            </Link>
                          </li>
                          <li>
                            <Link to="/products?category=laptops-workstations" className="hover:text-cyan-400">
                              Laptops &amp; Workstations
                            </Link>
                          </li>
                          <li>
                            <Link to="/products?category=audio-headphones" className="hover:text-cyan-400">
                              Audio &amp; Headphones
                            </Link>
                          </li>
                          <li>
                            <Link to="/products?category=wearables-power" className="hover:text-cyan-400">
                              Wearables &amp; Power
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <div className="space-y-2.5 text-xs lg:col-span-3">
                        <p className="font-display text-xs font-bold uppercase tracking-wider text-white">
                          Customer Care
                        </p>
                        <ul className="space-y-2 text-slate-400">
                          <li>
                            <Link to="/orders" className="hover:text-cyan-400">
                              Track an Order
                            </Link>
                          </li>
                          <li>
                            <Link to="/cart" className="hover:text-cyan-400">
                              Shopping Cart
                            </Link>
                          </li>
                          <li>
                            <Link to="/profile" className="hover:text-cyan-400">
                              Account Profile
                            </Link>
                          </li>
                        </ul>
                        <p className="pt-2 text-[11px] font-medium text-cyan-300">
                          Payments verified in {STORE_CONFIG.currencyCode} ({STORE_CONFIG.currencySymbol}) via Flutterwave
                        </p>
                      </div>
                    </div>
                    <div className="border-t border-slate-800 py-4 text-center text-[11px] text-slate-500">
                      © {new Date().getFullYear()} {STORE_CONFIG.name} · All rights reserved
                    </div>
                  </footer>
                  <MobileBottomNav />
                </div>
              </BrowserRouter>
            </CartProvider>
          </ProductProvider>
        </AuthProvider>
      </NotificationProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App
