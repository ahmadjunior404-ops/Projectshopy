import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  FiGrid,
  FiHome,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiSearch,
  FiShield,
  FiShoppingCart,
  FiUser,
  FiX,
} from 'react-icons/fi'
import { BrandLogo } from './BrandLogo'
import { GlobalSearch } from './GlobalSearch'
import { ThemeToggle } from './ThemeToggle'
import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'
import { useNotification } from '../context/useNotification'

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { itemCount } = useCart()
  const { notifyInfo } = useNotification()
  const navigate = useNavigate()

  const navLinks = [
    { to: '/', label: 'Home', icon: FiHome },
    { to: '/products', label: 'Catalog', icon: FiGrid },
    { to: '/orders', label: 'Track Order', icon: FiPackage },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: FiShield }] : []),
  ]

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    notifyInfo('Signed out.')
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center text-slate-900 dark:text-white">
          <BrandLogo hideTaglineOnMobile />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-cyan-500 dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden md:block">
            <GlobalSearch
              variant="desktop"
              onRequestMobileOpen={() => {
                setMenuOpen(false)
                setMobileSearchOpen(true)
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false)
              setMobileSearchOpen((prev) => !prev)
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
            aria-expanded={mobileSearchOpen}
            aria-label="Toggle product search"
          >
            {mobileSearchOpen ? <FiX className="h-5 w-5" /> : <FiSearch className="h-5 w-5" />}
          </button>

          <ThemeToggle variant="icon" compact />

          <Link
            to="/cart"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:gap-2 sm:px-3"
          >
            <FiShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Cart</span>
            <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white dark:bg-cyan-500 dark:text-slate-950">
              {itemCount}
            </span>
          </Link>

          {isAuthenticated ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/profile"
                className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <FiUser className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                <span>{user.name}</span>
                {isAdmin && (
                  <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300 dark:bg-cyan-500 dark:text-slate-950">
                    ADMIN
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <FiLogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700 sm:inline-flex"
            >
              <FiUser className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen(false)
              setMenuOpen((prev) => !prev)
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="border-t border-slate-200 bg-slate-50 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <GlobalSearch
            variant="mobile"
            autoFocus
            onClose={() => setMobileSearchOpen(false)}
          />
        </div>
      )}

      {menuOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-3 shadow-lg dark:border-slate-800 dark:bg-slate-900 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1.5">
            {navLinks.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-slate-900 text-white dark:bg-cyan-500 dark:text-slate-950'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
            <div className="my-1 border-t border-slate-100 pt-2 dark:border-slate-800">
              <p className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Theme
              </p>
              <ThemeToggle variant="segmented" />
            </div>
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FiUser className="h-4 w-4 shrink-0 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                  <span>Profile ({user.name})</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FiLogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="mt-1 flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-cyan-600 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700"
              >
                <FiUser className="h-4 w-4" aria-hidden="true" />
                <span>Sign In / Register</span>
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
