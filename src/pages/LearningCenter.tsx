import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  BarChart3,
  BookA,
  BookOpen,
  Boxes,
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Layers,
  Lock,
  Play,
  Puzzle,
  Rocket,
  Sprout,
  Terminal,
  Wrench,
} from 'lucide-react'
import type { World } from '../types'
import { WORLDS } from '../data/curriculum'
import { useProgress } from '../context/ProgressContext'
import { PageHeader } from '../components/layout/AppShell'
import { ProgressBar } from '../components/ui/ProgressBar'
import { CodeBlock } from '../components/ui/CodeBlock'
import { cn } from '../lib/utils'

const WORLD_ICONS: Record<string, typeof Sprout> = {
  sprout: Sprout,
  layers: Layers,
  boxes: Boxes,
  wrench: Wrench,
  puzzle: Puzzle,
  chart: BarChart3,
  brain: Brain,
  rocket: Rocket,
}

const ACCENT: Record<string, { bg: string; text: string; bar: string }> = {
  brand: { bg: 'bg-brand-500/12', text: 'text-brand-500 dark:text-brand-300', bar: 'bg-brand-500' },
  mint: { bg: 'bg-mint-500/12', text: 'text-mint-600 dark:text-mint-400', bar: 'bg-mint-500' },
  sun: { bg: 'bg-sun-400/15', text: 'text-sun-600 dark:text-sun-400', bar: 'bg-sun-400' },
  berry: { bg: 'bg-berry-500/12', text: 'text-berry-500 dark:text-berry-400', bar: 'bg-berry-500' },
}

const CHEATS = [
  { title: 'Variabel & Tipe', code: 'nama = "Ayu"\numur = 20\ntinggi = 158.5\naktif = True' },
  { title: 'Kondisi', code: 'if nilai >= 90:\n    print("A")\nelif nilai >= 75:\n    print("B")\nelse:\n    print("C")' },
  { title: 'Perulangan', code: 'for i in range(5):\n    print(i)\n\nwhile n > 0:\n    n -= 1' },
  { title: 'Fungsi', code: 'def luas(p, l):\n    return p * l\n\nprint(luas(3, 4))' },
  { title: 'List & Slicing', code: 'buah = ["apel", "jeruk"]\nbuah.append("mangga")\nprint(buah[0], buah[-1])\nprint(buah[1:])' },
  { title: 'Dictionary', code: 'siswa = {"nama": "Budi", "umur": 17}\nprint(siswa["nama"])\nprint(siswa.get("kota", "-"))' },
]

function LessonCard({ lesson }: { lesson: World['modules'][number]['lessons'][number] }) {
  const { progress } = useProgress()
  const done = progress.completedLessons.includes(lesson.id)
  const bookmark = progress.lessonBookmarks[lesson.id] ?? 0
  return (
    <Link
      to={`/learn/${lesson.id}`}
      className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-3 transition hover:border-brand-500/40 hover:bg-brand-500/5"
    >
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
          done ? 'bg-good/12 text-good' : bookmark > 0 ? 'bg-sun-400/15 text-sun-600 dark:text-sun-400' : 'bg-surface-2 text-muted',
        )}
      >
        {done ? <CheckCircle2 size={17} /> : bookmark > 0 ? <Play size={16} /> : <BookOpen size={16} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{lesson.title}</p>
        <p className="line-clamp-1 text-xs text-muted">{lesson.summary}</p>
      </div>
      <span className="hidden shrink-0 items-center gap-1 text-[11px] text-muted sm:flex">
        <Clock size={11} /> {lesson.estMinutes}m
      </span>
      <ChevronRight size={15} className="shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
    </Link>
  )
}

function WorldSection({ world }: { world: World }) {
  const { progress } = useProgress()
  const Icon = WORLD_ICONS[world.icon] ?? Sprout
  const accent = ACCENT[world.accent] ?? ACCENT.brand
  const lessons = world.modules.flatMap((m) => m.lessons)
  const done = lessons.filter((l) => progress.completedLessons.includes(l.id)).length
  const pct = lessons.length ? done / lessons.length : 0

  return (
    <section id={world.id} className="scroll-mt-6">
      <div className="flex items-center gap-3">
        <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', accent.bg, accent.text)}>
          <Icon size={21} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-base font-bold">{world.title}</h2>
            <span className="chip hidden sm:inline-flex">{world.subtitle}</span>
          </div>
          <p className="line-clamp-1 text-xs text-muted">{world.description}</p>
        </div>
        <span className="shrink-0 text-xs font-semibold text-muted">
          {done}/{lessons.length}
        </span>
      </div>
      <ProgressBar value={pct} size="sm" className="mt-2.5" barClassName={accent.bar} />
      <div className="mt-3 space-y-4">
        {world.modules.map((mod) => (
          <div key={mod.id}>
            <div className="mb-1.5 flex items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-muted">{mod.title}</h3>
              <span className="h-px flex-1 bg-line" />
              <span className="text-[10px] text-muted">{mod.lessons.length} pelajaran</span>
            </div>
            <p className="mb-2 text-xs text-muted">{mod.description}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {mod.lessons.map((lesson) => (
                <LessonCard key={lesson.id} lesson={lesson} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function LearningCenterPage() {
  const available = WORLDS.filter((w) => w.available)
  const locked = WORLDS.filter((w) => !w.available)
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash])

  return (
    <div>
      <PageHeader
        eyebrow="Learning Center"
        title="Roadmap belajar Python"
        description="Dari fondasi sampai AI Engineering. Dunia 1-3 sudah bisa dimainkan sekarang, dunia berikutnya menyusul."
      />

      <div className="mb-5 grid gap-2.5 sm:grid-cols-3">
        <Link to="/visualizers" className="card card-hover flex items-center gap-3 p-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/12 text-brand-500">
            <Eye size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold">Python Visualizer</p>
            <p className="text-[11px] text-muted">Eksekusi kode langkah demi langkah</p>
          </div>
        </Link>
        <Link to="/glossary" className="card card-hover flex items-center gap-3 p-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-mint-500/12 text-mint-500">
            <BookA size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold">Glosarium</p>
            <p className="text-[11px] text-muted">Istilah programming dijelaskan sederhana</p>
          </div>
        </Link>
        <Link to="/playground" className="card card-hover flex items-center gap-3 p-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sun-400/15 text-sun-600 dark:text-sun-400">
            <Terminal size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold">Playground</p>
            <p className="text-[11px] text-muted">Jalankan Python & Mini Judge</p>
          </div>
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <div className="space-y-8">
          {available.map((world) => (
            <WorldSection key={world.id} world={world} />
          ))}

          <section>
            <h2 className="mb-1 text-sm font-bold">Dunia berikutnya</h2>
            <p className="mb-3 text-xs text-muted">
              Arsitektur kurikulum sudah siap menerima dunia baru tanpa membangun ulang aplikasi.
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {locked.map((world) => {
                const Icon = WORLD_ICONS[world.icon] ?? Rocket
                return (
                  <div key={world.id} className="rounded-xl border border-dashed border-line bg-surface/50 p-3.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-2 text-muted">
                        <Icon size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-muted">{world.title}</p>
                        <p className="text-[10px] uppercase tracking-wide text-muted/70">{world.subtitle}</p>
                      </div>
                      <Lock size={13} className="text-muted" />
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-muted">{world.description}</p>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card p-4">
            <h2 className="mb-2 text-sm font-bold">Cheat Sheet Python</h2>
            <div className="space-y-2">
              {CHEATS.map((c) => (
                <details key={c.title} className="group rounded-lg border border-line bg-surface-2/40">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-2.5 py-2 text-xs font-semibold">
                    {c.title}
                    <ChevronRight size={13} className="text-muted transition group-open:rotate-90" />
                  </summary>
                  <CodeBlock code={c.code} compact copyable={false} className="m-2 mt-0 border-0" />
                </details>
              ))}
            </div>
          </div>
          <div className="card p-4">
            <h2 className="text-sm font-bold">Cara belajar yang disarankan</h2>
            <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted">
              <li>1. Baca satu pelajaran sampai selesai.</li>
              <li>2. Mainkan visualizer-nya.</li>
              <li>3. Coba kode di Playground.</li>
              <li>4. Kunci dengan game terkait.</li>
              <li>5. Ulangi topik yang sering salah.</li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  )
}
