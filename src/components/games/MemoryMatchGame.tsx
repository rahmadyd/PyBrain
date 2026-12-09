import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { MEMORY_PAIRS } from '../../data/games'
import { GameHud, GameResults } from './GameResults'
import { Segmented } from '../ui/Extras'
import { useProgress } from '../../context/ProgressContext'
import { cn, shuffle } from '../../lib/utils'

interface Card {
  key: string
  pairId: string
  text: string
  side: 'a' | 'b'
}

const CATEGORIES = ['Semua', 'Fungsi & Kegunaan', 'Kode & Output', 'Istilah & Definisi']
const PAIRS_PER_ROUND = 6

function buildCards(pairs: { id: string; a: string; b: string }[]): Card[] {
  const cards: Card[] = pairs.flatMap((p) => [
    { key: `${p.id}-a`, pairId: p.id, text: p.a, side: 'a' },
    { key: `${p.id}-b`, pairId: p.id, text: p.b, side: 'b' },
  ])
  return shuffle(cards)
}

export function MemoryMatchGame() {
  const navigate = useNavigate()
  const { recordGame } = useProgress()
  const [category, setCategory] = useState('Semua')
  const [round, setRound] = useState(0)
  const [cards, setCards] = useState<Card[]>([])
  const [flipped, setFlipped] = useState<string[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const [checking, setChecking] = useState(false)
  const [outcome, setOutcome] = useState<{ xp: number; newBadges: string[] } | null>(null)
  const recorded = useRef(false)
  const flipTimeout = useRef<number | null>(null)

  const pairs = useMemo(
    () =>
      shuffle(MEMORY_PAIRS.filter((p) => category === 'Semua' || p.category === category)).slice(
        0,
        PAIRS_PER_ROUND,
      ),
    [category, round],
  )

  useEffect(() => {
    if (flipTimeout.current) {
      window.clearTimeout(flipTimeout.current)
      flipTimeout.current = null
    }
    setCards(buildCards(pairs))
    setFlipped([])
    setMatched([])
    setMoves(0)
    setChecking(false)
  }, [pairs])

  useEffect(() => {
    return () => {
      if (flipTimeout.current) window.clearTimeout(flipTimeout.current)
    }
  }, [])

  useEffect(() => {
    if (outcome || pairs.length === 0 || matched.length < pairs.length) return
    if (recorded.current) return
    recorded.current = true
    const records = pairs.map((p) => ({
      questionId: `memory-${p.id}`,
      correct: matched.includes(p.id),
      topic: p.category,
      at: Date.now(),
    }))
    const result = recordGame({
      mode: 'memory-match',
      score: matched.length,
      total: pairs.length,
      answered: records,
      label: 'Memory Match',
    })
    setOutcome({ xp: result.xp, newBadges: result.newBadges })
  }, [matched, pairs, outcome, recordGame])

  function flip(card: Card) {
    if (checking || flipped.includes(card.key) || matched.includes(card.pairId)) return
    if (flipped.length >= 2) return
    const next = [...flipped, card.key]
    setFlipped(next)
    if (next.length === 2) {
      setMoves((m) => m + 1)
      const [first, second] = next.map((key) => cards.find((c) => c.key === key))
      if (flipTimeout.current) window.clearTimeout(flipTimeout.current)
      if (first && second && first.pairId === second.pairId) {
        setChecking(true)
        flipTimeout.current = window.setTimeout(() => {
          setMatched((prev) => [...prev, first.pairId])
          setFlipped([])
          setChecking(false)
          flipTimeout.current = null
        }, 450)
      } else {
        setChecking(true)
        flipTimeout.current = window.setTimeout(() => {
          setFlipped([])
          setChecking(false)
          flipTimeout.current = null
        }, 950)
      }
    }
  }

  function replay() {
    recorded.current = false
    setOutcome(null)
    setRound((r) => r + 1)
  }

  if (outcome) {
    return (
      <GameResults
        mode="memory-match"
        score={matched.length}
        total={pairs.length}
        xp={outcome.xp}
        newBadges={outcome.newBadges}
        onReplay={replay}
      />
    )
  }

  return (
    <div>
      <GameHud
        title="Memory Match"
        subtitle={`${matched.length}/${pairs.length} pasangan · ${moves} langkah`}
        progress={pairs.length ? matched.length / pairs.length : 0}
        onQuit={() => navigate('/arcade')}
        right={
          <button type="button" onClick={replay} className="btn-secondary h-8 px-2.5 text-xs">
            <RotateCcw size={13} /> Acak
          </button>
        }
      />

      <div className="mb-4">
        <Segmented
          size="sm"
          value={category}
          onChange={(c) => {
            setCategory(c)
            setRound((r) => r + 1)
          }}
          options={CATEGORIES.map((c) => ({ value: c, label: c }))}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
        {cards.map((card) => {
          const isFlipped = flipped.includes(card.key) || matched.includes(card.pairId)
          const isMatched = matched.includes(card.pairId)
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => flip(card)}
              className="relative h-24 w-full [perspective:800px] sm:h-28"
              aria-label={isFlipped ? card.text : 'Kartu tertutup'}
              aria-pressed={isFlipped}
            >
              <div
                className={cn(
                  'relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]',
                  isFlipped && '[transform:rotateY(180deg)]',
                )}
              >
                <div className="absolute inset-0 flex items-center justify-center rounded-xl border border-line bg-gradient-to-br from-brand-500/20 via-surface-2 to-mint-500/15 [backface-visibility:hidden]">
                  <span className="font-mono text-lg font-bold text-brand-500/70 dark:text-brand-300/70">{'{ }'}</span>
                </div>
                <div
                  className={cn(
                    'absolute inset-0 flex items-center justify-center rounded-xl border p-2 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]',
                    isMatched
                      ? 'border-good/40 bg-good/10 text-good'
                      : 'border-brand-500/30 bg-surface text-ink',
                  )}
                >
                  <span className="break-words font-mono text-[11px] leading-snug sm:text-xs">{card.text}</span>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <p className="mt-4 text-center text-xs text-muted">
        Balik dua kartu. Jika pasangan cocok, kartu tetap terbuka. Cocokkan semua pasangan untuk menang.
      </p>
    </div>
  )
}
