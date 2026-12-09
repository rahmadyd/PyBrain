import { Link } from 'react-router-dom'
import {
  Award,
  Box,
  Boxes,
  Brain,
  Bug,
  CheckCircle2,
  Flame,
  Footprints,
  Gavel,
  Layers,
  Lock,
  Puzzle,
  Repeat,
  Star,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react'
import { useProgress } from '../context/ProgressContext'
import { PageHeader } from '../components/layout/AppShell'
import { ProgressBar } from '../components/ui/ProgressBar'
import { BADGES } from '../data/achievements'
import { cn } from '../lib/utils'

const BADGE_ICONS: Record<string, typeof Award> = {
  footprints: Footprints,
  box: Box,
  repeat: Repeat,
  bug: Bug,
  wrench: Wrench,
  layers: Layers,
  boxes: Boxes,
  puzzle: Puzzle,
  trophy: Trophy,
  star: Star,
  brain: Brain,
  flame: Flame,
  gavel: Gavel,
}

const ACCENT: Record<string, { bg: string; text: string }> = {
  brand: { bg: 'bg-brand-500/12', text: 'text-brand-500 dark:text-brand-300' },
  mint: { bg: 'bg-mint-500/12', text: 'text-mint-600 dark:text-mint-400' },
  sun: { bg: 'bg-sun-400/15', text: 'text-sun-600 dark:text-sun-400' },
  berry: { bg: 'bg-berry-500/12', text: 'text-berry-500 dark:text-berry-400' },
}

export function AchievementsPage() {
  const { progress, level } = useProgress()
  const earned = progress.badges.length
  const correctTotal = Object.values(progress.questionStats).reduce((s, q) => s + q.correct, 0)

  function hintFor(id: string): string | null {
    switch (id) {
      case 'loop-master':
        return `${progress.topicStats['Perulangan']?.correct ?? 0}/5 soal perulangan benar`
      case 'problem-solver':
        return `${Math.min(progress.gameHistory.length, 10)}/10 sesi game`
      case 'quiz-whiz':
        return `${Math.min(correctTotal, 25)}/25 jawaban benar`
      case 'daily-streak':
        return `${Object.values(progress.dailyChallenges).filter((d) => d.completed).length}/3 daily challenge`
      case 'level-5':
        return `Level ${level.level}/5`
      case 'perfect-run': {
        const perfect = progress.gameHistory.filter((g) => g.total >= 5 && g.score === g.total).length
        return `${Math.min(perfect, 1)}/1 game sempurna`
      }
      case 'judge-rookie':
        return `${Math.min(progress.solvedChallenges.length, 3)}/3 soal Mini Judge`
      default:
        return null
    }
  }

  const milestones = [
    { label: 'Pelajaran pertama', done: progress.completedLessons.length >= 1, value: `${progress.completedLessons.length}` },
    { label: '5 pelajaran', done: progress.completedLessons.length >= 5, value: `${progress.completedLessons.length}/5` },
    { label: '10 pelajaran', done: progress.completedLessons.length >= 10, value: `${progress.completedLessons.length}/10` },
    { label: 'Game pertama', done: progress.gameHistory.length >= 1, value: `${progress.gameHistory.length}` },
    { label: '10 sesi game', done: progress.gameHistory.length >= 10, value: `${progress.gameHistory.length}/10` },
    { label: '25 sesi game', done: progress.gameHistory.length >= 25, value: `${progress.gameHistory.length}/25` },
    { label: 'Level 5', done: level.level >= 5, value: `Lv ${level.level}` },
    { label: 'Level 10', done: level.level >= 10, value: `Lv ${level.level}` },
  ]

  return (
    <div>
      <PageHeader
        eyebrow="Achievements"
        title="Pencapaian & level"
        description="XP diberikan untuk pemahaman dan konsistensi, bukan kecepatan. Setiap badge menandai satu langkah nyata."
      />

      <section className="card relative mb-4 overflow-hidden p-5">
        <div className="decor absolute -right-10 -top-10 h-36 w-36 rounded-full bg-sun-400/15 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-xl font-extrabold text-white shadow-lg shadow-brand-500/30">
            {level.level}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-wider text-muted">Level saat ini</p>
            <h2 className="text-xl font-extrabold">{level.title}</h2>
            <ProgressBar value={level.progress} className="mt-2" />
            <p className="mt-1 text-[11px] text-muted">
              {level.xpIntoLevel}/{level.xpForNext} XP menuju level {level.level + 1} · {progress.xp} XP total
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <div className="rounded-xl bg-surface-2/70 px-3 py-2 text-center">
              <p className="text-lg font-bold">{earned}</p>
              <p className="text-[10px] text-muted">badge</p>
            </div>
            <div className="rounded-xl bg-surface-2/70 px-3 py-2 text-center">
              <p className="text-lg font-bold">{BADGES.length - earned}</p>
              <p className="text-[10px] text-muted">terkunci</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BADGES.map((badge) => {
          const Icon = BADGE_ICONS[badge.icon] ?? Award
          const accent = ACCENT[badge.accent] ?? ACCENT.brand
          const unlocked = progress.badges.includes(badge.id)
          const hint = hintFor(badge.id)
          return (
            <div
              key={badge.id}
              className={cn(
                'card relative p-4 transition',
                unlocked ? 'border-sun-400/30' : 'opacity-90',
              )}
            >
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                    unlocked ? accent.bg : 'bg-surface-2',
                    unlocked ? accent.text : 'text-muted',
                  )}
                >
                  {unlocked ? <Icon size={20} /> : <Lock size={17} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold">{badge.name}</p>
                    {unlocked && <CheckCircle2 size={14} className="shrink-0 text-good" />}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">{badge.description}</p>
                  {unlocked ? (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-sun-400/10 px-2 py-0.5 text-[10px] font-medium text-sun-600 dark:text-sun-400">
                      <Zap size={9} /> Terbuka
                    </span>
                  ) : (
                    hint && <p className="mt-1.5 font-mono text-[10px] text-muted">{hint}</p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <section className="card mt-4 p-4">
        <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold">
          <Trophy size={15} className="text-sun-500" /> Milestone
        </h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {milestones.map((m) => (
            <div
              key={m.label}
              className={cn(
                'flex items-center gap-2 rounded-lg border px-2.5 py-2',
                m.done ? 'border-good/30 bg-good/8' : 'border-line bg-surface-2/40',
              )}
            >
              {m.done ? (
                <CheckCircle2 size={15} className="shrink-0 text-good" />
              ) : (
                <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-line" />
              )}
              <span className={cn('min-w-0 flex-1 truncate text-[11px]', m.done ? 'font-medium' : 'text-muted')}>
                {m.label}
              </span>
              <span className="shrink-0 font-mono text-[10px] text-muted">{m.value}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-muted">
          Ingin menambah XP?{' '}
          <Link to="/learn" className="font-medium text-brand-500 hover:underline dark:text-brand-300">
            Selesaikan pelajaran
          </Link>{' '}
          atau{' '}
          <Link to="/arcade" className="font-medium text-brand-500 hover:underline dark:text-brand-300">
            mainkan game
          </Link>
          .
        </p>
      </section>
    </div>
  )
}
