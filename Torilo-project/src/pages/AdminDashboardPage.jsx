import { useCallback, useEffect, useState } from 'react'
import { FiShield } from 'react-icons/fi'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { AdminCategoriesTab } from '../components/admin/AdminCategoriesTab'
import { AdminCustomersTab } from '../components/admin/AdminCustomersTab'
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab'
import { AdminProductsTab } from '../components/admin/AdminProductsTab'
import { AdminStatsGrid } from '../components/admin/AdminStatsGrid'
import { useProducts } from '../context/useProducts'
import { apiFetch } from '../lib/api'

const TABS = [
  { id: 'products', label: 'Products' },
  { id: 'categories', label: 'Categories' },
  { id: 'orders', label: 'Orders' },
  { id: 'customers', label: 'Customers' },
]

export function AdminDashboardPage() {
  const { refreshCatalog } = useProducts()
  const [activeTab, setActiveTab] = useState('products')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState(null)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])

  const loadDashboard = useCallback(async () => {
    const [statsRes, prodsRes, catsRes, ordersRes, custsRes] = await Promise.all([
      apiFetch('/api/admin/stats/', { auth: true }),
      apiFetch('/api/admin/products/', { auth: true }),
      apiFetch('/api/categories/'),
      apiFetch('/api/admin/orders/', { auth: true }),
      apiFetch('/api/admin/customers/', { auth: true }),
    ])
    setStats(statsRes)
    setProducts(prodsRes.products || [])
    setCategories(catsRes.categories || [])
    setOrders(ordersRes.orders || [])
    setCustomers(custsRes.customers || [])
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      apiFetch('/api/admin/stats/', { auth: true }),
      apiFetch('/api/admin/products/', { auth: true }),
      apiFetch('/api/categories/'),
      apiFetch('/api/admin/orders/', { auth: true }),
      apiFetch('/api/admin/customers/', { auth: true }),
    ])
      .then(([statsRes, prodsRes, catsRes, ordersRes, custsRes]) => {
        if (!active) return
        setStats(statsRes)
        setProducts(prodsRes.products || [])
        setCategories(catsRes.categories || [])
        setOrders(ordersRes.orders || [])
        setCustomers(custsRes.customers || [])
        setError('')
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load admin dashboard.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleRefreshAll = useCallback(async () => {
    await Promise.all([loadDashboard(), refreshCatalog()])
  }, [loadDashboard, refreshCatalog])

  if (loading) {
    return (
      <div className="mx-auto flex max-w-7xl justify-center px-4 py-20">
        <LoadingSpinner size="lg" label="Loading Admin Dashboard..." />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-cyan-400">
            <FiShield className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="text-xs text-slate-500">
              Manage electronics products, Cloudinary media, categories, orders, and customers.
            </p>
          </div>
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

      <AdminStatsGrid stats={stats} />

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'products' && (
        <AdminProductsTab
          products={products}
          categories={categories}
          onRefresh={handleRefreshAll}
        />
      )}
      {activeTab === 'categories' && (
        <AdminCategoriesTab categories={categories} onRefresh={handleRefreshAll} />
      )}
      {activeTab === 'orders' && (
        <AdminOrdersTab orders={orders} onRefresh={loadDashboard} />
      )}
      {activeTab === 'customers' && <AdminCustomersTab customers={customers} />}
    </div>
  )
}
