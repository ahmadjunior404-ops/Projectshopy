import { FiLoader } from 'react-icons/fi'

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-9 w-9',
}

const TONE_CLASSES = {
  default: {
    container: 'text-slate-700 dark:text-slate-200',
    icon: 'text-cyan-600 dark:text-cyan-400',
  },
  inverse: {
    container: 'text-white',
    icon: 'text-white',
  },
  inherit: {
    container: 'text-current',
    icon: 'text-current',
  },
}

export function LoadingSpinner({ size = 'md', label = '', tone = 'default' }) {
  const palette = TONE_CLASSES[tone] || TONE_CLASSES.default

  return (
    <div className={`inline-flex items-center gap-2 ${palette.container}`} role="status">
      <FiLoader
        className={`animate-spin shrink-0 ${palette.icon} ${SIZE_CLASSES[size] || SIZE_CLASSES.md}`}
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
