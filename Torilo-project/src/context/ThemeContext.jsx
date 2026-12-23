import { useCallback, useEffect, useState } from 'react'
import { ThemeContext } from './useTheme'

const STORAGE_KEY = 'sonicgadgets_theme'
const VALID_THEMES = new Set(['system', 'light', 'dark'])

function getSavedTheme() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return VALID_THEMES.has(raw) ? raw : 'system'
  } catch {
    return 'system'
  }
}

function getSystemPreference() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return 'light'
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getSavedTheme)
  const [systemTheme, setSystemTheme] = useState(getSystemPreference)

  useEffect(() => {
    if (!window.matchMedia) {
      return undefined
    }
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event) => {
      setSystemTheme(event.matches ? 'dark' : 'light')
    }
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const resolvedTheme = theme === 'system' ? systemTheme : theme

  useEffect(() => {
    const isDark = resolvedTheme === 'dark'
    document.documentElement.classList.toggle('dark', isDark)
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light'
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [theme, resolvedTheme])

  const setTheme = useCallback((nextTheme) => {
    setThemeState(VALID_THEMES.has(nextTheme) ? nextTheme : 'system')
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, systemTheme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
