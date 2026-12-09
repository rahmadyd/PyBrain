import { AlertTriangle, CheckCircle2, ChevronDown, Loader2, XCircle } from 'lucide-react'
import { CodeBlock } from '../ui/CodeBlock'
import { cn } from '../../lib/utils'

export interface JudgeCaseResult {
  index: number
  label: string
  hidden: boolean
  input: string
  expected: string
  actual: string
  error?: string
  passed: boolean
}

interface JudgeResultsProps {
  results: JudgeCaseResult[]
  total: number
  judging: boolean
  summary: { passed: number; total: number } | null
  justSolved: boolean
}

export function JudgeResults({ results, total, judging, summary, justSolved }: JudgeResultsProps) {
  return (
    <div>
      <div className="mb-3">
        {judging ? (
          <p className="flex items-center gap-2 text-xs font-medium text-sun-500">
            <Loader2 size={13} className="animate-spin" />
            Menguji {results.length}/{total}...
          </p>
        ) : summary ? (
          <div>
            <div className="flex items-center justify-between text-xs">
              <span
                className={cn(
                  'flex items-center gap-1.5 font-bold',
                  summary.passed === summary.total ? 'text-good' : 'text-bad',
                )}
              >
                {summary.passed === summary.total ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                {summary.passed === summary.total ? 'Semua test lulus!' : 'Belum semua lulus'}
              </span>
              <span className="font-mono text-muted">
                {summary.passed}/{summary.total}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div
                className={cn(
                  'h-full rounded-full transition-[width] duration-500',
                  summary.passed === summary.total ? 'bg-good' : 'bg-sun-400',
                )}
                style={{ width: `${(summary.passed / Math.max(1, summary.total)) * 100}%` }}
              />
            </div>
            {summary.passed === summary.total && (
              <p className="mt-2 rounded-lg border border-good/30 bg-good/10 px-2.5 py-2 text-[11px] text-good">
                {justSolved
                  ? 'Hebat! Semua test lulus dan +40 XP sudah ditambahkan.'
                  : 'Semua test lulus. Soal ini sudah pernah diselesaikan, jadi XP tidak ditambahkan lagi.'}
              </p>
            )}
          </div>
        ) : (
          <p className="text-xs text-muted">Tekan "Uji Semua Test" untuk menjalankan kode terhadap semua test case.</p>
        )}
      </div>

      <div className="space-y-1.5">
        {results.map((r) => (
          <div
            key={r.index}
            className={cn(
              'rounded-lg border px-2.5 py-2',
              r.passed ? 'border-good/25 bg-good/5' : 'border-bad/25 bg-bad/5',
            )}
          >
            <div className="flex items-center gap-2 text-xs">
              {r.passed ? (
                <CheckCircle2 size={13} className="shrink-0 text-good" />
              ) : (
                <XCircle size={13} className="shrink-0 text-bad" />
              )}
              <span className="font-medium">Test {r.index + 1}</span>
              <span className="text-[10px] text-muted">{r.label}</span>
              <span className={cn('ml-auto text-[10px] font-bold', r.passed ? 'text-good' : 'text-bad')}>
                {r.passed ? 'LULUS' : r.error ? 'ERROR' : 'GAGAL'}
              </span>
            </div>

            {!r.passed && (
              <div className="mt-2 space-y-1.5">
                {r.error && (
                  <CodeBlock code={r.error} title="error" compact copyable={false} className="border-bad/30" />
                )}
                <div className={cn('grid gap-1.5', r.hidden ? 'grid-cols-1' : 'sm:grid-cols-3')}>
                  {!r.hidden && (
                    <CodeBlock code={r.input || '(input kosong)'} title="input" compact copyable={false} />
                  )}
                  {!r.hidden && <CodeBlock code={r.expected} title="diharapkan" compact copyable={false} />}
                  <CodeBlock code={r.actual || '(tidak ada output)'} title="outputmu" compact copyable={false} />
                </div>
                {r.hidden && (
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-1 text-[10px] text-muted hover:text-ink">
                      <ChevronDown size={11} className="transition group-open:rotate-180" />
                      Lihat input & output yang diharapkan
                    </summary>
                    <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                      <CodeBlock code={r.input || '(input kosong)'} title="input" compact copyable={false} />
                      <CodeBlock code={r.expected} title="diharapkan" compact copyable={false} />
                    </div>
                  </details>
                )}
              </div>
            )}
          </div>
        ))}
        {results.length === 0 && judging && (
          <p className="flex items-center gap-1.5 text-[11px] text-muted">
            <AlertTriangle size={12} /> Menunggu hasil test pertama...
          </p>
        )}
      </div>
    </div>
  )
}
