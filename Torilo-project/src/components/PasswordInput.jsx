import { useState } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'

/**
 * Password input with an accessible show/hide toggle button.
 */
export function PasswordInput({ className = '', ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative mt-1.5">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={`w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-11 text-sm text-slate-900 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20 ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute right-2.5 top-1/2 z-10 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600/40"
      >
        {visible ? (
          <FiEyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <FiEye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}
