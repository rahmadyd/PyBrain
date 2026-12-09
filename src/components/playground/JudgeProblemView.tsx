import { CheckCircle2, ChevronDown, Lightbulb, Target } from 'lucide-react'
import type { JudgeProblem } from '../../data/judgeProblems'
import { CodeBlock } from '../ui/CodeBlock'

export function JudgeProblemView({ problem, solved }: { problem: JudgeProblem; solved: boolean }) {
  const samples = problem.tests.filter((t) => !t.hidden)
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">{problem.title}</h2>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="chip capitalize">{problem.difficulty}</span>
            {problem.topics.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
            {solved && (
              <span className="chip border-good/30 bg-good/10 text-good">
                <CheckCircle2 size={11} /> Lulus
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4 p-4 text-sm sm:p-5">
        <p className="leading-relaxed text-ink/90">{problem.statement}</p>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface-2/50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Format Input</p>
            <p className="mt-1 text-xs leading-relaxed">{problem.inputFormat}</p>
          </div>
          <div className="rounded-xl border border-line bg-surface-2/50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Format Output</p>
            <p className="mt-1 text-xs leading-relaxed">{problem.outputFormat}</p>
          </div>
        </div>

        {problem.constraints.length > 0 && (
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted">Batasan</p>
            <ul className="flex flex-wrap gap-1.5">
              {problem.constraints.map((c) => (
                <li key={c} className="rounded-md bg-surface-2 px-2 py-1 font-mono text-[10px] text-muted">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted">
            <Target size={11} /> Contoh
          </p>
          <div className="space-y-2">
            {samples.map((sample, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-2">
                <CodeBlock code={sample.input || '(input kosong)'} title="input" compact copyable={false} />
                <CodeBlock code={sample.expected} title="output yang diharapkan" compact copyable={false} />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <details className="group rounded-xl border border-line bg-surface-2/40 p-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Lightbulb size={13} className="text-sun-500" /> Hint bertingkat
              </span>
              <ChevronDown size={14} className="text-muted transition group-open:rotate-180" />
            </summary>
            <ol className="mt-2 space-y-1.5">
              {problem.hints.map((hint, i) => (
                <li key={i} className="flex gap-2 text-xs leading-relaxed text-muted">
                  <span className="shrink-0 font-bold text-sun-600 dark:text-sun-400">{i + 1}.</span>
                  {hint}
                </li>
              ))}
            </ol>
          </details>
          <details className="group rounded-xl border border-line bg-surface-2/40 p-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold">
              <span>Pendekatan</span>
              <ChevronDown size={14} className="text-muted transition group-open:rotate-180" />
            </summary>
            <p className="mt-2 text-xs leading-relaxed text-muted">{problem.explanation}</p>
          </details>
        </div>
      </div>
    </div>
  )
}
