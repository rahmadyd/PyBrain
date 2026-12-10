export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

export type GameModeId =
  | 'brain-quiz'
  | 'predict-output'
  | 'bug-hunter'
  | 'code-puzzle'
  | 'code-completion'
  | 'logic-lab'
  | 'memory-match'
  | 'daily-challenge'
  | 'survival'
  | 'boss-battle'

export type QuestionType =
  | 'multiple-choice'
  | 'true-false'
  | 'multiple-select'
  | 'fill-blank'
  | 'select-code'
  | 'select-explanation'
  | 'predict-output'
  | 'bug-hunt'
  | 'completion'
  | 'logic'

export interface QuestionOption {
  id: string
  text: string
  code?: boolean
}

export interface Question {
  id: string
  topic: string
  subtopic: string
  difficulty: Difficulty
  modes: GameModeId[]
  type: QuestionType
  prompt: string
  code?: string
  options?: QuestionOption[]
  /** option id, array of option ids, or accepted text answers for fill-blank */
  correct: string | string[]
  explanation: string
  optionExplanations?: Record<string, string>
  hint?: string
  relatedLesson?: string
  tags: string[]
  /** step-by-step execution notes for predict-output style questions */
  steps?: { line: string; note: string }[]
}

export interface QuestionPackage {
  id: string
  name: string
  model: string
  createdAt: number
  /** stable hash of the normalized question prompts, used to reject duplicates */
  fingerprint: string
  questions: Question[]
}

export interface PracticeQuestion {
  id: string
  type: 'multiple-choice' | 'true-false' | 'fill-blank'
  prompt: string
  options?: string[]
  correct: string | number
  explanation: string
}

export interface LessonSection {
  code: string
  explanation: string
}

export interface Lesson {
  id: string
  moduleId: string
  worldId: string
  title: string
  summary: string
  estMinutes: number
  whatIsIt: string
  analogy: string
  visualizer?: string
  syntax: string
  steps: LessonSection[]
  experiment: {
    description: string
    starterCode: string
  }
  commonMistakes: { mistake: string; fix: string }[]
  recap: string[]
  practice: PracticeQuestion[]
  gameMode?: GameModeId
  glossaryTerms: string[]
  explainDifferently: {
    simple: string
    analogy: string
    anotherExample: { code: string; note: string }
  }
}

export interface Module {
  id: string
  worldId: string
  title: string
  description: string
  lessons: Lesson[]
}

export interface World {
  id: string
  order: number
  title: string
  subtitle: string
  description: string
  icon: string
  accent: string
  modules: Module[]
  available: boolean
}

export interface GlossaryEntry {
  term: string
  definition: string
  example?: string
  tags: string[]
}

export interface CodePuzzle {
  id: string
  title: string
  topic: string
  difficulty: Difficulty
  prompt: string
  blocks: string[]
  solution: string[]
  explanation: string
}

export interface MemoryPair {
  id: string
  a: string
  b: string
  category: string
}

export interface BossDefinition {
  id: string
  name: string
  title: string
  description: string
  emoji: string
  topics: string[]
  stageCount: number
}

export type VizFrame = {
  line: number
  note: string
  variables: Record<string, string>
  types?: Record<string, string>
  output?: string
  highlight?: string[]
  condition?: { text: string; result: boolean }
  callStack?: string[]
}

export interface VizScenario {
  id: string
  name: string
  description: string
  code: string
  frames: VizFrame[]
}

export interface GameAnswerRecord {
  questionId: string
  correct: boolean
  topic: string
  at: number
}

export interface GameResult {
  id: string
  mode: GameModeId
  score: number
  total: number
  xp: number
  answered: GameAnswerRecord[]
  at: number
  label: string
}

export interface QuestionStat {
  attempts: number
  correct: number
  lastCorrect: boolean
  lastAt: number
}

export interface Settings {
  theme: 'dark' | 'light'
  reducedMotion: boolean
  lowDistraction: boolean
  timerEnabled: boolean
}

export interface ProgressState {
  version: 1
  xp: number
  completedLessons: string[]
  lessonBookmarks: Record<string, number>
  gameHistory: GameResult[]
  questionStats: Record<string, QuestionStat>
  topicStats: Record<string, { attempts: number; correct: number }>
  badges: string[]
  dailyChallenges: Record<string, { completed: boolean; score: number }>
  bestScores: Record<string, number>
  solvedChallenges: string[]
  settings: Settings
  createdAt: number
  updatedAt: number
}
