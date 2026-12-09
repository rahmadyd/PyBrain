import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  GameAnswerRecord,
  GameModeId,
  GameResult,
  ProgressState,
  Question,
  Settings,
} from '../types'
import {
  createDefaultProgress,
  exportProgress as downloadProgress,
  loadProgress,
  parseImportedProgress,
  saveProgress,
} from '../lib/storage'
import { levelInfo, XP_REWARDS, type LevelInfo } from '../lib/levels'
import { BADGES } from '../data/achievements'
import { todayKey } from '../lib/utils'

export interface Toast {
  id: string
  title: string
  description?: string
  tone: 'badge' | 'info'
}

interface RecordGameInput {
  mode: GameModeId
  score: number
  total: number
  answered: GameAnswerRecord[]
  label: string
}

interface ProgressContextValue {
  progress: ProgressState
  level: LevelInfo
  toasts: Toast[]
  dismissToast: (id: string) => void
  recordAnswer: (question: Question, correct: boolean) => void
  recordPractice: (questionId: string, topic: string, correct: boolean) => void
  completeLesson: (lessonId: string) => void
  bookmarkLesson: (lessonId: string, sectionIndex: number) => void
  recordGame: (input: RecordGameInput) => { xp: number; newBadges: string[] }
  solveChallenge: (challengeId: string, title: string) => boolean
  updateSettings: (partial: Partial<Settings>) => void
  exportProgress: () => void
  importProgress: (raw: string) => void
  resetProgress: () => void
}

const ProgressContext = createContext<ProgressContextValue | null>(null)

function applyBadges(state: ProgressState): ProgressState {
  const earned = BADGES.filter((b) => !state.badges.includes(b.id) && b.check(state))
  if (earned.length === 0) return state
  return {
    ...state,
    badges: [...state.badges, ...earned.map((b) => b.id)],
    xp: state.xp + earned.length * XP_REWARDS.badge,
  }
}

function withQuestionStats(
  state: ProgressState,
  answered: GameAnswerRecord[],
): ProgressState {
  if (answered.length === 0) return state
  const questionStats = { ...state.questionStats }
  const topicStats = { ...state.topicStats }
  for (const a of answered) {
    const q = questionStats[a.questionId] ?? { attempts: 0, correct: 0, lastCorrect: false, lastAt: 0 }
    questionStats[a.questionId] = {
      attempts: q.attempts + 1,
      correct: q.correct + (a.correct ? 1 : 0),
      lastCorrect: a.correct,
      lastAt: a.at,
    }
    const t = topicStats[a.topic] ?? { attempts: 0, correct: 0 }
    topicStats[a.topic] = {
      attempts: t.attempts + 1,
      correct: t.correct + (a.correct ? 1 : 0),
    }
  }
  return { ...state, questionStats, topicStats }
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress())
  const [toasts, setToasts] = useState<Toast[]>([])
  const progressRef = useRef(progress)

  useEffect(() => {
    progressRef.current = progress
  }, [progress])

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', progress.settings.theme === 'dark')
    root.classList.toggle('reduce-motion', progress.settings.reducedMotion)
    root.classList.toggle('low-distraction', progress.settings.lowDistraction)
  }, [progress.settings])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const pushToast = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }])
      window.setTimeout(() => dismissToast(id), 5000)
    },
    [dismissToast],
  )

  const mutate = useCallback(
    (updater: (prev: ProgressState) => ProgressState) => {
      const prev = progressRef.current
      let next = updater(prev)
      next = applyBadges(next)
      next = { ...next, updatedAt: Date.now() }
      const newBadges = next.badges.filter((id) => !prev.badges.includes(id))
      progressRef.current = next
      setProgress(next)
      for (const badgeId of newBadges) {
        const badge = BADGES.find((b) => b.id === badgeId)
        if (badge) {
          pushToast({
            title: `Badge baru: ${badge.name}`,
            description: badge.description,
            tone: 'badge',
          })
        }
      }
    },
    [pushToast],
  )

  const recordAnswer = useCallback(
    (question: Question, correct: boolean) => {
      mutate((prev) =>
        withQuestionStats(
          {
            ...prev,
            xp: prev.xp + (correct ? XP_REWARDS.correctAnswer : 0),
          },
          [
            {
              questionId: question.id,
              correct,
              topic: question.topic,
              at: Date.now(),
            },
          ],
        ),
      )
    },
    [mutate],
  )

  const recordPractice = useCallback(
    (questionId: string, topic: string, correct: boolean) => {
      mutate((prev) =>
        withQuestionStats(
          {
            ...prev,
            xp: prev.xp + (correct ? XP_REWARDS.practiceCorrect : 0),
          },
          [{ questionId, correct, topic, at: Date.now() }],
        ),
      )
    },
    [mutate],
  )

  const completeLesson = useCallback(
    (lessonId: string) => {
      mutate((prev) => {
        if (prev.completedLessons.includes(lessonId)) return prev
        return {
          ...prev,
          completedLessons: [...prev.completedLessons, lessonId],
          xp: prev.xp + XP_REWARDS.lessonComplete,
        }
      })
    },
    [mutate],
  )

  const bookmarkLesson = useCallback(
    (lessonId: string, sectionIndex: number) => {
      mutate((prev) => ({
        ...prev,
        lessonBookmarks: { ...prev.lessonBookmarks, [lessonId]: sectionIndex },
      }))
    },
    [mutate],
  )

  const recordGame = useCallback(
    (input: RecordGameInput) => {
      const prev = progressRef.current
      const correctCount = input.answered.filter((a) => a.correct).length
      const perfect = input.total >= 5 && input.score === input.total
      const dailyBonus = input.mode === 'daily-challenge' ? 15 : 0
      const xpGain =
        XP_REWARDS.gameComplete +
        correctCount * XP_REWARDS.correctAnswer +
        (perfect ? 15 : 0) +
        dailyBonus

      const result: GameResult = {
        id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode: input.mode,
        score: input.score,
        total: input.total,
        xp: xpGain,
        answered: input.answered,
        at: Date.now(),
        label: input.label,
      }

      mutate((current) => {
        let next: ProgressState = withQuestionStats(
          {
            ...current,
            xp: current.xp + xpGain,
            gameHistory: [result, ...current.gameHistory].slice(0, 150),
            bestScores: {
              ...current.bestScores,
              [input.mode]: Math.max(current.bestScores[input.mode] ?? 0, input.score),
            },
          },
          input.answered,
        )
        if (input.mode === 'daily-challenge') {
          next = {
            ...next,
            dailyChallenges: {
              ...next.dailyChallenges,
              [todayKey()]: { completed: true, score: input.score },
            },
          }
        }
        return next
      })

      const newBadges = progressRef.current.badges.filter((id) => !prev.badges.includes(id))
      return { xp: xpGain, newBadges }
    },
    [mutate],
  )

  const solveChallenge = useCallback(
    (challengeId: string, title: string) => {
      if (progressRef.current.solvedChallenges.includes(challengeId)) return false
      mutate((prev) =>
        prev.solvedChallenges.includes(challengeId)
          ? prev
          : {
              ...prev,
              solvedChallenges: [...prev.solvedChallenges, challengeId],
              xp: prev.xp + 40,
            },
      )
      pushToast({
        title: `Mini Judge selesai: ${title}`,
        description: '+40 XP karena semua test lulus.',
        tone: 'info',
      })
      return true
    },
    [mutate, pushToast],
  )

  const updateSettings = useCallback(
    (partial: Partial<Settings>) => {
      mutate((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }))
    },
    [mutate],
  )

  const exportProgress = useCallback(() => {
    downloadProgress(progressRef.current)
  }, [])

  const importProgress = useCallback(
    (raw: string) => {
      const imported = parseImportedProgress(raw)
      progressRef.current = imported
      setProgress(imported)
      pushToast({
        title: 'Progres berhasil diimpor',
        description: `${imported.completedLessons.length} pelajaran dan ${imported.gameHistory.length} sesi game dipulihkan.`,
        tone: 'info',
      })
    },
    [pushToast],
  )

  const resetProgress = useCallback(() => {
    const fresh = createDefaultProgress()
    fresh.settings = progressRef.current.settings
    progressRef.current = fresh
    setProgress(fresh)
    pushToast({ title: 'Progres direset', description: 'Mulai perjalanan baru dari awal.', tone: 'info' })
  }, [pushToast])

  const level = useMemo(() => levelInfo(progress.xp), [progress.xp])

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      level,
      toasts,
      dismissToast,
      recordAnswer,
      recordPractice,
      completeLesson,
      bookmarkLesson,
      recordGame,
      solveChallenge,
      updateSettings,
      exportProgress,
      importProgress,
      resetProgress,
    }),
    [
      progress,
      level,
      toasts,
      dismissToast,
      recordAnswer,
      recordPractice,
      completeLesson,
      bookmarkLesson,
      recordGame,
      solveChallenge,
      updateSettings,
      exportProgress,
      importProgress,
      resetProgress,
    ],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress harus dipakai di dalam ProgressProvider')
  return ctx
}
