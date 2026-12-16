import { FiLoader } from 'react-icons/fi'

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-9 w-9',
}

export function LoadingSpinner({ size = 'md', label = '' }) {
  return (
    <div className="inline-flex items-center gap-2 text-slate-600" role="status">
      <FiLoader
        className={`animate-spin text-cyan-600 ${SIZE_CLASSES[size] || SIZE_CLASSES.md}`}
        aria-hidden="true"
      />
      {label ? (
        <span className="text-sm font-medium">{label}</span>
      ) : (
        <span className="sr-only">Loading...</span>
      )}
    </div>
  )
}
