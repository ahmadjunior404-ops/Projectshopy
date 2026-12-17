import {
  FiBox,
  FiClock,
  FiShoppingBag,
  FiUsers,
} from 'react-icons/fi'
import { formatNaira } from '../../utils/currency'

function NairaBadgeIcon({ className }) {
  return (
    <span aria-hidden="true" className={`font-bold leading-none ${className}`}>
      ₦
    </span>
  )
}

export function AdminStatsGrid({ stats }) {
  const cards = [
    {
      label: 'Registered Customers',
      value: stats?.total_customers ?? 0,
      icon: FiUsers,
      accent: 'bg-cyan-50 text-cyan-700',
    },
    {
      label: 'Total Products',
      value: stats?.total_products ?? 0,
      icon: FiBox,
      accent: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Total Orders',
      value: stats?.total_orders ?? 0,
      icon: FiShoppingBag,
      accent: 'bg-slate-100 text-slate-800',
    },
    {
      label: 'Successful Sales',
      value: formatNaira(stats?.successful_sales ?? 0),
      icon: NairaBadgeIcon,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Pending Orders',
      value: stats?.pending_orders ?? 0,
      icon: FiClock,
      accent: 'bg-amber-50 text-amber-700',
    },
  ]

  return (
    <section aria-label="Dashboard statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">{card.label}</span>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.accent}`}
              >
                <Icon className="h-4 w-4 text-base" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-xl font-bold tabular-nums text-slate-900 xl:text-2xl">
              {card.value}
            </p>
          </div>
        )
      })}
    </section>
  )
}
