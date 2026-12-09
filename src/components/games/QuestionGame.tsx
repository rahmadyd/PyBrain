import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, Heart, Square } from 'lucide-react'
import type { GameAnswerRecord, GameModeId, Question } from '../../types'
import { QuestionCard } from './QuestionCard'
import { GameHud, GameResults } from './GameResults'
import { useProgress } from '../../context/ProgressContext'
import { cn } from '../../lib/utils'

interface QuestionGameProps {
  mode: GameModeId
  title: string
  questions: Question[]
  survival?: boolean
}

interface Outcome {
  score: number
  total: number
  xp: number
  newBadges: string[]
}

const TIMER_SECONDS = 30

export function QuestionGame({ mode, title, questions, survival = false }: QuestionGameProps) {
  const navigate = useNavigate()
  const { progress, recordGame } = useProgress()
  const [round, setRound] = useState(0)
  const [index, setIndex] = useState(0)
  const [records, setRecords] = useState<GameAnswerRecord[]>([])
  const [score, setScore] = useState(0)
  const [hearts, setHearts] = useState(3)
  const [answeredCurrent, setAnsweredCurrent] = useState(false)
  const [forceReveal, setForceReveal] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [timerOn, setTimerOn] = useState(progress.settings.timerEnabled)
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS)
  const recorded = useRef(false)

  const deck = questions
  const current = deck[index]

  useEffect(() => {
    setAnsweredCurrent(false)
    setForceReveal(false)
    setTimeLeft(TIMER_SECONDS)
  }, [index, round])

  useEffect(() => {
    if (!survival || !timerOn || answeredCurrent || outcome) return
    if (timeLeft <= 0) {
      setForceReveal(true)
      return
    }
    const t = window.setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [timeLeft, timerOn, survival, answeredCurrent, outcome])

  function finish(finalRecords: GameAnswerRecord[] = records) {
    if (recorded.current) return
    recorded.current = true
    const correct = finalRecords.filter((r) => r.correct).length
    const total = survival ? finalRecords.length : deck.length
    const result = recordGame({
      mode,
      score: correct,
      total: Math.max(total, 1),
      answered: finalRecords,
      label: title,
    })
    setOutcome({ score: correct, total, xp: result.xp, newBadges: result.newBadges })
  }

  function handleAnswered(correct: boolean) {
    if (!current) return
    setAnsweredCurrent(true)
    setRecords((prev) => [
      ...prev,
      { questionId: current.id, correct, topic: current.topic, at: Date.now() },
    ])
    if (correct) setScore((s) => s + 1)
    else if (survival) setHearts((h) => Math.max(0, h - 1))
  }

  function handleNext() {
    if (survival && hearts <= 0) {
      finish()
      return
    }
    if (index + 1 >= deck.length) {
      finish()
      return
    }
    setIndex((i) => i + 1)
  }

  function replay() {
    recorded.current = false
    setRound((r) => r + 1)
    setIndex(0)
    setRecords([])
    setScore(0)
    setHearts(3)
    setOutcome(null)
    setAnsweredCurrent(false)
    setForceReveal(false)
    setTimeLeft(TIMER_SECONDS)
  }

  if (!current && !outcome) {
    return (
      <div className="card p-6 text-center text-sm text-muted">
        Belum ada soal untuk mode ini.
      </div>
    )
  }

  if (outcome) {
    return (
      <GameResults
        mode={mode}
        score={outcome.score}
        total={outcome.total}
        xp={outcome.xp}
        newBadges={outcome.newBadges}
        onReplay={replay}
      />
    )
  }

  return (
    <div>
      <GameHud
        title={title}
        subtitle={survival ? `Survival · soal ${index + 1}` : `Soal ${index + 1} dari ${deck.length}`}
        score={score}
        progress={survival ? 0 : index / deck.length}
        onQuit={() => navigate('/arcade')}
        right={
          survival ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1" aria-label={`${hearts} nyawa tersisa`}>
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    size={15}
                    className={cn(i < hearts ? 'fill-berry-500 text-berry-500' : 'text-muted/30')}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setTimerOn((t) => !t)}
                className={cn(
                  'flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium',
                  timerOn ? 'border-brand-500/40 bg-brand-500/10 text-brand-600 dark:text-brand-300' : 'border-line text-muted',
                )}
                title="Timer opsional"
              >
                <Clock size={12} />
                {timerOn ? `${timeLeft}s` : 'Timer'}
              </button>
              <button
                type="button"
                onClick={() => finish()}
                className="flex items-center gap-1 rounded-full border border-line px-2 py-1 text-[11px] font-medium text-muted hover:text-ink"
              >
                <Square size={11} /> Berhenti
              </button>
            </div>
          ) : undefined
        }
      />

      <QuestionCard
        key={`${current.id}-${round}`}
        question={current}
        index={index}
        total={deck.length}
        onAnswered={handleAnswered}
        onNext={handleNext}
        nextLabel={index + 1 >= deck.length ? 'Lihat Hasil' : 'Lanjut'}
        forceReveal={forceReveal}
      />

      {survival && (
        <p className="mt-3 text-center text-xs text-muted">
          Survival: tiga nyawa, soal makin sulit. Progres tetap tersimpan meskipun kalah.
        </p>
      )}
    </div>
  )
}
