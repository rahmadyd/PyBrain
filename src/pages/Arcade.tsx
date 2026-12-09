import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Brain,
  Bug,
  CalendarDays,
  Code2,
  Flame,
  Gamepad2,
  Heart,
  Layers,
  Lightbulb,
  Play,
  Puzzle,
  Sparkles,
  Swords,
  Terminal,
  Trophy,
} from 'lucide-react'
import { GAME_MODES } from '../data/gameModes'
import { useProgress } from '../context/ProgressContext'
import { PageHeader } from '../components/layout/AppShell'
import { Segmented } from '../components/ui/Extras'
import { todayKey } from '../lib/utils'
import { cn } from '../lib/utils'

const ICONS: Record<string, typeof Brain> = {
  brain: Brain,
  terminal: Terminal,
  bug: Bug,
  puzzle: Puzzle,
  code: Code2,
  lightbulb: Lightbulb,
  layers: Layers,
  calendar: CalendarDays,
  heart: Heart,
  swords: Swords,
}

const ACCENT: Record<string, { bg: string; text: string }> = {
  brand: { bg: 'bg-brand-500/12', text: 'text-brand-500 dark:text-brand-300' },
  mint: { bg: 'bg-mint-500/12', text: 'text-mint-600 dark:text-mint-400' },
  sun: { bg: 'bg-sun-400/15', text: 'text-sun-600 dark:text-sun-400' },
  berry: { bg: 'bg-berry-500/12', text: 'text-berry-500 dark:text-berry-400' },
}

type Filter = 'all' | 'quiz' | 'puzzle' | 'challenge'

export function ArcadePage() {
  const { progress } = useProgress()
  const [filter, setFilter] = useState<Filter>('all')
  const dailyDone = progress.dailyChallenges[todayKey()]?.completed

  const modes = GAME_MODES.filter((m) => {
    if (filter === 'all') return true
    if (filter === 'quiz') return m.kind === 'quiz' || m.kind === 'memory'
    if (filter === 'puzzle') return m.kind === 'puzzle' || m.kind === 'boss'
    return m.kind === 'daily' || m.kind === 'survival'
  })

  return (
    <div>
      <PageHeader
        eyebrow="Game Arcade"
        title="Belajar sambil bermain"
        description="Setiap mode punya mekanik berbeda. Semua jawaban salah tetap diberi penjelasan, tanpa hukuman permanen."
        action={
          <Link to="/arcade/daily-challenge" className="btn-primary text-xs">
            <Flame size={14} /> Daily Challenge
          </Link>
        }
      />

      <div className="relative mb-5 overflow-hidden rounded-2xl border border-line bg-gradient-to-r from-sun-400/15 via-surface to-brand-500/12 p-4 sm:p-5">
        <div className="decor absolute -right-8 -top-8 h-32 w-32 rounded-full bg-sun-400/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sun-400/20 text-sun-600 dark:text-sun-400">
              <CalendarDays size={22} />
            </span>
            <div>
              <p className="text-sm font-bold">Daily Challenge · {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}</p>
              <p className="text-xs text-muted">
                {dailyDone ? 'Sudah selesai hari ini. Masih bisa diulang untuk latihan.' : '7 soal campuran, bonus XP untuk yang selesai.'}
              </p>
            </div>
          </div>
          <Link to="/arcade/daily-challenge" className="btn-primary text-xs">
            <Play size={14} /> {dailyDone ? 'Main ulang' : 'Mulai'}
          </Link>
        </div>
      </div>

      <Segmented
        className="mb-4"
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'Semua' },
          { value: 'quiz', label: 'Kuis & Memori' },
          { value: 'puzzle', label: 'Puzzle & Boss' },
          { value: 'challenge', label: 'Harian & Survival' },
        ]}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {modes.map((mode) => {
          const Icon = ICONS[mode.icon] ?? Gamepad2
          const accent = ACCENT[mode.accent] ?? ACCENT.brand
          const best = progress.bestScores[mode.id]
          return (
            <Link key={mode.id} to={`/arcade/${mode.id}`} className="card card-hover group flex flex-col p-4">
              <div className="flex items-start justify-between">
                <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', accent.bg, accent.text)}>
                  <Icon size={20} />
                </span>
                {best !== undefined && (
                  <span className="flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-medium text-muted">
                    <Trophy size={10} className="text-sun-500" /> terbaik {best}
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-sm font-bold">{mode.name}</h2>
              <p className="text-[11px] font-medium text-brand-500 dark:text-brand-300">{mode.tagline}</p>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-muted">{mode.description}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-500 dark:text-brand-300">
                Main sekarang
                <Play size={12} className="transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          )
        })}
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-line bg-surface-2/50 p-3.5 text-xs text-muted">
        <Sparkles size={15} className="mt-0.5 shrink-0 text-brand-500" />
        <p>
          XP diberikan untuk pemahaman, konsistensi, dan penyelesaian, bukan kecepatan. Tidak ada nyawa
          yang hilang permanen dan tidak ada progres yang dihapus karena jawaban salah.
        </p>
      </div>
    </div>
  )
}
