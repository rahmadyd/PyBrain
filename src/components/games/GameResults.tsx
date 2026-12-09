import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, RotateCcw, Sparkles, Star, Trophy, Zap } from 'lucide-react'
import type { GameModeId } from '../../types'
import { badgeById } from '../../data/achievements'
import { gameModeById } from '../../data/gameModes'
import { cn } from '../../lib/utils'

interface GameResultsProps {
  mode: GameModeId
  score: number
  total: number
  xp: number
  newBadges: string[]
  onReplay: () => void
  customMessage?: string
}

function Ring({ percent, tone }: { percent: number; tone: string }) {
  const radius = 44
  const circumference = 2 * Math.PI * radius
  return (
    <svg viewBox="0 0 110 110" className="h-28 w-28" aria-hidden="true">
      <circle cx="55" cy="55" r={radius} fill="none" stroke="currentColor" strokeWidth="9" className="text-surface-2" />
      <motion.circle
        cx="55"
        cy="55"
        r={radius}
        fill="none"
        strokeWidth="9"
        strokeLinecap="round"
        className={tone}
        stroke="currentColor"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: circumference - (circumference * percent) / 100 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        transform="rotate(-90 55 55)"
      />
      <text x="55" y="52" textAnchor="middle" className="fill-ink font-sans text-[22px] font-extrabold">
        {percent}%
      </text>
      <text x="55" y="68" textAnchor="middle" className="fill-muted font-sans text-[9px] uppercase tracking-wider">
        akurasi
      </text>
    </svg>
  )
}

export function GameResults({ mode, score, total, xp, newBadges, onReplay, customMessage }: GameResultsProps) {
  const meta = gameModeById(mode)
  const percent = total > 0 ? Math.round((score / total) * 100) : 0
  const tone = percent >= 80 ? 'text-good' : percent >= 50 ? 'text-sun-500' : 'text-bad'
  const title =
    percent >= 90 ? 'Luar biasa!' : percent >= 70 ? 'Kerja bagus!' : percent >= 40 ? 'Terus berlatih!' : 'Awal yang baik!'
  const message =
    customMessage ??
    (percent >= 70
      ? 'Kamu menguasai sebagian besar konsep di sesi ini.'
      : 'Kesalahan adalah bagian dari belajar. Baca penjelasan tiap soal lalu coba lagi.')

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card mx-auto max-w-xl overflow-hidden"
    >
      <div className="relative border-b border-line bg-gradient-to-br from-brand-500/12 via-surface to-mint-500/10 px-6 py-7 text-center">
        <div className="decor absolute -right-6 -top-6 h-24 w-24 rounded-full bg-brand-500/10 blur-2xl" />
        <p className="eyebrow">{meta?.name ?? 'Game'}</p>
        <h2 className="mt-1 text-2xl font-extrabold">{title}</h2>
        <div className="mt-4 flex justify-center">
          <Ring percent={percent} tone={tone} />
        </div>
        <p className="mt-2 text-sm text-muted">
          {score} benar dari {total} soal
        </p>
      </div>

      <div className="space-y-4 p-5">
        <p className="text-center text-sm text-muted">{message}</p>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/60 px-3 py-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sun-400/15 text-sun-500">
              <Zap size={16} />
            </span>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted">XP didapat</p>
              <p className="text-sm font-bold">+{xp}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/60 px-3 py-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint-500/15 text-mint-500">
              <Trophy size={16} />
            </span>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted">Skor</p>
              <p className="text-sm font-bold">
                {score}/{total}
              </p>
            </div>
          </div>
        </div>

        {newBadges.length > 0 && (
          <div className="rounded-xl border border-sun-400/30 bg-sun-400/10 p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-sun-600 dark:text-sun-400">
              <Sparkles size={14} /> Badge baru terbuka!
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {newBadges.map((id) => {
                const badge = badgeById(id)
                if (!badge) return null
                return (
                  <span key={id} className="flex items-center gap-1 rounded-full bg-surface px-2 py-1 text-[11px] font-medium">
                    <Star size={11} className="text-sun-500" /> {badge.name}
                  </span>
                )
              })}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 pt-1 sm:flex-row">
          <button type="button" onClick={onReplay} className="btn-primary flex-1">
            <RotateCcw size={15} /> Main lagi
          </button>
          <Link to="/arcade" className="btn-secondary flex-1">
            <Home size={15} /> Arcade
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

export function GameHud({
  title,
  subtitle,
  score,
  progress,
  right,
  onQuit,
}: {
  title: string
  subtitle?: string
  score?: number
  progress?: number
  right?: React.ReactNode
  onQuit?: () => void
}) {
  return (
    <div className="mb-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {onQuit && (
            <button type="button" onClick={onQuit} className="btn-ghost h-8 px-2 text-xs" aria-label="Keluar dari game">
              <Home size={14} /> Keluar
            </button>
          )}
          <div>
            <h2 className="text-sm font-bold leading-tight">{title}</h2>
            {subtitle && <p className="text-[11px] text-muted">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {score !== undefined && (
            <span className="flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-bold">
              <Zap size={12} className="text-sun-500" /> {score}
            </span>
          )}
          {right}
        </div>
      </div>
      {progress !== undefined && (
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div
            className={cn('h-full rounded-full bg-brand-500 transition-[width] duration-300')}
            style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
          />
        </div>
      )}
    </div>
  )
}
