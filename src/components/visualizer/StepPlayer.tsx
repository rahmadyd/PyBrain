import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Gauge, Pause, Play, RotateCcw } from 'lucide-react'
import type { VizScenario } from '../../types'
import { CodeBlock } from '../ui/CodeBlock'
import { cn } from '../../lib/utils'

const SPEEDS = [
  { value: 0.5, label: '0.5x' },
  { value: 1, label: '1x' },
  { value: 1.5, label: '1.5x' },
  { value: 2, label: '2x' },
]

export function StepPlayer({ scenario }: { scenario: VizScenario }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const frame = scenario.frames[index]
  const total = scenario.frames.length
  const atEnd = index >= total - 1

  useEffect(() => {
    if (!playing) return
    if (atEnd) {
      setPlaying(false)
      return
    }
    const timer = window.setTimeout(() => setIndex((i) => Math.min(i + 1, total - 1)), 1900 / speed)
    return () => window.clearTimeout(timer)
  }, [playing, index, speed, total, atEnd])

  useEffect(() => {
    setIndex(0)
    setPlaying(false)
  }, [scenario.id])

  const varEntries = useMemo(() => Object.entries(frame.variables), [frame])

  function playPause() {
    if (atEnd && !playing) {
      setIndex(0)
      setPlaying(true)
      return
    }
    setPlaying((p) => !p)
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <h3 className="text-sm font-bold">{scenario.name}</h3>
          <p className="text-xs text-muted">{scenario.description}</p>
        </div>
        <label className="flex items-center gap-1.5 text-xs text-muted">
          <Gauge size={13} />
          <span className="sr-only">Kecepatan</span>
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="rounded-md border border-line bg-surface px-1.5 py-1 text-xs text-ink"
          >
            {SPEEDS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 p-4 lg:grid-cols-2">
        <div>
          <CodeBlock code={scenario.code} showLineNumbers highlightLines={[frame.line]} compact />
          <p className="mt-3 flex gap-2 rounded-lg bg-brand-500/8 p-2.5 text-xs leading-relaxed text-brand-700 dark:text-brand-200">
            <span className="font-bold">Step {index + 1}/{total}</span>
            <span className="text-ink/80 dark:text-ink/80">{frame.note}</span>
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-line bg-surface-2/50 p-3">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted">
              Memori variabel
            </p>
            {varEntries.length === 0 ? (
              <p className="text-xs italic text-muted">Belum ada variabel.</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {varEntries.map(([name, value]) => (
                  <div
                    key={name}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-xs"
                  >
                    <span className="font-semibold text-brand-600 dark:text-brand-300">{name}</span>
                    <span className="truncate text-ink">{value}</span>
                    {frame.types?.[name] && (
                      <span className="shrink-0 rounded bg-surface-2 px-1.5 py-0.5 text-[10px] text-muted">
                        {frame.types[name]}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {frame.condition && (
            <div
              className={cn(
                'rounded-xl border p-3 text-xs font-medium',
                frame.condition.result
                  ? 'border-good/30 bg-good/10 text-good'
                  : 'border-bad/30 bg-bad/10 text-bad',
              )}
            >
              Kondisi <code className="font-mono">{frame.condition.text}</code>{' '}
              &rarr; {frame.condition.result ? 'True' : 'False'}
            </div>
          )}

          {frame.callStack && frame.callStack.length > 0 && (
            <div className="rounded-xl border border-line bg-surface-2/50 p-3">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
                Call stack
              </p>
              <div className="flex flex-col gap-1 font-mono text-xs">
                {frame.callStack.map((call, i) => (
                  <span key={i} className="rounded bg-surface px-2 py-1 text-berry-500 dark:text-berry-400">
                    {call}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-line bg-[#0b1020] p-3 font-mono text-xs text-slate-300">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Output</p>
            <pre className="whitespace-pre-wrap">
              {frame.output ?? <span className="italic text-slate-600">(belum ada output)</span>}
            </pre>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setIndex(0)
            }}
            className="btn-ghost h-9 w-9 p-0"
            aria-label="Reset"
            title="Reset"
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setIndex((i) => Math.max(0, i - 1))
            }}
            disabled={index === 0}
            className="btn-secondary h-9 w-9 p-0"
            aria-label="Langkah sebelumnya"
          >
            <ChevronLeft size={16} />
          </button>
          <button type="button" onClick={playPause} className="btn-primary h-9 px-4" aria-label={playing ? 'Jeda' : 'Mainkan'}>
            {playing ? <Pause size={15} /> : <Play size={15} />}
            {playing ? 'Jeda' : atEnd ? 'Ulang' : 'Mainkan'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setIndex((i) => Math.min(total - 1, i + 1))
            }}
            disabled={atEnd}
            className="btn-secondary h-9 w-9 p-0"
            aria-label="Langkah berikutnya"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {scenario.frames.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setPlaying(false)
                setIndex(i)
              }}
              aria-label={`Lompat ke langkah ${i + 1}`}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === index ? 'w-5 bg-brand-500' : i < index ? 'w-1.5 bg-brand-500/40' : 'w-1.5 bg-surface-2',
              )}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
