import { STORE_CONFIG } from '../config/store'

export function BrandMark({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sg-cyan-grad" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="#0F172A" />
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="10"
        stroke="#22D3EE"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      {/* Left & right sonic arcs */}
      <path
        d="M11.5 14.5C9.5 17.5 9.5 22.5 11.5 25.5"
        stroke="#22D3EE"
        strokeOpacity="0.55"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M28.5 14.5C30.5 17.5 30.5 22.5 28.5 25.5"
        stroke="#22D3EE"
        strokeOpacity="0.55"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Central sonic pulse bolt */}
      <path
        d="M21.8 9.5L14.8 20.5H20.2L18.2 30.5L25.2 19.5H19.8L21.8 9.5Z"
        fill="url(#sg-cyan-grad)"
      />
    </svg>
  )
}

export function BrandLogo({
  showTagline = true,
  hideTaglineOnMobile = false,
  compact = false,
  inverted = false,
}) {
  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5">
      <BrandMark
        className={compact ? 'h-7 w-7 shrink-0' : 'h-8 w-8 shrink-0 sm:h-9 sm:w-9'}
      />
      <span className="text-left leading-tight">
        <span
          className={`block font-display font-extrabold tracking-tight ${
            inverted ? 'text-white' : 'text-slate-900 dark:text-white'
          } ${compact ? 'text-sm' : 'text-[15px] sm:text-base'}`}
        >
          Sonic<span className={inverted ? 'text-cyan-400' : 'text-cyan-600 dark:text-cyan-400'}>Gadgets</span>
        </span>
        {showTagline && (
          <span
            className={`${hideTaglineOnMobile ? 'hidden sm:block' : 'block'} text-[11px] font-medium ${
              inverted ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {STORE_CONFIG.tagline} · {STORE_CONFIG.currencyCode}
          </span>
        )}
      </span>
    </span>
  )
}
