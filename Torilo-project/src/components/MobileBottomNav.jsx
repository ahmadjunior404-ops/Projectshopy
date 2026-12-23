import { NavLink } from 'react-router-dom'
import { FiGrid, FiHome, FiPackage, FiShield, FiShoppingCart, FiUser } from 'react-icons/fi'
import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'

/**
 * Sticky mobile thumb-zone navigation bar shown below `md`.
 */
export function MobileBottomNav() {
  const { isAuthenticated, isAdmin } = useAuth()
  const { itemCount } = useCart()

  const items = [
    { to: '/', label: 'Home', icon: FiHome, end: true },
    { to: '/products', label: 'Catalog', icon: FiGrid },
    { to: '/cart', label: 'Cart', icon: FiShoppingCart, badge: itemCount },
    { to: '/orders', label: 'Orders', icon: FiPackage },
    isAdmin
      ? { to: '/admin', label: 'Admin', icon: FiShield }
      : { to: isAuthenticated ? '/profile' : '/login', label: isAuthenticated ? 'Account' : 'Sign In', icon: FiUser },
  ]

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] font-semibold transition ${
                  isActive
                    ? 'text-cyan-700 dark:text-cyan-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`relative flex h-7 w-11 items-center justify-center rounded-full transition ${
                      isActive ? 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/70 dark:text-cyan-300' : ''
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-slate-900 px-1 text-[9px] font-bold leading-4 text-white dark:bg-cyan-500 dark:text-slate-950">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </span>
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
