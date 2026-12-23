import { useEffect, useState } from 'react'
import { BrandMark } from './BrandLogo'
import { STORE_CONFIG } from '../config/store'

function getInitialPhase() {
  if (typeof window === 'undefined') {
    return 'done'
  }
  if (window.location.pathname.startsWith('/payment/')) {
    return 'done'
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return 'done'
  }
  return 'intro'
}

/**
 * Full-screen Curtain Wipe brand splash shown on initial page load.
 */
export function SplashScreen() {
  const [phase, setPhase] = useState(getInitialPhase)

  useEffect(() => {
    if (phase !== 'intro') {
      return undefined
    }

    const liftTimer = setTimeout(() => {
      setPhase('lifting')
    }, 1150)

    return () => clearTimeout(liftTimer)
  }, [phase])

  useEffect(() => {
    if (phase !== 'lifting') {
      return undefined
    }

    const doneTimer = setTimeout(() => {
      setPhase('done')
    }, 700)

    return () => clearTimeout(doneTimer)
  }, [phase])

  if (phase === 'done') {
    return null
  }

  const isLifting = phase === 'lifting'

  return (
    <div
      role="dialog"
      aria-label="Welcome to SonicGadgets"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 text-white transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        isLifting ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl"
      />

      <div className="relative flex flex-col items-center text-center">
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden="true"
            className="animate-splash-ring absolute inset-0 rounded-2xl border border-cyan-400/50"
          />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-cyan-400/30 bg-slate-900 shadow-2xl shadow-cyan-500/20">
            <BrandMark className="h-14 w-14" />
          </span>
        </div>

        <h2 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Sonic<span className="text-cyan-400">Gadgets</span>
        </h2>

        <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-cyan-300">
          Verified Tech · {STORE_CONFIG.currencyCode} ({STORE_CONFIG.currencySymbol}) · Fast Delivery
        </p>

        <div className="mt-7 h-1 w-48 overflow-hidden rounded-full bg-slate-800 sm:w-56">
          <div className="animate-splash-progress h-full w-full rounded-full bg-gradient-to-r from-cyan-400 to-cyan-200" />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setPhase('lifting')}
        className="absolute bottom-7 right-6 rounded-full border border-slate-700/80 bg-slate-900/80 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:text-white"
      >
        Skip →
      </button>
    </div>
  )
}
