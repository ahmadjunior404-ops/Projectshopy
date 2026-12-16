import { BrowserRouter, Route, Routes } from 'react-router-dom'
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

export function App() {
  return (
    <ErrorBoundary>
      <NotificationProvider>
        <AuthProvider>
          <ProductProvider>
            <CartProvider>
              <BrowserRouter>
                <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
                  <Navbar />
                  <main className="flex-1">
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
                    </Routes>
                  </main>
                  <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
                    {STORE_CONFIG.name} · Electronics &amp; Gadgets · Currency: {STORE_CONFIG.currencyCode} ({STORE_CONFIG.currencySymbol})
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
