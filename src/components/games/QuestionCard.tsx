import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, CheckCircle2, Lightbulb, X, XCircle } from 'lucide-react'
import type { Question } from '../../types'
import { CodeBlock } from '../ui/CodeBlock'
import { acceptedAnswers, isAnswerCorrect } from '../../lib/answers'
import { cn } from '../../lib/utils'

const TYPE_LABEL: Record<string, string> = {
  'multiple-choice': 'Pilihan ganda',
  'true-false': 'Benar / Salah',
  'multiple-select': 'Pilih semua yang benar',
  'fill-blank': 'Isi bagian kosong',
  'select-code': 'Pilih kode yang benar',
  'select-explanation': 'Pilih penjelasan yang benar',
  'predict-output': 'Prediksi output',
  'bug-hunt': 'Cari bug',
  completion: 'Lengkapi kode',
  logic: 'Logika',
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

interface QuestionCardProps {
  question: Question
  index: number
  total: number
  onAnswered: (correct: boolean) => void
  onNext: () => void
  nextLabel?: string
  autoCheckSingle?: boolean
  forceReveal?: boolean
}

export function QuestionCard({
  question,
  index,
  total,
  onAnswered,
  onNext,
  nextLabel = 'Lanjut',
  autoCheckSingle = true,
  forceReveal = false,
}: QuestionCardProps) {
  const [selected, setSelected] = useState<string[]>([])
  const [textAnswer, setTextAnswer] = useState('')
  const [checked, setChecked] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [hintShown, setHintShown] = useState(false)
  const reported = useRef(false)

  const multi = question.type === 'multiple-select'
  const fill = question.type === 'fill-blank'

  function evaluate(ids: string[], text: string) {
    if (reported.current) return
    const correct = isAnswerCorrect(question, ids, text)
    reported.current = true
    setChecked(true)
    setIsCorrect(correct)
    onAnswered(correct)
  }

  function toggleOption(id: string) {
    if (checked) return
    if (multi) {
      setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    } else {
      setSelected([id])
      if (autoCheckSingle) evaluate([id], '')
    }
  }

  useEffect(() => {
    if (forceReveal && !checked) {
      evaluate(selected.length > 0 ? selected : ['__waktu habis__'], textAnswer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceReveal])

  const expected = acceptedAnswers(question)
  const firstWrongSelected = selected.find((id) => !expected.includes(id))
  const chosenDetail =
    !isCorrect && !fill && question.optionExplanations && firstWrongSelected
      ? question.optionExplanations[firstWrongSelected]
      : null

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5 sm:px-5">
        <span className="text-xs font-semibold text-muted">
          Soal {index + 1} dari {total}
        </span>
        <div className="flex items-center gap-2">
          <span className="chip">{TYPE_LABEL[question.type] ?? question.type}</span>
          <span className="chip capitalize">{question.difficulty}</span>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-balance text-[15px] font-semibold leading-relaxed sm:text-base">{question.prompt}</p>

        {question.code && <CodeBlock code={question.code} title="python" className="mt-3" compact />}

        {!fill ? (
          <div
            className={cn('mt-4 grid gap-2', (question.options?.length ?? 0) > 2 && 'sm:grid-cols-2')}
            role={multi ? 'group' : 'radiogroup'}
            aria-label="Pilihan jawaban"
          >
            {question.options?.map((opt, i) => {
              const isSelected = selected.includes(opt.id)
              const isRight = expected.includes(opt.id)
              const showRight = checked && isRight
              const showWrong = checked && isSelected && !isRight
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={checked}
                  onClick={() => toggleOption(opt.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    'group flex items-start gap-2.5 rounded-xl border p-3 text-left text-sm transition-all',
                    !checked && 'hover:border-brand-500/60 hover:bg-brand-500/5',
                    !checked && isSelected && 'border-brand-500 bg-brand-500/10',
                    !checked && !isSelected && 'border-line bg-surface',
                    showRight && 'border-good/60 bg-good/10',
                    showWrong && 'border-bad/60 bg-bad/10',
                    checked && !showRight && !showWrong && 'border-line opacity-60',
                    opt.code && 'font-mono text-xs',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10px] font-bold',
                      showRight
                        ? 'border-good bg-good text-white'
                        : showWrong
                          ? 'border-bad bg-bad text-white'
                          : isSelected
                            ? 'border-brand-500 bg-brand-500 text-white'
                            : 'border-line text-muted',
                    )}
                  >
                    {showRight ? <Check size={12} /> : showWrong ? <X size={12} /> : multi ? (isSelected ? <Check size={11} /> : '') : LETTERS[i]}
                  </span>
                  <span className="pt-0.5 leading-snug">{opt.text}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-medium text-muted" htmlFor={`answer-${question.id}`}>
              Jawabanmu
            </label>
            <input
              id={`answer-${question.id}`}
              value={textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !checked && textAnswer.trim()) evaluate([], textAnswer)
              }}
              disabled={checked}
              placeholder="Tulis jawaban di sini..."
              className={cn(
                'w-full rounded-xl border bg-surface px-3.5 py-2.5 font-mono text-sm outline-none transition focus:border-brand-500',
                checked && isCorrect && 'border-good bg-good/10',
                checked && !isCorrect && 'border-bad bg-bad/10',
                !checked && 'border-line',
              )}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
        )}

        {question.hint && !checked && (
          <div className="mt-3">
            {hintShown ? (
              <p className="rounded-lg border border-sun-400/30 bg-sun-400/10 px-3 py-2 text-xs text-sun-600 dark:text-sun-400">
                <Lightbulb size={12} className="mr-1 inline" />
                {question.hint}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setHintShown(true)}
                className="inline-flex items-center gap-1 text-xs font-medium text-sun-600 hover:underline dark:text-sun-400"
              >
                <Lightbulb size={13} /> Butuh hint?
              </button>
            )}
          </div>
        )}

        {checked && (
          <div
            className={cn(
              'mt-4 rounded-xl border p-3.5',
              isCorrect ? 'border-good/30 bg-good/10' : 'border-bad/30 bg-bad/10',
            )}
          >
            <p className={cn('flex items-center gap-1.5 text-sm font-bold', isCorrect ? 'text-good' : 'text-bad')}>
              {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              {isCorrect ? 'Tepat sekali!' : 'Belum tepat'}
            </p>
            {chosenDetail && (
              <p className="mt-1 text-xs leading-relaxed text-ink/80">Pilihanmu: {chosenDetail}</p>
            )}
            <p className="mt-1 text-xs leading-relaxed text-ink/80">{question.explanation}</p>
            {checked && fill && !isCorrect && (
              <p className="mt-1 text-xs leading-relaxed text-ink/80">
                Jawaban yang diterima:{' '}
                <span className="rounded bg-surface px-1.5 py-0.5 font-mono">{expected.join(' / ')}</span>
              </p>
            )}
            {question.steps && question.steps.length > 0 && (
              <ol className="mt-2 space-y-1 border-t border-line/60 pt-2">
                {question.steps.map((step, i) => (
                  <li key={i} className="flex gap-2 font-mono text-[11px] leading-relaxed text-ink/80">
                    <span className="shrink-0 font-bold text-brand-500">{i + 1}.</span>
                    <span>
                      <span className="rounded bg-surface px-1 py-0.5">{step.line}</span>{' '}
                      <span className="font-sans">{step.note}</span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            {!checked && (multi || fill) && (
              <button
                type="button"
                className="btn-primary"
                disabled={multi ? selected.length === 0 : !textAnswer.trim()}
                onClick={() => evaluate(selected, textAnswer)}
              >
                Periksa Jawaban
              </button>
            )}
            {!checked && !multi && !fill && (
              <span className="text-xs text-muted">Pilih salah satu jawaban di atas.</span>
            )}
          </div>
          {checked && (
            <button type="button" className="btn-primary" onClick={onNext}>
              {nextLabel} <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
