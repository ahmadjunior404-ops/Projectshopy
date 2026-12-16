import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '../lib/api'
import { ProductContext } from './useProducts'

export function ProductProvider({ children }) {
  const [categories, setCategories] = useState([])
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [latestProducts, setLatestProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCatalogSummary = useCallback(async () => {
    const [catRes, featuredRes, latestRes] = await Promise.all([
      apiFetch('/api/categories/'),
      apiFetch('/api/products/?featured=true'),
      apiFetch('/api/products/?sort=newest'),
    ])
    return {
      categories: catRes.categories || [],
      featuredProducts: featuredRes.products || [],
      latestProducts: (latestRes.products || []).slice(0, 6),
    }
  }, [])

  useEffect(() => {
    let active = true
    loadCatalogSummary()
      .then((data) => {
        if (active) {
          setCategories(data.categories)
          setFeaturedProducts(data.featuredProducts)
          setLatestProducts(data.latestProducts)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Unable to load store catalog.')
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [loadCatalogSummary])

  const refreshCatalog = useCallback(async () => {
    setLoading(true)
    try {
      const data = await loadCatalogSummary()
      setCategories(data.categories)
      setFeaturedProducts(data.featuredProducts)
      setLatestProducts(data.latestProducts)
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to refresh store catalog.')
    } finally {
      setLoading(false)
    }
  }, [loadCatalogSummary])

  return (
    <ProductContext.Provider
      value={{
        categories,
        featuredProducts,
        latestProducts,
        loading,
        error,
        refreshCatalog,
      }}
    >
      {children}
    </ProductContext.Provider>
  )
}
