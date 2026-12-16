import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '../lib/api'
import { useAuth } from './useAuth'
import { CartContext } from './useCart'

const GUEST_CART_KEY = 'torilo_guest_cart'

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeGuestCart(items) {
  if (!items || items.length === 0) {
    localStorage.removeItem(GUEST_CART_KEY)
    return
  }
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items))
}

function summarizeGuestItems(items) {
  let subtotal = 0
  let itemCount = 0
  const normalized = items.map((entry) => {
    const price = Number(entry.product?.price || 0)
    const lineTotal = price * entry.quantity
    subtotal += lineTotal
    itemCount += entry.quantity
    return {
      id: entry.product.id,
      product: entry.product,
      quantity: entry.quantity,
      line_total: lineTotal.toFixed(2),
    }
  })

  return {
    items: normalized,
    itemCount,
    subtotal: subtotal.toFixed(2),
  }
}

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth()
  const [cart, setCart] = useState(() => summarizeGuestItems(readGuestCart()))
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const applyServerCart = useCallback((data) => {
    setCart({
      items: data.items || [],
      itemCount: Number(data.item_count || 0),
      subtotal: String(data.subtotal || '0.00'),
    })
  }, [])

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(summarizeGuestItems(readGuestCart()))
      return
    }
    setLoading(true)
    try {
      const data = await apiFetch('/api/cart/', { auth: true })
      applyServerCart(data)
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, applyServerCart])

  useEffect(() => {
    if (authLoading) {
      return
    }

    let active = true

    if (!isAuthenticated) {
      Promise.resolve().then(() => {
        if (active) {
          setCart(summarizeGuestItems(readGuestCart()))
          setLoading(false)
        }
      })
      return () => {
        active = false
      }
    }

    const guestItems = readGuestCart()
    const syncPromise =
      guestItems.length > 0
        ? apiFetch('/api/cart/merge/', {
            method: 'POST',
            auth: true,
            body: JSON.stringify({
              items: guestItems.map((entry) => ({
                product_id: entry.product.id,
                quantity: entry.quantity,
              })),
            }),
          }).then((data) => {
            writeGuestCart([])
            return data
          })
        : apiFetch('/api/cart/', { auth: true })

    Promise.resolve()
      .then(() => {
        if (active) setLoading(true)
        return syncPromise
      })
      .then((data) => {
        if (active) {
          applyServerCart(data)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [authLoading, isAuthenticated, applyServerCart])

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      if (!product || product.stock <= 0) {
        throw new Error('This product is out of stock.')
      }

      if (!isAuthenticated) {
        const current = readGuestCart()
        const existingIndex = current.findIndex((entry) => entry.product.id === product.id)
        if (existingIndex >= 0) {
          const nextQty = current[existingIndex].quantity + quantity
          if (nextQty > product.stock) {
            throw new Error(`Only ${product.stock} unit(s) of ${product.name} available in stock.`)
          }
          current[existingIndex] = { ...current[existingIndex], product, quantity: nextQty }
        } else {
          if (quantity > product.stock) {
            throw new Error(`Only ${product.stock} unit(s) of ${product.name} available in stock.`)
          }
          current.unshift({ product, quantity })
        }
        writeGuestCart(current)
        setCart(summarizeGuestItems(current))
        return
      }

      setSyncing(true)
      try {
        const data = await apiFetch('/api/cart/items/', {
          method: 'POST',
          auth: true,
          body: JSON.stringify({ product_id: product.id, quantity }),
        })
        applyServerCart(data)
      } finally {
        setSyncing(false)
      }
    },
    [isAuthenticated, applyServerCart],
  )

  const updateQuantity = useCallback(
    async (item, quantity) => {
      if (!isAuthenticated) {
        const current = readGuestCart()
        const next =
          quantity <= 0
            ? current.filter((entry) => entry.product.id !== item.product.id)
            : current.map((entry) => {
                if (entry.product.id !== item.product.id) return entry
                if (quantity > item.product.stock) {
                  throw new Error(`Only ${item.product.stock} unit(s) available in stock.`)
                }
                return { ...entry, quantity }
              })
        writeGuestCart(next)
        setCart(summarizeGuestItems(next))
        return
      }

      setSyncing(true)
      try {
        const data = await apiFetch(`/api/cart/items/${item.id}/`, {
          method: 'PATCH',
          auth: true,
          body: JSON.stringify({ quantity }),
        })
        applyServerCart(data)
      } finally {
        setSyncing(false)
      }
    },
    [isAuthenticated, applyServerCart],
  )

  const removeItem = useCallback(
    async (item) => {
      if (!isAuthenticated) {
        const next = readGuestCart().filter((entry) => entry.product.id !== item.product.id)
        writeGuestCart(next)
        setCart(summarizeGuestItems(next))
        return
      }

      setSyncing(true)
      try {
        const data = await apiFetch(`/api/cart/items/${item.id}/`, {
          method: 'DELETE',
          auth: true,
        })
        applyServerCart(data)
      } finally {
        setSyncing(false)
      }
    },
    [isAuthenticated, applyServerCart],
  )

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) {
      writeGuestCart([])
      setCart(summarizeGuestItems([]))
      return
    }

    setSyncing(true)
    try {
      const data = await apiFetch('/api/cart/', {
        method: 'DELETE',
        auth: true,
      })
      applyServerCart(data)
    } finally {
      setSyncing(false)
    }
  }, [isAuthenticated, applyServerCart])

  return (
    <CartContext.Provider
      value={{
        items: cart.items,
        itemCount: cart.itemCount,
        subtotal: cart.subtotal,
        loading,
        syncing,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
