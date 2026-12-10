import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type { GameModeId, Question } from '../types'
import { QUESTIONS } from '../data/questions'
import { gameModeById } from '../data/gameModes'
import { useProgress } from '../context/ProgressContext'
import { usePackages } from '../context/PackageContext'
import { QuestionGame } from '../components/games/QuestionGame'
import { CodePuzzleGame } from '../components/games/CodePuzzleGame'
import { MemoryMatchGame } from '../components/games/MemoryMatchGame'
import { BossBattleGame } from '../components/games/BossBattleGame'
import { hashString, seededShuffle, shuffle, todayKey } from '../lib/utils'

const QUIZ_SIZE = 8

export function GamePage() {
  const { modeId } = useParams()
  const [searchParams] = useSearchParams()
  const { progress } = useProgress()
  const { packages, selectedModePackages, selectModePackage } = usePackages()
  const mode = modeId ? gameModeById(modeId) : undefined
  const weak = searchParams.get('weak') === '1'
  const modeIdValue = mode?.id
  const modePackageList = modeIdValue ? (packages[modeIdValue] ?? []) : []
  const selectedModeId = modeIdValue ? selectedModePackages[modeIdValue] : undefined
  const selectedPackage = selectedModeId
    ? modePackageList.find((pkg) => pkg.id === selectedModeId) ?? null
    : null
  const packageQuestions = selectedPackage?.questions ?? []
  const source = packageQuestions.length > 0 ? packageQuestions : QUESTIONS

  const weakQuestions = useMemo(() => {
    return Object.entries(progress.questionStats)
      .filter(([, stat]) => stat.attempts > 0 && stat.correct < stat.attempts)
      .sort((a, b) => a[1].correct / a[1].attempts - b[1].correct / b[1].attempts)
      .map(([id]) => source.find((q) => q.id === id) ?? QUESTIONS.find((q) => q.id === id))
      .filter((q): q is Question => Boolean(q))
    // snapshot at entry; deliberately not recomputed during a session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modeId, weak, selectedPackage?.id])

  const questions = useMemo<Question[]>(() => {
    if (!mode) return []
    const id = mode.id as GameModeId
    if (id === 'daily-challenge') {
      return seededShuffle(source, hashString(todayKey())).slice(0, 7)
    }
    if (id === 'survival') {
      const groups = ['beginner', 'intermediate', 'advanced'] as const
      return groups.flatMap((level) => shuffle(source.filter((q) => q.difficulty === level)))
    }
    if (id === 'brain-quiz' && weak && weakQuestions.length >= 3) {
      return weakQuestions.slice(0, QUIZ_SIZE)
    }
    const pool = source.filter((q) => q.modes.includes(id))
    const fallback = QUESTIONS.filter((q) => q.modes.includes(id))
    return shuffle(pool.length > 0 ? pool : fallback).slice(0, QUIZ_SIZE)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modeId, weak, selectedPackage?.id])

  if (!mode) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <p className="text-3xl">🎮</p>
        <h1 className="mt-2 text-lg font-bold">Mode game tidak ditemukan</h1>
        <p className="mt-1 text-sm text-muted">Mungkin tautannya salah.</p>
        <Link to="/arcade" className="btn-primary mt-4">
          Kembali ke Arcade
        </Link>
      </div>
    )
  }

  let content: React.ReactNode = null
  switch (mode.kind) {
    case 'puzzle':
      content = <CodePuzzleGame key={`${mode.id}`} />
      break
    case 'memory':
      content = <MemoryMatchGame key={`${mode.id}`} />
      break
    case 'boss':
      content = (
        <BossBattleGame
          key={`${mode.id}`}
          questions={packageQuestions.length > 0 ? packageQuestions : undefined}
        />
      )
      break
    case 'daily':
      content = (
        <QuestionGame
          key={`${mode.id}`}
          mode={mode.id}
          title="Daily Challenge"
          questions={questions}
        />
      )
      break
    case 'survival':
      content = (
        <QuestionGame
          key={`${mode.id}`}
          mode={mode.id}
          title="Survival Mode"
          questions={questions}
          survival
        />
      )
      break
    default:
      content = (
        <QuestionGame
          key={`${mode.id}-${weak}`}
          mode={mode.id}
          title={mode.name}
          questions={questions}
        />
      )
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-2">
        <Link to="/arcade" className="flex items-center gap-1 text-xs font-medium text-muted hover:text-ink">
          <ArrowLeft size={13} /> Arcade
        </Link>
        <span className="chip">
          {mode.name}
          {weak && mode.id === 'brain-quiz' ? ' · latihan kelemahan' : ''}
          {selectedPackage ? ` · ${selectedPackage.name}` : ''}
        </span>
      </div>
      {modeIdValue && modePackageList.length > 0 && (
        <div className="mb-4 flex items-center gap-2">
          <label htmlFor="mode-package-select" className="text-xs font-medium text-muted">
            Paket soal untuk mode ini
          </label>
          <select
            id="mode-package-select"
            value={selectedModeId ?? ''}
            onChange={(event) => selectModePackage(modeIdValue, event.target.value || null)}
            className="rounded-xl border border-line bg-surface-2/40 px-3 py-2 text-xs outline-none transition focus:border-brand-500"
          >
            <option value="">Soal bawaan (default)</option>
            {modePackageList.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {content}
    </div>
  )
}
