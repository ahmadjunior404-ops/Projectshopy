import { Link } from 'react-router-dom'
import { FiArrowLeft, FiLayers } from 'react-icons/fi'

export function PlaceholderPage({ title, sliceLabel, description }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
          <FiLayers className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-cyan-700">
          {sliceLabel}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  )
}
