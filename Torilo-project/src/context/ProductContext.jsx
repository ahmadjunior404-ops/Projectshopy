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
    const [catResult, featuredResult, latestResult] = await Promise.allSettled([
      apiFetch('/api/categories/'),
      apiFetch('/api/products/?featured=true'),
      apiFetch('/api/products/?sort=newest'),
    ])

    const failed = [catResult, featuredResult, latestResult].find(
      (res) => res.status === 'rejected',
    )

    if (
      catResult.status === 'rejected' &&
      featuredResult.status === 'rejected' &&
      latestResult.status === 'rejected'
    ) {
      throw catResult.reason || new Error('Unable to load store catalog.')
    }

    return {
      categories: catResult.status === 'fulfilled' ? catResult.value.categories || [] : [],
      featuredProducts:
        featuredResult.status === 'fulfilled' ? featuredResult.value.products || [] : [],
      latestProducts:
        latestResult.status === 'fulfilled' ? (latestResult.value.products || []).slice(0, 12) : [],
      partialError: failed ? failed.reason?.message || 'Some catalog items could not load.' : '',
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
          setError(data.partialError)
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
      setError(data.partialError)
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
