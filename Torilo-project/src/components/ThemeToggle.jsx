import { useEffect, useRef, useState } from 'react'
import { FiCheck, FiMonitor, FiMoon, FiSun } from 'react-icons/fi'
import { useTheme } from '../context/useTheme'

const OPTIONS = [
  { value: 'system', label: 'System', icon: FiMonitor },
  { value: 'light', label: 'Light', icon: FiSun },
  { value: 'dark', label: 'Dark', icon: FiMoon },
]

/**
 * Theme switcher supporting System default, Light, and Dark preferences.
 */
export function ThemeToggle({ variant = 'icon', compact = false }) {
  const { theme, systemTheme, resolvedTheme, setTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (variant !== 'icon' || !menuOpen) {
      return undefined
    }
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleKey)
    }
  }, [variant, menuOpen])

  if (variant === 'segmented') {
    return (
      <div
        role="radiogroup"
        aria-label="Website theme preference"
        className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
      >
        {OPTIONS.map((option) => {
          const Icon = option.icon
          const selected = theme === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setTheme(option.value)}
              className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                selected
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-cyan-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{option.label}</span>
            </button>
          )
        })}
      </div>
    )
  }

  const ActiveIcon =
    theme === 'system' ? FiMonitor : resolvedTheme === 'dark' ? FiMoon : FiSun
  const activeColor =
    theme === 'dark' || (theme === 'system' && resolvedTheme === 'dark')
      ? 'text-cyan-400'
      : theme === 'light'
        ? 'text-amber-500'
        : 'text-slate-700 dark:text-slate-200'

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={`Change theme (current: ${theme}${theme === 'system' ? `, ${systemTheme}` : ''})`}
        title={`Theme: ${theme === 'system' ? `System (${systemTheme})` : theme}`}
        className={`inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${
          compact ? 'h-10 w-10' : 'h-9 w-9'
        }`}
      >
        <ActiveIcon className={`h-4 w-4 ${activeColor}`} aria-hidden="true" />
      </button>

      {menuOpen && (
        <div
          role="menu"
          aria-label="Theme options"
          className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Appearance
          </p>
          {OPTIONS.map((option) => {
            const Icon = option.icon
            const selected = theme === option.value
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setTheme(option.value)
                  setMenuOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium transition ${
                  selected
                    ? 'bg-cyan-50 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {option.label}
                    {option.value === 'system' ? ` (${systemTheme})` : ''}
                  </span>
                </span>
                {selected && <FiCheck className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
