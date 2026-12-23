import { useState } from 'react'
import { FiCheckCircle, FiMonitor, FiUser } from 'react-icons/fi'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ThemeToggle } from '../components/ThemeToggle'
import { useAuth } from '../context/useAuth'
import { useNotification } from '../context/useNotification'
import { useTheme } from '../context/useTheme'
import { apiFetch } from '../lib/api'

export function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const { theme, systemTheme } = useTheme()
  const { notifySuccess, notifyError } = useNotification()

  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSaved(false)
    setSaving(true)

    try {
      await apiFetch('/api/auth/me/', {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      })
      await refreshUser()
      setSaved(true)
      notifySuccess('Profile updated successfully.')
    } catch (err) {
      const msg = err.message || 'Unable to update profile.'
      setError(msg)
      notifyError(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
            <FiUser className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Account Profile</h1>
            <p className="text-xs text-slate-500">
              Update your contact details for faster checkout and delivery updates
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {saved && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
          >
            <FiCheckCircle className="h-4 w-4" aria-hidden="true" />
            <span>Your profile information has been saved.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20"
            />
          </div>

          <div>
            <label htmlFor="profile-phone" className="block text-sm font-medium text-slate-700">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 800 000 0000"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-80 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
          >
            {saving ? (
              <LoadingSpinner size="sm" tone="inverse" label="Saving..." />
            ) : (
              'Save Changes'
            )}
          </button>
        </form>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-400">
            <FiMonitor className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Display &amp; Theme
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {theme === 'system'
                ? `Matching your device setting (${systemTheme === 'dark' ? 'Dark' : 'Light'})`
                : `Manual theme: ${theme === 'dark' ? 'Dark' : 'Light'}`}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <ThemeToggle variant="segmented" />
        </div>
      </section>
    </div>
  )
}
