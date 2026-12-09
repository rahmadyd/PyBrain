import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  FlaskConical,
  Gamepad2,
  Lightbulb,
  ListOrdered,
  PencilLine,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import type { Lesson, PracticeQuestion } from '../types'
import { lessonById, moduleById, nextLesson, prevLesson, worldById } from '../data/curriculum'
import { useProgress } from '../context/ProgressContext'
import { CodeBlock } from '../components/ui/CodeBlock'
import { Visualizer } from '../components/visualizer/Visualizer'
import { ProgressBar } from '../components/ui/ProgressBar'
import { cn } from '../lib/utils'

function PracticeItem({
  pq,
  topic,
  onAnswer,
}: {
  pq: PracticeQuestion
  topic: string
  onAnswer: (id: string, topic: string, correct: boolean) => void
}) {
  const [selected, setSelected] = useState<number | string | null>(null)
  const [text, setText] = useState('')
  const [checked, setChecked] = useState(false)
  const [correct, setCorrect] = useState(false)

  const options =
    pq.type === 'true-false' ? ['Benar', 'Salah'] : (pq.options ?? [])

  function check(choice: number | string) {
    if (checked) return
    let ok = false
    if (pq.type === 'multiple-choice') ok = Number(choice) === Number(pq.correct)
    else if (pq.type === 'true-false') {
      const value = choice === 0 || choice === 'Benar' ? 'true' : 'false'
      ok = value === String(pq.correct).toLowerCase()
    } else {
      ok = String(choice).toLowerCase().trim() === String(pq.correct).toLowerCase().trim()
    }
    setSelected(choice)
    setChecked(true)
    setCorrect(ok)
    onAnswer(pq.id, topic, ok)
  }

  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="text-sm font-medium leading-relaxed">{pq.prompt}</p>
      <div className="mt-3 flex flex-col gap-1.5">
        {pq.type === 'fill-blank' ? (
          <div className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && text.trim()) check(text)
              }}
              disabled={checked}
              placeholder="Tulis jawaban..."
              className="flex-1 rounded-lg border border-line bg-bg px-3 py-2 font-mono text-xs outline-none focus:border-brand-500"
              spellCheck={false}
              autoComplete="off"
            />
            <button
              type="button"
              className="btn-secondary px-3 text-xs"
              disabled={checked || !text.trim()}
              onClick={() => check(text)}
            >
              Cek
            </button>
          </div>
        ) : (
          options.map((opt, i) => {
            const isChosen = selected === i
            const isRight = checked && (pq.type === 'true-false'
              ? (String(pq.correct).toLowerCase() === 'true' ? i === 0 : i === 1)
              : i === Number(pq.correct))
            return (
              <button
                key={i}
                type="button"
                disabled={checked}
                onClick={() => check(i)}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition',
                  !checked && 'border-line hover:border-brand-500/50 hover:bg-brand-500/5',
                  isRight && 'border-good/50 bg-good/10',
                  checked && isChosen && !isRight && 'border-bad/50 bg-bad/10',
                  checked && !isChosen && !isRight && 'border-line opacity-60',
                )}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded border border-line text-[9px] font-bold text-muted">
                  {String.fromCharCode(65 + i)}
                </span>
                {opt}
              </button>
            )
          })
        )}
      </div>
      {checked && (
        <div
          className={cn(
            'mt-3 rounded-lg border p-2.5 text-xs leading-relaxed',
            correct ? 'border-good/30 bg-good/10 text-ink/80' : 'border-bad/30 bg-bad/10 text-ink/80',
          )}
        >
          <span className={cn('font-bold', correct ? 'text-good' : 'text-bad')}>
            {correct ? 'Benar! ' : 'Belum tepat. '}
          </span>
          {pq.explanation}
        </div>
      )}
    </div>
  )
}

const DIFFERENT_TABS = [
  { id: 'simple', label: 'Sederhana' },
  { id: 'analogy', label: 'Analogi' },
  { id: 'visual', label: 'Visual' },
  { id: 'code', label: 'Contoh Lain' },
] as const

function LessonExperience({ lesson }: { lesson: Lesson }) {
  const navigate = useNavigate()
  const { progress, completeLesson, bookmarkLesson, recordPractice } = useProgress()
  const [explainOpen, setExplainOpen] = useState(false)
  const [explainTab, setExplainTab] = useState<(typeof DIFFERENT_TABS)[number]['id']>('simple')

  const steps = useMemo(
    () =>
      [
        { id: 'what', title: 'Apa itu?', icon: BookOpen },
        { id: 'analogy', title: 'Analogi dunia nyata', icon: Lightbulb },
        ...(lesson.visualizer ? [{ id: 'visual', title: 'Visual interaktif', icon: Eye }] : []),
        { id: 'syntax', title: 'Sintaks Python', icon: Code2 },
        { id: 'steps', title: 'Baris demi baris', icon: ListOrdered },
        { id: 'experiment', title: 'Eksperimen', icon: FlaskConical },
        { id: 'mistakes', title: 'Kesalahan umum', icon: TriangleAlert },
        { id: 'recap', title: 'Rangkuman', icon: CheckCircle2 },
        { id: 'practice', title: 'Latihan', icon: PencilLine },
        { id: 'ready', title: 'Siap bermain', icon: Gamepad2 },
      ] as const,
    [lesson],
  )

  const [step, setStep] = useState(() => {
    const saved = progress.lessonBookmarks[lesson.id] ?? 0
    return Math.min(saved, steps.length - 1)
  })

  const current = steps[step]
  const CurrentIcon = current.icon
  const isLast = step === steps.length - 1
  const completed = progress.completedLessons.includes(lesson.id)
  const world = worldById(lesson.worldId)
  const mod = moduleById(lesson.moduleId)
  const prev = prevLesson(lesson.id)
  const next = nextLesson(lesson.id)

  useEffect(() => {
    bookmarkLesson(lesson.id, step)
  }, [lesson.id, step, bookmarkLesson])

  useEffect(() => {
    if (isLast && !completed) completeLesson(lesson.id)
  }, [isLast, completed, lesson.id, completeLesson])

  function go(nextStep: number) {
    setStep(Math.max(0, Math.min(steps.length - 1, nextStep)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link to="/learn" className="flex items-center gap-1 hover:text-ink">
          <ArrowLeft size={13} /> Belajar
        </Link>
        <span>/</span>
        <span>{world?.title}</span>
        <span>/</span>
        <span className="text-ink">{mod?.title}</span>
      </div>

      <div className="mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip">{world?.subtitle}</span>
          <span className="chip">~{lesson.estMinutes} menit</span>
          {completed && (
            <span className="chip border-good/30 bg-good/10 text-good">
              <CheckCircle2 size={11} /> Selesai
            </span>
          )}
        </div>
        <h1 className="mt-2 text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">
          {lesson.title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">{lesson.summary}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-6">
            <div className="mb-3">
              <div className="mb-1 flex justify-between text-[11px] text-muted">
                <span>Progres pelajaran</span>
                <span>{Math.round(((step + 1) / steps.length) * 100)}%</span>
              </div>
              <ProgressBar value={(step + 1) / steps.length} size="sm" />
            </div>
            <ol className="space-y-0.5">
              {steps.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition',
                      i === step
                        ? 'bg-brand-500/12 font-semibold text-brand-600 dark:text-brand-300'
                        : i < step
                          ? 'text-ink/70 hover:bg-surface-2'
                          : 'text-muted hover:bg-surface-2',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10px]',
                        i === step
                          ? 'border-brand-500 bg-brand-500 text-white'
                          : i < step
                            ? 'border-good/40 bg-good/10 text-good'
                            : 'border-line text-muted',
                      )}
                    >
                      {i < step ? <CheckCircle2 size={11} /> : i + 1}
                    </span>
                    {s.title}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 lg:hidden">
            <ProgressBar value={(step + 1) / steps.length} size="sm" />
            <span className="shrink-0 text-[11px] text-muted">
              {step + 1}/{steps.length}
            </span>
          </div>

          <section className="card animate-rise p-5 sm:p-6" key={current.id}>
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/12 text-brand-500 dark:text-brand-300">
                <CurrentIcon size={16} />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  Bagian {step + 1} dari {steps.length}
                </p>
                <h2 className="text-base font-bold leading-tight">{current.title}</h2>
              </div>
            </div>

            {current.id === 'what' && (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-ink/90">{lesson.whatIsIt}</p>
                {lesson.glossaryTerms.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                      Istilah di pelajaran ini
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {lesson.glossaryTerms.map((term) => (
                        <Link
                          key={term}
                          to={`/glossary?q=${encodeURIComponent(term)}`}
                          className="chip transition hover:border-brand-500/40 hover:text-brand-500"
                        >
                          {term}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setExplainOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500 hover:underline dark:text-brand-300"
                >
                  <Sparkles size={13} /> Jelaskan dengan cara lain
                </button>
              </div>
            )}

            {current.id === 'analogy' && (
              <p className="text-sm leading-relaxed text-ink/90">{lesson.analogy}</p>
            )}

            {current.id === 'visual' && lesson.visualizer && (
              <div className="space-y-3">
                <p className="text-sm text-muted">
                  Jalankan langkahnya satu per satu, atau tekan Mainkan untuk melihat eksekusi otomatis.
                </p>
                <Visualizer id={lesson.visualizer} />
              </div>
            )}

            {current.id === 'syntax' && (
              <div className="space-y-3">
                <p className="text-sm text-muted">Contoh kode Python yang lengkap dan bisa dicoba:</p>
                <CodeBlock code={lesson.syntax} title="python" showLineNumbers />
              </div>
            )}

            {current.id === 'steps' && (
              <ol className="space-y-3">
                {lesson.steps.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/12 text-[11px] font-bold text-brand-500 dark:text-brand-300">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <code className="block overflow-x-auto rounded-lg border border-line bg-surface-2/60 px-2.5 py-1.5 font-mono text-xs">
                        {s.code}
                      </code>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{s.explanation}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {current.id === 'experiment' && (
              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-ink/90">{lesson.experiment.description}</p>
                <CodeBlock code={lesson.experiment.starterCode} title="coba.py" />
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigate('/playground', { state: { code: lesson.experiment.starterCode } })}
                >
                  <FlaskConical size={15} /> Buka di Playground
                </button>
              </div>
            )}

            {current.id === 'mistakes' && (
              <div className="space-y-2.5">
                {lesson.commonMistakes.map((m, i) => (
                  <div key={i} className="rounded-xl border border-bad/20 bg-bad/5 p-3">
                    <p className="flex gap-1.5 text-xs font-semibold text-bad">
                      <TriangleAlert size={13} className="mt-0.5 shrink-0" />
                      {m.mistake}
                    </p>
                    <p className="mt-1 pl-5 text-xs leading-relaxed text-muted">
                      <span className="font-semibold text-good">Perbaikan: </span>
                      {m.fix}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {current.id === 'recap' && (
              <ul className="space-y-2">
                {lesson.recap.map((r, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-relaxed">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-good" />
                    {r}
                  </li>
                ))}
              </ul>
            )}

            {current.id === 'practice' && (
              <div className="space-y-3">
                <p className="text-sm text-muted">
                  Jawab tanpa tekanan. Setiap jawaban langsung diberi penjelasan.
                </p>
                {lesson.practice.map((pq) => (
                  <PracticeItem key={pq.id} pq={pq} topic={lesson.title} onAnswer={recordPractice} />
                ))}
              </div>
            )}

            {current.id === 'ready' && (
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-good/12 text-good">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="mt-3 text-lg font-bold">Pelajaran selesai!</h3>
                <p className="mt-1 text-sm text-muted">
                  {completed
                    ? 'Kamu sudah menyelesaikan pelajaran ini. Ulangi kapan saja tanpa kehilangan progres.'
                    : 'Progresmu tersimpan otomatis di browser ini.'}
                </p>
                <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                  {lesson.gameMode && (
                    <Link to={`/arcade/${lesson.gameMode}`} className="btn-primary">
                      <Gamepad2 size={15} /> Main game terkait
                    </Link>
                  )}
                  {next && (
                    <Link to={`/learn/${next.id}`} className="btn-secondary">
                      Pelajaran berikutnya <ArrowRight size={15} />
                    </Link>
                  )}
                  <Link to="/learn" className="btn-ghost">
                    Semua pelajaran
                  </Link>
                </div>
              </div>
            )}
          </section>

          {explainOpen && (
            <div className="card mt-3 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-bold">
                  <Sparkles size={14} className="text-brand-500" /> Jelaskan dengan cara lain
                </p>
                <div className="flex flex-wrap gap-1">
                  {DIFFERENT_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setExplainTab(tab.id)}
                      className={cn(
                        'rounded-full px-2.5 py-1 text-[11px] font-medium transition',
                        explainTab === tab.id
                          ? 'bg-brand-500 text-white'
                          : 'bg-surface-2 text-muted hover:text-ink',
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              {explainTab === 'simple' && (
                <p className="text-sm leading-relaxed text-ink/90">{lesson.explainDifferently.simple}</p>
              )}
              {explainTab === 'analogy' && (
                <p className="text-sm leading-relaxed text-ink/90">{lesson.explainDifferently.analogy}</p>
              )}
              {explainTab === 'visual' &&
                (lesson.visualizer ? (
                  <Visualizer id={lesson.visualizer} />
                ) : (
                  <p className="text-sm text-muted">
                    Pelajaran ini tidak punya visualizer khusus. Lihat contoh kode di tab "Contoh Lain".
                  </p>
                ))}
              {explainTab === 'code' && (
                <div className="space-y-2">
                  <CodeBlock code={lesson.explainDifferently.anotherExample.code} title="contoh lain" compact />
                  <p className="text-xs text-muted">{lesson.explainDifferently.anotherExample.note}</p>
                </div>
              )}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between gap-3">
            <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="btn-secondary">
              <ChevronLeft size={15} /> Sebelumnya
            </button>
            <div className="hidden items-center gap-1 sm:flex">
              {steps.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Bagian ${i + 1}: ${s.title}`}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === step ? 'w-5 bg-brand-500' : i < step ? 'w-1.5 bg-brand-500/40' : 'w-1.5 bg-surface-2',
                  )}
                />
              ))}
            </div>
            <button type="button" onClick={() => go(step + 1)} disabled={isLast} className="btn-primary">
              Berikutnya <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function LessonPage() {
  const { lessonId } = useParams()
  const lesson = lessonId ? lessonById(lessonId) : undefined

  if (!lesson) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <p className="text-3xl">🧭</p>
        <h1 className="mt-2 text-lg font-bold">Pelajaran tidak ditemukan</h1>
        <p className="mt-1 text-sm text-muted">Mungkin tautannya salah atau materi sudah dipindahkan.</p>
        <Link to="/learn" className="btn-primary mt-4">
          Kembali ke Learning Center
        </Link>
      </div>
    )
  }

  return <LessonExperience lesson={lesson} />
}
