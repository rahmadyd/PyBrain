import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { CodeBlock } from '../ui/CodeBlock'
import { Segmented } from '../ui/Extras'
import {
  ALGO_CODE,
  binarySearchSteps,
  bubbleSortSteps,
  insertionSortSteps,
  linearSearchSteps,
  selectionSortSteps,
} from '../../lib/algorithms'
import { cn } from '../../lib/utils'

type AlgoId = 'bubble' | 'selection' | 'insertion' | 'linear' | 'binary'

const SORT_DATA = [42, 8, 30, 15, 55, 23]
const SEARCH_DATA = [15, 8, 42, 30, 55, 23]
const BINARY_DATA = [8, 15, 23, 30, 42, 55]

const ALGO_OPTIONS: { value: AlgoId; label: string; kind: 'sort' | 'search' }[] = [
  { value: 'bubble', label: 'Bubble Sort', kind: 'sort' },
  { value: 'selection', label: 'Selection Sort', kind: 'sort' },
  { value: 'insertion', label: 'Insertion Sort', kind: 'sort' },
  { value: 'linear', label: 'Linear Search', kind: 'search' },
  { value: 'binary', label: 'Binary Search', kind: 'search' },
]

export function AlgorithmVisualizer() {
  const [algo, setAlgo] = useState<AlgoId>('bubble')
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  const steps = useMemo(() => {
    switch (algo) {
      case 'bubble':
        return bubbleSortSteps(SORT_DATA)
      case 'selection':
        return selectionSortSteps(SORT_DATA)
      case 'insertion':
        return insertionSortSteps(SORT_DATA)
      case 'linear':
        return linearSearchSteps(SEARCH_DATA, 30)
      case 'binary':
        return binarySearchSteps(BINARY_DATA, 30)
    }
  }, [algo])

  const step = steps[Math.min(index, steps.length - 1)]
  const atEnd = index >= steps.length - 1
  const maxValue = Math.max(...step.array)

  useEffect(() => {
    setIndex(0)
    setPlaying(false)
  }, [algo])

  useEffect(() => {
    if (!playing) return
    if (atEnd) {
      setPlaying(false)
      return
    }
    const t = window.setTimeout(() => setIndex((i) => Math.min(i + 1, steps.length - 1)), 1100)
    return () => window.clearTimeout(t)
  }, [playing, index, steps.length, atEnd])

  const kind = ALGO_OPTIONS.find((o) => o.value === algo)?.kind

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <h3 className="text-sm font-bold">Algoritma Langkah demi Langkah</h3>
          <p className="text-xs text-muted">Setiap langkah dihitung dari data yang benar-benar diproses.</p>
        </div>
        <Segmented
          size="sm"
          value={algo}
          onChange={(v) => setAlgo(v)}
          options={ALGO_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
        />
      </div>

      <div className="grid gap-4 p-4 lg:grid-cols-2">
        <div>
          <CodeBlock code={ALGO_CODE[algo]} showLineNumbers highlightLines={[step.line]} compact />
          <p className="mt-3 rounded-lg bg-brand-500/8 p-2.5 text-xs leading-relaxed">{step.note}</p>
        </div>

        <div className="flex flex-col justify-between gap-3">
          <div className="flex h-44 items-end justify-center gap-2 rounded-xl border border-line bg-surface-2/40 p-3">
            {step.array.map((value, i) => {
              const sorted = step.sorted.includes(i)
              const active = step.highlight.includes(i)
              return (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className={cn('font-mono text-[10px]', active ? 'font-bold text-brand-500' : 'text-muted')}>
                    {value}
                  </span>
                  <div
                    className={cn(
                      'w-full rounded-t-md transition-all duration-300',
                      active
                        ? 'bg-brand-500 shadow-lg shadow-brand-500/30'
                        : sorted
                          ? 'bg-mint-500'
                          : 'bg-surface-2 border border-line',
                    )}
                    style={{ height: `${Math.max(10, (value / maxValue) * 100)}%` }}
                  />
                  <span className="font-mono text-[9px] text-muted">{i}</span>
                </div>
              )
            })}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-muted">
            {kind === 'sort' ? (
              <>
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-brand-500" /> dibandingkan</span>
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-mint-500" /> sudah final</span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-brand-500" /> sedang diperiksa</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="btn-ghost h-9 w-9 p-0"
            aria-label="Reset"
            onClick={() => {
              setPlaying(false)
              setIndex(0)
            }}
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            className="btn-secondary h-9 w-9 p-0"
            aria-label="Sebelumnya"
            disabled={index === 0}
            onClick={() => {
              setPlaying(false)
              setIndex((i) => Math.max(0, i - 1))
            }}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="btn-primary h-9 px-4"
            onClick={() => {
              if (atEnd) {
                setIndex(0)
                setPlaying(true)
              } else {
                setPlaying((p) => !p)
              }
            }}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
            {playing ? 'Jeda' : atEnd ? 'Ulang' : 'Mainkan'}
          </button>
          <button
            type="button"
            className="btn-secondary h-9 w-9 p-0"
            aria-label="Berikutnya"
            disabled={atEnd}
            onClick={() => {
              setPlaying(false)
              setIndex((i) => Math.min(steps.length - 1, i + 1))
            }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <span className="font-mono text-xs text-muted">
          Langkah {Math.min(index + 1, steps.length)} / {steps.length}
        </span>
      </div>
    </div>
  )
}
