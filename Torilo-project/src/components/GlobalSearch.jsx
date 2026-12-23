import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiLoader, FiSearch, FiX } from 'react-icons/fi'
import { apiFetch } from '../lib/api'
import { formatNaira } from '../utils/currency'

const QUICK_TERMS = ['iPhone', 'Laptop', 'Sony', 'Apple Watch', 'Power Bank']
const MAX_PREVIEW_RESULTS = 6

export function GlobalSearch({
  variant = 'desktop',
  autoFocus = false,
  onClose,
  onRequestMobileOpen,
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [totalMatches, setTotalMatches] = useState(0)
  const [loading, setLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [open, setOpen] = useState(variant === 'mobile')
  const [activeIndex, setActiveIndex] = useState(-1)

  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  const trimmedQuery = query.trim()

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus()
    }
  }, [autoFocus])

  useEffect(() => {
    if (variant !== 'desktop') {
      return undefined
    }

    const handleGlobalKeyDown = (event) => {
      const target = event.target
      const isTypingTarget =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      const isShortcut =
        ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') ||
        (event.key === '/' && !isTypingTarget)

      if (!isShortcut) {
        return
      }

      event.preventDefault()
      if (window.innerWidth < 768) {
        onRequestMobileOpen?.()
        return
      }

      inputRef.current?.focus()
      setOpen(true)
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [variant, onRequestMobileOpen])

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
        setActiveIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  useEffect(() => {
    if (!trimmedQuery) {
      return undefined
    }

    let active = true
    const timer = setTimeout(() => {
      apiFetch(`/api/products/?q=${encodeURIComponent(trimmedQuery)}`)
        .then((data) => {
          if (!active) {
            return
          }
          const matches = data.products || []
          setResults(matches.slice(0, MAX_PREVIEW_RESULTS))
          setTotalMatches(matches.length)
          setSearchError('')
        })
        .catch((err) => {
          if (active) {
            setResults([])
            setTotalMatches(0)
            setSearchError(err.message || 'Could not search catalog.')
          }
        })
        .finally(() => {
          if (active) {
            setLoading(false)
          }
        })
    }, 200)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [trimmedQuery])

  const applyQuery = (nextValue) => {
    const nextTrimmed = nextValue.trim()
    setQuery(nextValue)
    setActiveIndex(-1)
    setSearchError('')
    setOpen(true)
    if (nextTrimmed) {
      setLoading(true)
    } else {
      setLoading(false)
      setResults([])
      setTotalMatches(0)
    }
  }

  const closeSearch = () => {
    setOpen(false)
    setActiveIndex(-1)
    onClose?.()
  }

  const navigateToCatalog = (term = trimmedQuery) => {
    closeSearch()
    navigate(term ? `/products?q=${encodeURIComponent(term)}` : '/products')
  }

  const navigateToProduct = (slug) => {
    closeSearch()
    navigate(`/products/${slug}`)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (activeIndex >= 0 && results[activeIndex]) {
      navigateToProduct(results[activeIndex].slug)
      return
    }
    navigateToCatalog()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeSearch()
      inputRef.current?.blur()
      return
    }

    if (!results.length) {
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((prev) => (prev + 1 < results.length ? prev + 1 : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1))
    }
  }

  const showPanel = open && (variant === 'mobile' || Boolean(trimmedQuery) || open)

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <FiSearch
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={`global-search-results-${variant}`}
          aria-autocomplete="list"
          value={query}
          onChange={(e) => applyQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search iPhone, laptop, Sony..."
          aria-label="Search SonicGadgets catalog"
          className={
            variant === 'mobile'
              ? 'w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-16 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400'
              : 'w-48 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-12 text-xs text-slate-900 outline-none transition focus:w-64 focus:border-cyan-600 focus:bg-white focus:ring-2 focus:ring-cyan-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:bg-slate-900 lg:w-56 lg:focus:w-72'
          }
        />

        {query ? (
          <button
            type="button"
            onClick={() => {
              applyQuery('')
              inputRef.current?.focus()
            }}
            aria-label="Clear search query"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-100"
          >
            <FiX className="h-3.5 w-3.5" />
          </button>
        ) : (
          variant === 'desktop' && (
            <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400 lg:inline-block">
              /
            </kbd>
          )
        )}
      </form>

      {showPanel && (
        <div
          id={`global-search-results-${variant}`}
          role="listbox"
          className={
            variant === 'mobile'
              ? 'mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900'
              : 'absolute right-0 top-full z-50 mt-2 w-[22rem] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:w-[26rem]'
          }
        >
          {!trimmedQuery ? (
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Popular Searches
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {QUICK_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      applyQuery(term)
                      inputRef.current?.focus()
                    }}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-cyan-500 dark:hover:bg-cyan-950/60 dark:hover:text-cyan-300"
                  >
                    {term}
                  </button>
                ))}
              </div>
              <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => navigateToCatalog('')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700 hover:text-cyan-800 dark:text-cyan-400 dark:hover:text-cyan-300"
                >
                  Browse full catalog
                  <FiArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : loading ? (
            <div className="flex items-center gap-2.5 px-4 py-6 text-sm text-slate-500 dark:text-slate-400">
              <FiLoader className="h-4 w-4 animate-spin text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <span>Searching for &ldquo;{trimmedQuery}&rdquo;...</span>
            </div>
          ) : searchError ? (
            <div className="px-4 py-5 text-sm text-rose-600 dark:text-rose-400">{searchError}</div>
          ) : results.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                No products matched &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Try searching by model, brand (Apple, Samsung, Sony), or category.
              </p>
              <button
                type="button"
                onClick={() => navigateToCatalog('')}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                View all products
              </button>
            </div>
          ) : (
            <div>
              <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                {results.map((product, index) => {
                  const isHighlighted = index === activeIndex
                  return (
                    <li key={product.id} role="option" aria-selected={isHighlighted}>
                      <Link
                        to={`/products/${product.slug}`}
                        onClick={closeSearch}
                        onMouseEnter={() => setActiveIndex(index)}
                        className={`flex items-center gap-3 px-4 py-2.5 transition ${
                          isHighlighted
                            ? 'bg-cyan-50 dark:bg-cyan-950/60'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/80'
                        }`}
                      >
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5 dark:border-slate-700"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {product.name}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {product.brand} · {product.category?.name}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {formatNaira(product.price)}
                          </p>
                          <p
                            className={`text-[10px] font-medium ${
                              product.stock > 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {product.stock > 0 ? 'In stock' : 'Out of stock'}
                          </p>
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
              <button
                type="button"
                onClick={() => navigateToCatalog()}
                className="flex w-full items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-cyan-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-cyan-400 dark:hover:bg-slate-800"
              >
                <span>
                  See all {totalMatches} {totalMatches === 1 ? 'result' : 'results'} for &ldquo;
                  {trimmedQuery}&rdquo;
                </span>
                <FiArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
