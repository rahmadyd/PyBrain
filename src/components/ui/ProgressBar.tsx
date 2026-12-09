import { cn } from '../../lib/utils'

interface ProgressBarProps {
  value: number
  className?: string
  barClassName?: string
  size?: 'sm' | 'md' | 'lg'
  label?: string
}

const SIZES = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5' }

export function ProgressBar({ value, className, barClassName, size = 'md', label }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)))
  return (
    <div
      className={cn('w-full overflow-hidden rounded-full bg-surface-2', SIZES[size], className)}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? 'Progres'}
    >
      <div
        className={cn('h-full rounded-full bg-brand-500 transition-[width] duration-500', barClassName)}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
