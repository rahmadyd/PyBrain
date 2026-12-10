import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, RotateCcw, Swords, Trophy } from 'lucide-react'
import type { BossDefinition, GameAnswerRecord, Question } from '../../types'
import { BOSSES } from '../../data/games'
import { QUESTIONS } from '../../data/questions'
import { QuestionCard } from './QuestionCard'
import { useProgress } from '../../context/ProgressContext'
import { cn, shuffle } from '../../lib/utils'

interface BattleConfig {
  boss: BossDefinition
  deck: Question[]
  hpMax: number
  stages: number
}

interface Outcome {
  kind: 'victory' | 'defeat'
  xp: number
  newBadges: string[]
  correct: number
  total: number
}

const BOSS_DAMAGE = 20

export function BossBattleGame({ questions }: { questions?: Question[] }) {
  const navigate = useNavigate()
  const { recordGame } = useProgress()
  const source = questions && questions.length > 0 ? questions : QUESTIONS
  const [battle, setBattle] = useState<BattleConfig | null>(null)
  const [index, setIndex] = useState(0)
  const [hp, setHp] = useState(0)
  const [shields, setShields] = useState(3)
  const [records, setRecords] = useState<GameAnswerRecord[]>([])
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const recorded = useRef(false)

  function start(boss: BossDefinition) {
    const pool = source.filter((q) => boss.topics.includes(q.topic))
    const usable = pool.length > 0 ? pool : source
    const shuffled = shuffle(usable)
    const stages = Math.min(boss.stageCount, Math.max(3, usable.length))
    const deckSize = stages + 3
    const deck = Array.from({ length: deckSize }, (_, i) => shuffled[i % shuffled.length])
    recorded.current = false
    setBattle({ boss, deck, hpMax: stages * BOSS_DAMAGE, stages })
    setHp(stages * BOSS_DAMAGE)
    setShields(3)
    setIndex(0)
    setRecords([])
    setOutcome(null)
  }

  function finish(kind: 'victory' | 'defeat', boss: BossDefinition) {
    if (recorded.current) return
    recorded.current = true
    const correct = records.filter((r) => r.correct).length
    const result = recordGame({
      mode: 'boss-battle',
      score: correct,
      total: Math.max(records.length, 1),
      answered: records,
      label: boss.name,
    })
    setOutcome({ kind, xp: result.xp, newBadges: result.newBadges, correct, total: records.length })
  }

  function handleAnswered(correct: boolean) {
    const q = battle?.deck[index]
    if (!q) return
    setRecords((prev) => [...prev, { questionId: q.id, correct, topic: q.topic, at: Date.now() }])
    if (correct) setHp((h) => Math.max(0, h - BOSS_DAMAGE))
    else setShields((s) => Math.max(0, s - 1))
  }

  function handleNext() {
    if (!battle) return
    if (hp <= 0) {
      finish('victory', battle.boss)
      return
    }
    if (shields <= 0) {
      finish('defeat', battle.boss)
      return
    }
    if (index + 1 >= battle.deck.length) {
      finish('defeat', battle.boss)
      return
    }
    setIndex((i) => i + 1)
  }

  if (!battle) {
    return (
      <div>
        <div className="mb-5">
          <button type="button" className="btn-ghost mb-2 h-8 px-2 text-xs" onClick={() => navigate('/arcade')}>
            &larr; Arcade
          </button>
          <h1 className="text-2xl font-extrabold tracking-tight">Pilih Boss</h1>
          <p className="mt-1 text-sm text-muted">
            Setiap boss menguji topik berbeda. Kalah tidak menghapus progres, jadi coba sebanyak yang kamu mau.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {BOSSES.map((boss) => (
            <button
              key={boss.id}
              type="button"
              onClick={() => start(boss)}
              className="card card-hover group p-4 text-left"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-2 text-2xl">
                  {boss.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold">{boss.name}</p>
                  <p className="text-xs text-brand-500 dark:text-brand-300">{boss.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{boss.description}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {boss.topics.slice(0, 4).map((t) => (
                      <span key={t} className="chip px-2 py-0.5 text-[10px]">
                        {t}
                      </span>
                    ))}
                    <span className="chip px-2 py-0.5 text-[10px]">{boss.stageCount} stage</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  const { boss, deck, hpMax, stages } = battle

  if (outcome) {
    const victory = outcome.kind === 'victory'
    return (
      <div className="card mx-auto max-w-xl overflow-hidden">
        <div
          className={cn(
            'px-6 py-8 text-center',
            victory
              ? 'bg-gradient-to-br from-mint-500/15 via-surface to-sun-400/15'
              : 'bg-gradient-to-br from-bad/10 via-surface to-brand-500/10',
          )}
        >
          <div className="text-5xl">{victory ? boss.emoji : '💀'}</div>
          <h2 className="mt-3 text-2xl font-extrabold">
            {victory ? 'Boss dikalahkan!' : 'Boss masih bertahan'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {boss.name} · {outcome.correct} dari {outcome.total} soal benar
          </p>
          <p className="mt-2 text-sm font-bold text-sun-600 dark:text-sun-400">+{outcome.xp} XP</p>
          {outcome.newBadges.length > 0 && (
            <p className="mt-1 text-xs text-muted">{outcome.newBadges.length} badge baru terbuka!</p>
          )}
        </div>
        <div className="p-5">
          <p className="text-center text-sm text-muted">
            {victory
              ? 'Hebat! Pemahamanmu tentang topik ini makin kuat.'
              : 'Tidak apa-apa. Kekalahan di sini tidak mengurangi XP atau progresmu. Baca penjelasan lalu coba lagi.'}
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button type="button" className="btn-primary flex-1" onClick={() => start(boss)}>
              <RotateCcw size={15} /> {victory ? 'Lawan lagi' : 'Coba lagi'}
            </button>
            <button type="button" className="btn-secondary flex-1" onClick={() => setBattle(null)}>
              <Swords size={15} /> Boss lain
            </button>
            <button type="button" className="btn-ghost" onClick={() => navigate('/arcade')}>
              Arcade
            </button>
          </div>
        </div>
      </div>
    )
  }

  const question = deck[index]

  return (
    <div>
      <div className="mb-4 rounded-xl border border-line bg-surface p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{boss.emoji}</span>
            <div>
              <p className="text-sm font-bold leading-tight">{boss.name}</p>
              <p className="text-[11px] text-muted">{boss.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1" aria-label={`${shields} shield tersisa`}>
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  size={15}
                  className={cn(i < shields ? 'fill-berry-500 text-berry-500' : 'text-muted/30')}
                />
              ))}
            </div>
            <button type="button" className="btn-ghost h-8 px-2 text-xs" onClick={() => setBattle(null)}>
              Keluar
            </button>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted">HP Boss</span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-gradient-to-r from-berry-500 to-bad transition-[width] duration-500"
              style={{ width: `${(hp / hpMax) * 100}%` }}
            />
          </div>
          <span className="font-mono text-[10px] text-muted">
            {hp}/{hpMax}
          </span>
        </div>
        <p className="mt-1.5 text-[10px] text-muted">
          Stage {Math.min(index + 1, stages)} · setiap jawaban benar mengurangi 20 HP boss.
        </p>
      </div>

      <QuestionCard
        key={`${question.id}-${index}`}
        question={question}
        index={index}
        total={deck.length}
        onAnswered={handleAnswered}
        onNext={handleNext}
        nextLabel={hp <= BOSS_DAMAGE ? 'Selesaikan!' : 'Serang Lagi'}
      />
    </div>
  )
}
