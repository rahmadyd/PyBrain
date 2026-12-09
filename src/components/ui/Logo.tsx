import { cn } from '../../lib/utils'

interface LogoProps {
  className?: string
  showText?: boolean
  size?: number
}

export function Logo({ className, showText = true, size = 36 }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="pq-logo" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8B7CF6" />
            <stop offset="0.55" stopColor="#6C5CE7" />
            <stop offset="1" stopColor="#4A38B3" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="17" fill="url(#pq-logo)" />
        <path
          d="M20 24L30 34L20 44"
          stroke="white"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M35 44H46" stroke="white" strokeWidth="5" strokeLinecap="round" />
        <circle cx="46" cy="21" r="5" fill="#2DD4BF" />
        <circle cx="46" cy="21" r="2" fill="#0A0E19" />
      </svg>
      {showText && (
        <div className="leading-tight">
          <span className="block text-[15px] font-extrabold tracking-tight">Python Quest</span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
            Learn · Play · Level up
          </span>
        </div>
      )}
    </div>
  )
}
