import { formatNaira } from '../../utils/currency'

export function AdminCustomersTab({ customers }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Registered Customers</h2>
        <p className="text-xs text-slate-500">
          Customer accounts, order counts, and verified Naira spend.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Total Spent</th>
              <th className="px-4 py-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No registered customers yet.
                </td>
              </tr>
            ) : (
              customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/70">
                  <td className="px-4 py-3 font-semibold text-slate-900">{customer.name}</td>
                  <td className="px-4 py-3 text-slate-600">{customer.email}</td>
                  <td className="px-4 py-3 text-slate-600">{customer.phone || '—'}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{customer.order_count}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {formatNaira(customer.total_spent || 0)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(customer.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
