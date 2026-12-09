import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Flame,
  Gamepad2,
  Play,
  Sparkles,
  Target,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react'
import { ALL_LESSONS, AVAILABLE_WORLDS, firstUnfinishedLesson, worldCompletion } from '../data/curriculum'
import { useProgress } from '../context/ProgressContext'
import { ProgressBar } from '../components/ui/ProgressBar'
import { StatCard } from '../components/ui/Extras'
import { BADGES } from '../data/achievements'
import { gameModeById } from '../data/gameModes'
import { todayKey, timeAgo } from '../lib/utils'

function greeting(): string {
  const hour = new Date().getHours()
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 19) return 'Selamat sore'
  return 'Selamat malam'
}

export function HomePage() {
  const { progress, level } = useProgress()
  const next = firstUnfinishedLesson(progress.completedLessons)
  const completed = progress.completedLessons.length
  const totalLessons = ALL_LESSONS.length
  const attempts = Object.values(progress.topicStats).reduce((s, t) => s + t.attempts, 0)
  const correct = Object.values(progress.topicStats).reduce((s, t) => s + t.correct, 0)
  const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0
  const dailyDone = progress.dailyChallenges[todayKey()]?.completed
  const recentGames = progress.gameHistory.slice(0, 3)
  const earnedBadges = BADGES.filter((b) => progress.badges.includes(b.id))
  const nextBadges = BADGES.filter((b) => !progress.badges.includes(b.id)).slice(0, 3)
  const hasWeakness = Object.values(progress.questionStats).some((q) => q.attempts > 0 && q.correct < q.attempts)

  return (
    <div className="space-y-5 sm:space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-brand-500/15 via-surface to-mint-500/10 p-5 sm:p-8"
      >
        <div className="decor absolute inset-0 bg-grid opacity-40" />
        <div className="decor absolute -right-10 -top-10 h-48 w-48 animate-float rounded-full bg-brand-500/15 blur-3xl" />
        <div className="decor absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-mint-500/10 blur-3xl" />
        <div className="relative">
          <span className="chip border-brand-500/30 bg-brand-500/10 text-brand-600 dark:text-brand-300">
            <Sparkles size={12} /> {greeting()}, calon AI Engineer
          </span>
          <h1 className="mt-3 max-w-xl text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Belajar Python, naik level, sambil bermain.
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
            Pahami konsep lewat visual interaktif, latih otak dengan game, dan eksperimen kode di
            playground. Mulai dari nol, tanpa akun.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to={`/learn/${next.id}`} className="btn-primary">
              <Play size={15} />
              {completed > 0 ? 'Lanjut belajar' : 'Mulai belajar'}
            </Link>
            <Link to="/arcade" className="btn-secondary">
              <Gamepad2 size={15} /> Buka Arcade
            </Link>
          </div>
        </div>
      </motion.section>

      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <StatCard label="Level" value={level.level} hint={level.title} icon={<Zap size={15} />} accent="brand" />
        <StatCard label="Total XP" value={progress.xp} hint={`${level.xpIntoLevel}/${level.xpForNext} menuju level ${level.level + 1}`} icon={<Trophy size={15} />} accent="sun" />
        <StatCard label="Pelajaran" value={`${completed}/${totalLessons}`} hint="selesai" icon={<BookOpen size={15} />} accent="mint" />
        <StatCard label="Akurasi" value={`${accuracy}%`} hint={`${correct}/${attempts} jawaban`} icon={<Target size={15} />} accent="berry" />
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="flex items-center gap-1.5 text-sm font-bold">
              <BookOpen size={15} className="text-brand-500" /> Lanjutkan belajar
            </h2>
            <Link to="/learn" className="text-xs font-medium text-brand-500 hover:underline dark:text-brand-300">
              Semua pelajaran
            </Link>
          </div>
          <div className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500/12 text-lg font-extrabold text-brand-500 dark:text-brand-300">
                {next.worldId.replace('world-', '')}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
                  {AVAILABLE_WORLDS.find((w) => w.id === next.worldId)?.title}
                </p>
                <p className="truncate text-sm font-bold">{next.title}</p>
                <p className="line-clamp-1 text-xs text-muted">{next.summary}</p>
              </div>
              <Link to={`/learn/${next.id}`} className="btn-secondary shrink-0 text-xs">
                {progress.completedLessons.includes(next.id) ? 'Ulangi' : 'Mulai'} <ArrowRight size={14} />
              </Link>
            </div>
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-[11px] text-muted">
                <span>Progres keseluruhan</span>
                <span>{Math.round((completed / totalLessons) * 100)}%</span>
              </div>
              <ProgressBar value={completed / totalLessons} />
            </div>
          </div>
        </section>

        <section className="card flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="flex items-center gap-1.5 text-sm font-bold">
              <Calendar size={15} className="text-sun-500" /> Daily Challenge
            </h2>
            {dailyDone && <span className="chip border-good/30 bg-good/10 text-good">Selesai</span>}
          </div>
          <div className="flex flex-1 flex-col p-4">
            <p className="text-sm font-semibold">{dailyDone ? 'Sudah selesai hari ini!' : '7 soal campuran menantimu.'}</p>
            <p className="mt-1 flex-1 text-xs leading-relaxed text-muted">
              {dailyDone
                ? 'Setiap hari ada set baru. Kamu bisa mengulang set hari ini kapan saja.'
                : 'Set yang sama untuk semua orang hari ini. Selesaikan untuk bonus XP.'}
            </p>
            <Link to="/arcade/daily-challenge" className="btn-primary mt-3 text-xs">
              <Flame size={14} /> {dailyDone ? 'Main ulang' : 'Mulai hari ini'}
            </Link>
          </div>
        </section>
      </div>

      <section>
        <h2 className="mb-2.5 flex items-center gap-1.5 text-sm font-bold">
          <Sparkles size={15} className="text-brand-500" /> Rekomendasi untukmu
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Link to="/visualizers" className="card card-hover group p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-mint-500/12 text-mint-500">
              <Target size={17} />
            </span>
            <p className="mt-2.5 text-sm font-bold">Lihat visualizer</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Amati variabel, loop, dan fungsi berubah langkah demi langkah.
            </p>
          </Link>
          <Link to="/playground" className="card card-hover group p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/12 text-brand-500">
              <Terminal size={17} />
            </span>
            <p className="mt-2.5 text-sm font-bold">Eksperimen kode</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Tulis Python, isi stdin, atau uji solusi lewat Mini Judge.
            </p>
          </Link>
          {hasWeakness ? (
            <Link to="/arcade/brain-quiz?weak=1" className="card card-hover group p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-berry-500/12 text-berry-500">
                <Flame size={17} />
              </span>
              <p className="mt-2.5 text-sm font-bold">Latihan kelemahan</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Soal dari konsep yang sering kamu jawab salah.
              </p>
            </Link>
          ) : (
            <Link to="/arcade/survival" className="card card-hover group p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-berry-500/12 text-berry-500">
                <Flame size={17} />
              </span>
              <p className="mt-2.5 text-sm font-bold">Coba Survival Mode</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Tiga nyawa, soal makin sulit. Seberapa jauh kamu bertahan?
              </p>
            </Link>
          )}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="flex items-center gap-1.5 text-sm font-bold">
              <Gamepad2 size={15} className="text-mint-500" /> Baru dimainkan
            </h2>
            <Link to="/arcade" className="text-xs font-medium text-brand-500 hover:underline dark:text-brand-300">
              Arcade
            </Link>
          </div>
          <div className="divide-y divide-line">
            {recentGames.length === 0 && (
              <div className="px-4 py-6 text-center">
                <p className="text-xs text-muted">Belum ada game yang dimainkan.</p>
                <Link to="/arcade/brain-quiz" className="btn-secondary mt-2 text-xs">
                  Main Brain Quiz
                </Link>
              </div>
            )}
            {recentGames.map((g) => {
              const meta = gameModeById(g.mode)
              return (
                <div key={g.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-2 text-[11px] font-bold text-muted">
                    {g.score}/{g.total}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold">{meta?.name ?? g.label}</p>
                    <p className="text-[10px] text-muted">{timeAgo(g.at)} · +{g.xp} XP</p>
                  </div>
                  <Link to={`/arcade/${g.mode}`} className="text-[11px] font-medium text-brand-500 hover:underline dark:text-brand-300">
                    Ulang
                  </Link>
                </div>
              )
            })}
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="flex items-center gap-1.5 text-sm font-bold">
              <Trophy size={15} className="text-sun-500" /> Pencapaian
            </h2>
            <Link to="/achievements" className="text-xs font-medium text-brand-500 hover:underline dark:text-brand-300">
              Semua
            </Link>
          </div>
          <div className="p-4">
            {earnedBadges.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {earnedBadges.slice(-4).map((b) => (
                  <span key={b.id} className="flex items-center gap-1.5 rounded-full border border-sun-400/30 bg-sun-400/10 px-2.5 py-1 text-[11px] font-medium">
                    <Trophy size={11} className="text-sun-500" /> {b.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted">Selesaikan pelajaran atau game pertamamu untuk membuka badge.</p>
            )}
            <p className="mb-2 mt-4 text-[10px] font-bold uppercase tracking-wider text-muted">
              Berikutnya bisa kamu buka
            </p>
            <div className="space-y-1.5">
              {nextBadges.map((b) => (
                <div key={b.id} className="flex items-center gap-2 rounded-lg bg-surface-2/60 px-2.5 py-1.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-surface text-muted">
                    <Trophy size={12} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold">{b.name}</p>
                    <p className="truncate text-[10px] text-muted">{b.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="card p-4">
        <h2 className="mb-3 text-sm font-bold">Progres per dunia</h2>
        <div className="space-y-2.5">
          {AVAILABLE_WORLDS.map((world) => {
            const { done, total } = worldCompletion(world.id, progress.completedLessons)
            return (
              <div key={world.id}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <Link to={`/learn#${world.id}`} className="font-medium hover:text-brand-500">
                    {world.subtitle} · {world.title}
                  </Link>
                  <span className="text-muted">
                    {done}/{total}
                  </span>
                </div>
                <ProgressBar value={total ? done / total : 0} size="sm" barClassName={world.accent === 'brand' ? 'bg-brand-500' : world.accent === 'berry' ? 'bg-berry-500' : 'bg-mint-500'} />
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
