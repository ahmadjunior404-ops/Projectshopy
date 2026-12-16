import { useCallback, useRef, useState } from 'react'
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from 'react-icons/fi'
import { NotificationContext } from './useNotification'

const STYLES = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  error: 'border-rose-200 bg-rose-50 text-rose-900',
  info: 'border-cyan-200 bg-cyan-50 text-cyan-900',
}

const ICONS = {
  success: FiCheckCircle,
  error: FiAlertCircle,
  info: FiInfo,
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const counterRef = useRef(0)

  const dismiss = useCallback((id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const notify = useCallback(
    (message, type = 'info', duration = 3500) => {
      if (!message) return null
      const id = ++counterRef.current
      setNotifications((prev) => [...prev.slice(-3), { id, message, type }])
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration)
      }
      return id
    },
    [dismiss],
  )

  const notifySuccess = useCallback(
    (message, duration) => notify(message, 'success', duration),
    [notify],
  )
  const notifyError = useCallback(
    (message, duration) => notify(message, 'error', duration),
    [notify],
  )
  const notifyInfo = useCallback(
    (message, duration) => notify(message, 'info', duration),
    [notify],
  )

  return (
    <NotificationContext.Provider
      value={{ notify, notifySuccess, notifyError, notifyInfo, dismiss }}
    >
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {notifications.map((item) => {
          const Icon = ICONS[item.type] || FiInfo
          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${
                STYLES[item.type] || STYLES.info
              }`}
            >
              <div className="flex items-start gap-2.5">
                <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="rounded p-0.5 opacity-70 transition hover:opacity-100"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>
          )
        })}
      </div>
    </NotificationContext.Provider>
  )
}
