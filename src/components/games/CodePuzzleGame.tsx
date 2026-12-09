import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, GripVertical, Lightbulb, RotateCcw, X } from 'lucide-react'
import type { CodePuzzle } from '../../types'
import { CODE_PUZZLES } from '../../data/games'
import { GameHud, GameResults } from './GameResults'
import { useProgress } from '../../context/ProgressContext'
import { cn, shuffle } from '../../lib/utils'

interface Block {
  id: string
  text: string
}

function makeBlocks(puzzle: CodePuzzle): Block[] {
  return puzzle.blocks.map((text, i) => ({ id: `${puzzle.id}-${i}`, text }))
}

const SESSION_SIZE = 5

export function CodePuzzleGame() {
  const navigate = useNavigate()
  const { recordGame } = useProgress()
  const [session, setSession] = useState<CodePuzzle[]>(() => shuffle(CODE_PUZZLES).slice(0, SESSION_SIZE))
  const [index, setIndex] = useState(0)
  const [pool, setPool] = useState<Block[]>([])
  const [answer, setAnswer] = useState<Block[]>([])
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct' | 'revealed'>('idle')
  const [solvedIds, setSolvedIds] = useState<string[]>([])
  const [attempts, setAttempts] = useState(0)
  const [outcome, setOutcome] = useState<{ xp: number; newBadges: string[] } | null>(null)
  const dragRef = useRef<{ source: 'pool' | 'answer'; index: number } | null>(null)
  const recorded = useRef(false)
  const puzzle = session[index]

  useEffect(() => {
    if (!puzzle) return
    setPool(shuffle(makeBlocks(puzzle)))
    setAnswer([])
    setStatus('idle')
    setAttempts(0)
  }, [index, puzzle])

  if (!puzzle) return null

  function appendFromPool(block: Block) {
    setPool((prev) => prev.filter((b) => b.id !== block.id))
    setAnswer((prev) => [...prev, block])
    setStatus('idle')
  }

  function removeFromAnswer(block: Block) {
    setAnswer((prev) => prev.filter((b) => b.id !== block.id))
    setPool((prev) => [...prev, block])
    setStatus('idle')
  }

  function handleDropOnAnswer(targetIndex: number) {
    const drag = dragRef.current
    if (!drag) return
    if (drag.source === 'pool') {
      const block = pool[drag.index]
      if (block) {
        setPool((prev) => prev.filter((b) => b.id !== block.id))
        setAnswer((prev) => {
          const next = [...prev]
          next.splice(targetIndex, 0, block)
          return next
        })
      }
    } else {
      setAnswer((prev) => {
        const next = [...prev]
        const [moved] = next.splice(drag.index, 1)
        const target = drag.index < targetIndex ? targetIndex - 1 : targetIndex
        next.splice(target, 0, moved)
        return next
      })
    }
    setStatus('idle')
    dragRef.current = null
  }

  function handleDropOnPool() {
    const drag = dragRef.current
    if (drag?.source === 'answer') {
      const block = answer[drag.index]
      if (block) removeFromAnswer(block)
    }
    dragRef.current = null
  }

  function check() {
    const attempt = answer.map((b) => b.text)
    const ok =
      attempt.length === puzzle.solution.length && attempt.every((t, i) => t === puzzle.solution[i])
    setAttempts((a) => a + 1)
    if (ok) {
      setStatus('correct')
      setSolvedIds((prev) => (prev.includes(puzzle.id) ? prev : [...prev, puzzle.id]))
    } else {
      setStatus('wrong')
    }
  }

  function reveal() {
    setAnswer(puzzle.solution.map((text, i) => ({ id: `reveal-${i}`, text })))
    setPool([])
    setStatus('revealed')
  }

  function resetOrder() {
    setPool(shuffle(makeBlocks(puzzle)))
    setAnswer([])
    setStatus('idle')
  }

  function finish() {
    if (recorded.current) return
    recorded.current = true
    const records = session.map((p) => ({
      questionId: `puzzle-${p.id}`,
      correct: solvedIds.includes(p.id),
      topic: p.topic,
      at: Date.now(),
    }))
    const result = recordGame({
      mode: 'code-puzzle',
      score: solvedIds.length,
      total: session.length,
      answered: records,
      label: 'Code Puzzle',
    })
    setOutcome({ xp: result.xp, newBadges: result.newBadges })
  }

  function next() {
    if (index + 1 >= session.length) finish()
    else setIndex((i) => i + 1)
  }

  function replay() {
    recorded.current = false
    setSession(shuffle(CODE_PUZZLES).slice(0, SESSION_SIZE))
    setIndex(0)
    setSolvedIds([])
    setOutcome(null)
  }

  if (outcome) {
    return (
      <GameResults
        mode="code-puzzle"
        score={solvedIds.length}
        total={session.length}
        xp={outcome.xp}
        newBadges={outcome.newBadges}
        onReplay={replay}
      />
    )
  }

  return (
    <div>
      <GameHud
        title="Code Puzzle"
        subtitle={`Puzzle ${index + 1} dari ${session.length} · ${puzzle.topic}`}
        score={solvedIds.length}
        progress={index / session.length}
        onQuit={() => navigate('/arcade')}
      />

      <div className="card p-4 sm:p-5">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold">{puzzle.title}</h3>
          <span className="chip capitalize">{puzzle.difficulty}</span>
        </div>
        <p className="text-sm text-muted">{puzzle.prompt}</p>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
              Blok tersedia ({pool.length})
            </p>
            <div
              className="flex min-h-32 flex-col gap-1.5 rounded-xl border border-dashed border-line bg-surface-2/40 p-2.5"
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDropOnPool}
            >
              {pool.map((block, i) => (
                <button
                  key={block.id}
                  type="button"
                  draggable
                  onDragStart={() => {
                    dragRef.current = { source: 'pool', index: i }
                  }}
                  onClick={() => appendFromPool(block)}
                  className="group flex cursor-grab items-start gap-2 rounded-lg border border-line bg-surface px-2.5 py-2 text-left font-mono text-xs hover:border-brand-500/50 hover:bg-brand-500/5 active:cursor-grabbing"
                >
                  <GripVertical size={13} className="mt-0.5 shrink-0 text-muted/50 group-hover:text-brand-500" />
                  <span className="whitespace-pre-wrap break-all">{block.text}</span>
                </button>
              ))}
              {pool.length === 0 && (
                <p className="py-6 text-center text-xs italic text-muted">Semua blok sudah dipakai.</p>
              )}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
              Susunanmu ({answer.length})
            </p>
            <div
              className="flex min-h-32 flex-col gap-1.5 rounded-xl border border-line bg-surface-2/40 p-2.5"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                handleDropOnAnswer(answer.length)
              }}
            >
              {answer.map((block, i) => (
                <div
                  key={block.id}
                  draggable
                  onDragStart={() => {
                    dragRef.current = { source: 'answer', index: i }
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    handleDropOnAnswer(i)
                  }}
                  className="group flex items-start gap-2 rounded-lg border border-brand-500/25 bg-brand-500/8 px-2.5 py-2 font-mono text-xs"
                >
                  <span className="mt-0.5 w-4 shrink-0 text-right text-[10px] text-muted">{i + 1}</span>
                  <span className="flex-1 whitespace-pre-wrap break-all">{block.text}</span>
                  <button
                    type="button"
                    onClick={() => removeFromAnswer(block)}
                    className="rounded p-0.5 text-muted opacity-60 hover:bg-bad/10 hover:text-bad group-hover:opacity-100"
                    aria-label="Kembalikan blok ke daftar"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {answer.length === 0 && (
                <p className="py-6 text-center text-xs italic text-muted">
                  Ketuk blok di kiri, atau seret ke sini.
                </p>
              )}
            </div>
          </div>
        </div>

        {status === 'wrong' && (
          <div className="mt-4 rounded-xl border border-bad/30 bg-bad/10 p-3 text-sm">
            <p className="font-bold text-bad">Belum tepat.</p>
            <p className="mt-0.5 text-xs text-muted">
              Perhatikan urutan: sesuatu harus dibuat atau didefinisikan sebelum dipakai. Kamu bisa mencoba lagi.
            </p>
          </div>
        )}
        {(status === 'correct' || status === 'revealed') && (
          <div
            className={cn(
              'mt-4 rounded-xl border p-3 text-sm',
              status === 'correct' ? 'border-good/30 bg-good/10' : 'border-sun-400/30 bg-sun-400/10',
            )}
          >
            <p className={cn('font-bold', status === 'correct' ? 'text-good' : 'text-sun-600 dark:text-sun-400')}>
              {status === 'correct' ? 'Urutan benar!' : 'Ini urutan yang benar:'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink/80">{puzzle.explanation}</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(status === 'idle' || status === 'wrong') && (
            <>
              <button
                type="button"
                className="btn-primary"
                onClick={check}
                disabled={answer.length === 0}
              >
                <Check size={15} /> Periksa Urutan
              </button>
              <button type="button" className="btn-secondary" onClick={resetOrder}>
                <RotateCcw size={15} /> Acak Ulang
              </button>
              {attempts >= 1 && (
                <button
                  type="button"
                  className="btn-ghost text-xs"
                  onClick={reveal}
                >
                  <Lightbulb size={14} /> Lihat jawaban
                </button>
              )}
            </>
          )}
          {(status === 'correct' || status === 'revealed') && (
            <button type="button" className="btn-primary" onClick={next}>
              {index + 1 >= session.length ? 'Lihat Hasil' : 'Puzzle Berikutnya'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
