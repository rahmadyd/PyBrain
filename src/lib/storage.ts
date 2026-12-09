import type { GameResult, ProgressState, QuestionStat, Settings } from '../types'

export const STORAGE_KEY = 'python-quest-progress-v1'

function defaultSettings(): Settings {
  const prefersDark =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
  return {
    theme: prefersDark ? 'dark' : 'light',
    reducedMotion: false,
    lowDistraction: false,
    timerEnabled: false,
  }
}

export function createDefaultProgress(): ProgressState {
  const now = Date.now()
  return {
    version: 1,
    xp: 0,
    completedLessons: [],
    lessonBookmarks: {},
    gameHistory: [],
    questionStats: {},
    topicStats: {},
    badges: [],
    dailyChallenges: {},
    bestScores: {},
    solvedChallenges: [],
    settings: defaultSettings(),
    createdAt: now,
    updatedAt: now,
  }
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function asStringArray(value: unknown): string[] {
  return asArray(value).filter((item): item is string => typeof item === 'string')
}

function sanitizeSettings(value: unknown, base: Settings): Settings {
  const raw = asRecord(value)
  return {
    theme: raw.theme === 'dark' || raw.theme === 'light' ? raw.theme : base.theme,
    reducedMotion: asBool(raw.reducedMotion, base.reducedMotion),
    lowDistraction: asBool(raw.lowDistraction, base.lowDistraction),
    timerEnabled: asBool(raw.timerEnabled, base.timerEnabled),
  }
}

function sanitizeHistory(value: unknown): GameResult[] {
  return asArray(value)
    .filter((item): item is GameResult => {
      if (!item || typeof item !== 'object') return false
      const r = item as Record<string, unknown>
      return (
        typeof r.id === 'string' &&
        typeof r.mode === 'string' &&
        typeof r.score === 'number' &&
        typeof r.total === 'number'
      )
    })
    .map((game) => ({
      ...game,
      xp: asNumber(game.xp, 0),
      at: asNumber(game.at, 0),
      label: typeof game.label === 'string' ? game.label : 'Game',
      answered: asArray(game.answered).filter(
        (a): a is GameResult['answered'][number] =>
          Boolean(a) && typeof a === 'object' && typeof (a as { questionId?: unknown }).questionId === 'string',
      ),
    }))
}

function sanitizeQuestionStats(value: unknown): Record<string, QuestionStat> {
  const result: Record<string, QuestionStat> = {}
  for (const [key, item] of Object.entries(asRecord(value))) {
    const r = asRecord(item)
    const attempts = Math.max(0, asNumber(r.attempts, 0))
    result[key] = {
      attempts,
      correct: Math.min(attempts, Math.max(0, asNumber(r.correct, 0))),
      lastCorrect: r.lastCorrect === true,
      lastAt: asNumber(r.lastAt, 0),
    }
  }
  return result
}

function sanitizeTopicStats(value: unknown): Record<string, { attempts: number; correct: number }> {
  const result: Record<string, { attempts: number; correct: number }> = {}
  for (const [key, item] of Object.entries(asRecord(value))) {
    const r = asRecord(item)
    const attempts = Math.max(0, asNumber(r.attempts, 0))
    result[key] = { attempts, correct: Math.min(attempts, Math.max(0, asNumber(r.correct, 0))) }
  }
  return result
}

function sanitizeDaily(value: unknown): Record<string, { completed: boolean; score: number }> {
  const result: Record<string, { completed: boolean; score: number }> = {}
  for (const [key, item] of Object.entries(asRecord(value))) {
    const r = asRecord(item)
    result[key] = { completed: r.completed === true, score: asNumber(r.score, 0) }
  }
  return result
}

function sanitizeBookmarks(value: unknown): Record<string, number> {
  const result: Record<string, number> = {}
  for (const [key, item] of Object.entries(asRecord(value))) {
    if (typeof item === 'number' && Number.isFinite(item) && item >= 0) result[key] = Math.floor(item)
  }
  return result
}

function sanitizeBestScores(value: unknown): Record<string, number> {
  const result: Record<string, number> = {}
  for (const [key, item] of Object.entries(asRecord(value))) {
    if (typeof item === 'number' && Number.isFinite(item)) result[key] = item
  }
  return result
}

function sanitizeProgress(parsed: unknown, base: ProgressState): ProgressState {
  const raw = asRecord(parsed)
  return {
    version: 1,
    xp: Math.max(0, asNumber(raw.xp, 0)),
    completedLessons: asStringArray(raw.completedLessons),
    lessonBookmarks: sanitizeBookmarks(raw.lessonBookmarks),
    gameHistory: sanitizeHistory(raw.gameHistory),
    questionStats: sanitizeQuestionStats(raw.questionStats),
    topicStats: sanitizeTopicStats(raw.topicStats),
    badges: asStringArray(raw.badges),
    dailyChallenges: sanitizeDaily(raw.dailyChallenges),
    bestScores: sanitizeBestScores(raw.bestScores),
    solvedChallenges: asStringArray(raw.solvedChallenges),
    settings: sanitizeSettings(raw.settings, base.settings),
    createdAt: asNumber(raw.createdAt, base.createdAt),
    updatedAt: asNumber(raw.updatedAt, base.updatedAt),
  }
}

export function loadProgress(): ProgressState {
  const fallback = createDefaultProgress()
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as { version?: unknown } | null
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) return fallback
    return sanitizeProgress(parsed, fallback)
  } catch {
    return fallback
  }
}

export function saveProgress(progress: ProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Storage may be unavailable (private mode, quota). The app keeps running in memory.
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export function exportProgress(progress: ProgressState): void {
  const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `python-quest-progress-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function parseImportedProgress(raw: string): ProgressState {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('File bukan JSON yang valid.')
  }
  if (!parsed || typeof parsed !== 'object' || (parsed as { version?: unknown }).version !== 1) {
    throw new Error('File progres tidak dikenali. Pastikan file berasal dari Python Quest.')
  }
  const base = createDefaultProgress()
  const sanitized = sanitizeProgress(parsed, base)
  return { ...sanitized, updatedAt: Date.now() }
}
