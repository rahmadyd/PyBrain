import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart3,
  CheckCircle2,
  Download,
  Eye,
  Flame,
  Moon,
  Play,
  RefreshCw,
  Scale,
  Settings2,
  Sparkles,
  Target,
  Timer,
  Trash2,
  TriangleAlert,
  Upload,
  Zap,
} from 'lucide-react'
import { useProgress } from '../context/ProgressContext'
import { PageHeader } from '../components/layout/AppShell'
import { ProgressBar } from '../components/ui/ProgressBar'
import { EmptyState, Modal, StatCard } from '../components/ui/Extras'
import { CodeBlock } from '../components/ui/CodeBlock'
import { gameModeById } from '../data/gameModes'
import { ALL_LESSONS, lessonById } from '../data/curriculum'
import { QUESTIONS } from '../data/questions'
import { CODE_PUZZLES, MEMORY_PAIRS } from '../data/games'
import { formatDate, timeAgo } from '../lib/utils'
import { cn } from '../lib/utils'

interface ExtraEntry {
  prompt: string
  topic: string
  lessonId?: string
}

const EXTRA_LOOKUP = new Map<string, ExtraEntry>()
for (const lesson of ALL_LESSONS) {
  for (const pq of lesson.practice) {
    EXTRA_LOOKUP.set(pq.id, {
      prompt: pq.prompt,
      topic: `Latihan · ${lesson.title}`,
      lessonId: lesson.id,
    })
  }
}
for (const p of CODE_PUZZLES) {
  EXTRA_LOOKUP.set(`puzzle-${p.id}`, { prompt: p.title, topic: `Puzzle · ${p.topic}` })
}
for (const p of MEMORY_PAIRS) {
  EXTRA_LOOKUP.set(`memory-${p.id}`, { prompt: `${p.a} ↔ ${p.b}`, topic: `Memori · ${p.category}` })
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  icon,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (value: boolean) => void
  icon: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-muted">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold">{label}</p>
        <p className="text-[11px] leading-snug text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200',
          checked ? 'bg-brand-500' : 'bg-surface-2 ring-1 ring-inset ring-line',
        )}
      >
        <span
          className={cn(
            'absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200',
            checked ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
    </div>
  )
}

export function ProgressPage() {
  const { progress, level, updateSettings, exportProgress, importProgress, resetProgress } = useProgress()
  const [resetOpen, setResetOpen] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const attempts = Object.values(progress.topicStats).reduce((s, t) => s + t.attempts, 0)
  const correct = Object.values(progress.topicStats).reduce((s, t) => s + t.correct, 0)
  const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0

  const topics = Object.entries(progress.topicStats)
    .map(([topic, stat]) => ({ topic, ...stat, acc: stat.attempts ? stat.correct / stat.attempts : 0 }))
    .sort((a, b) => b.attempts - a.attempts)

  const weak = Object.entries(progress.questionStats)
    .filter(([, stat]) => stat.attempts > 0 && stat.correct < stat.attempts)
    .map(([id, stat]) => {
      const question = QUESTIONS.find((q) => q.id === id)
      const extra = EXTRA_LOOKUP.get(id)
      return {
        id,
        prompt: question?.prompt ?? extra?.prompt ?? id,
        topic: question?.topic ?? extra?.topic ?? 'Latihan',
        lessonId: question?.relatedLesson ?? extra?.lessonId,
        stat,
      }
    })
    .sort((a, b) => a.stat.correct / a.stat.attempts - b.stat.correct / b.stat.attempts)
    .slice(0, 6)

  const revisionLessons = Array.from(new Set(weak.map((w) => w.lessonId).filter((id): id is string => Boolean(id))))
    .map((id) => lessonById(id))
    .filter((l): l is NonNullable<typeof l> => Boolean(l))
    .slice(0, 4)

  const history = progress.gameHistory.slice(0, 12)

  async function handleImportFile(file: File) {
    setImportError(null)
    try {
      const text = await file.text()
      importProgress(text)
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Gagal membaca file progres.')
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="My Progress"
        title="Perjalanan belajarmu"
        description="Semua data tersimpan lokal di browser ini. Kamu bisa mencadangkannya ke file kapan saja."
        action={
          <div className="flex gap-2">
            <button type="button" onClick={exportProgress} className="btn-secondary text-xs">
              <Download size={14} /> Export
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary text-xs">
              <Upload size={14} /> Import
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void handleImportFile(file)
                e.target.value = ''
              }}
            />
          </div>
        }
      />

      {importError && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-bad/30 bg-bad/10 p-3 text-xs text-bad">
          <TriangleAlert size={14} className="mt-0.5 shrink-0" /> {importError}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card relative overflow-hidden p-5 lg:col-span-1">
          <div className="decor absolute -right-8 -top-8 h-28 w-28 rounded-full bg-brand-500/15 blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="chip">
                <Zap size={11} className="text-sun-500" /> Level {level.level}
              </span>
              <span className="text-[11px] text-muted">{progress.xp} XP total</span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold">{level.title}</h2>
            <ProgressBar value={level.progress} className="mt-3" />
            <p className="mt-1.5 text-[11px] text-muted">
              {level.xpIntoLevel} / {level.xpForNext} XP menuju level {level.level + 1}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-lg bg-surface-2/70 py-2">
                <p className="text-lg font-bold">{progress.completedLessons.length}</p>
                <p className="text-[10px] text-muted">pelajaran selesai</p>
              </div>
              <div className="rounded-lg bg-surface-2/70 py-2">
                <p className="text-lg font-bold">{progress.gameHistory.length}</p>
                <p className="text-[10px] text-muted">sesi game</p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-lg bg-surface-2/70 px-2.5 py-1.5 text-[10px] text-muted">
              <span className="flex items-center gap-1">
                <Scale size={11} /> Mini Judge
              </span>
              <span className="font-semibold text-ink">{progress.solvedChallenges.length} soal lulus</span>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-2.5 lg:col-span-2">
          <StatCard label="Akurasi" value={`${accuracy}%`} hint={`${correct}/${attempts} jawaban benar`} icon={<Target size={15} />} accent="mint" />
          <StatCard label="Badge" value={progress.badges.length} hint="pencapaian terbuka" icon={<Sparkles size={15} />} accent="sun" />
          <StatCard label="Sesi game" value={progress.gameHistory.length} hint="total dimainkan" icon={<Play size={15} />} accent="brand" />
          <StatCard label="Topik dilatih" value={topics.length} hint="topik berbeda" icon={<BarChart3 size={15} />} accent="berry" />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-4">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <BarChart3 size={15} className="text-brand-500" /> Penguasaan per topik
          </h2>
          {topics.length === 0 ? (
            <p className="mt-2 text-xs text-muted">Belum ada data. Mainkan kuis atau latihan untuk mulai melacak.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {topics.map((t) => (
                <div key={t.topic}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium">{t.topic}</span>
                    <span className={cn('text-[11px]', t.acc >= 0.8 ? 'text-good' : t.acc < 0.5 ? 'text-bad' : 'text-muted')}>
                      {Math.round(t.acc * 100)}% · {t.attempts} soal
                    </span>
                  </div>
                  <ProgressBar
                    value={t.acc}
                    size="sm"
                    barClassName={t.acc >= 0.8 ? 'bg-good' : t.acc < 0.5 ? 'bg-bad' : 'bg-sun-400'}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-bold">
              <Flame size={15} className="text-berry-500" /> Sering salah
            </h2>
            {weak.length > 0 && (
              <Link to="/arcade/brain-quiz?weak=1" className="text-[11px] font-medium text-brand-500 hover:underline dark:text-brand-300">
                Latihan sekarang
              </Link>
            )}
          </div>
          {weak.length === 0 ? (
            <p className="mt-2 text-xs text-muted">
              Belum ada konsep yang sering salah. Terus bermain dan data akan muncul di sini.
            </p>
          ) : (
            <div className="mt-2 space-y-1.5">
              {weak.map(({ id, prompt, topic, stat }) => (
                <div key={id} className="rounded-lg border border-line bg-surface-2/50 px-2.5 py-2">
                  <p className="line-clamp-1 text-xs font-medium">{prompt}</p>
                  <p className="mt-0.5 text-[10px] text-muted">
                    {topic} · benar {stat.correct}/{stat.attempts}
                  </p>
                </div>
              ))}
            </div>
          )}
          {revisionLessons.length > 0 && (
            <div className="mt-3">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
                Pelajaran untuk diulang
              </p>
              <div className="flex flex-wrap gap-1.5">
                {revisionLessons.map((lesson) => (
                  <Link key={lesson.id} to={`/learn/${lesson.id}`} className="chip hover:border-brand-500/40 hover:text-brand-500">
                    {lesson.title}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="card mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Play size={15} className="text-mint-500" /> Riwayat game
          </h2>
          <span className="text-[11px] text-muted">{progress.gameHistory.length} sesi</span>
        </div>
        {history.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<Play size={20} />}
              title="Belum ada riwayat"
              description="Setiap sesi game yang selesai akan tercatat di sini beserta skor dan XP-nya."
              action={
                <Link to="/arcade" className="btn-primary text-xs">
                  Buka Arcade
                </Link>
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-line">
            {history.map((g) => {
              const meta = gameModeById(g.mode)
              const pct = g.total ? Math.round((g.score / g.total) * 100) : 0
              return (
                <div key={g.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold',
                      pct >= 80 ? 'bg-good/12 text-good' : pct >= 50 ? 'bg-sun-400/15 text-sun-600 dark:text-sun-400' : 'bg-bad/10 text-bad',
                    )}
                  >
                    {g.score}/{g.total}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold">{meta?.name ?? g.label}</p>
                    <p className="text-[10px] text-muted">
                      {timeAgo(g.at)} · {formatDate(g.at)} · +{g.xp} XP
                    </p>
                  </div>
                  <Link to={`/arcade/${g.mode}`} className="text-[11px] font-medium text-brand-500 hover:underline dark:text-brand-300">
                    Ulang
                  </Link>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="card mt-4 p-4">
        <h2 className="flex items-center gap-1.5 text-sm font-bold">
          <Settings2 size={15} className="text-muted" /> Pengaturan & Data
        </h2>
        <div className="mt-1 divide-y divide-line">
          <ToggleRow
            icon={<Moon size={14} />}
            label="Tema gelap"
            description="Ganti tampilan terang/gelap."
            checked={progress.settings.theme === 'dark'}
            onChange={(v) => updateSettings({ theme: v ? 'dark' : 'light' })}
          />
          <ToggleRow
            icon={<Eye size={14} />}
            label="Kurangi animasi"
            description="Matikan animasi dan transisi untuk kenyamanan."
            checked={progress.settings.reducedMotion}
            onChange={(v) => updateSettings({ reducedMotion: v })}
          />
          <ToggleRow
            icon={<Sparkles size={14} />}
            label="Mode fokus rendah distraksi"
            description="Sembunyikan elemen dekoratif."
            checked={progress.settings.lowDistraction}
            onChange={(v) => updateSettings({ lowDistraction: v })}
          />
          <ToggleRow
            icon={<Timer size={14} />}
            label="Timer di mode tantangan"
            description="Timer opsional pada Survival. Bisa dimatikan kapan saja."
            checked={progress.settings.timerEnabled}
            onChange={(v) => updateSettings({ timerEnabled: v })}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={exportProgress} className="btn-secondary text-xs">
            <Download size={14} /> Export progres
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary text-xs">
            <Upload size={14} /> Import progres
          </button>
          <button type="button" onClick={() => setResetOpen(true)} className="btn-danger text-xs">
            <Trash2 size={14} /> Reset progres
          </button>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Progres disimpan di LocalStorage browser ini. Jika data browser dibersihkan, progres bisa hilang.
          Export dulu ke file untuk cadangan.
        </p>
      </section>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset semua progres?"
        footer={
          <>
            <button type="button" className="btn-secondary text-xs" onClick={() => setResetOpen(false)}>
              Batal
            </button>
            <button
              type="button"
              className="btn-danger text-xs"
              onClick={() => {
                resetProgress()
                setResetOpen(false)
              }}
            >
              <RefreshCw size={13} /> Ya, reset
            </button>
          </>
        }
      >
        Semua XP, pelajaran yang selesai, riwayat game, dan badge akan dihapus dari browser ini. Tindakan ini
        tidak bisa dibatalkan. Pengaturan tampilan tetap dipertahankan.
      </Modal>
    </div>
  )
}
