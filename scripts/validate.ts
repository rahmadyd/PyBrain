import { QUESTIONS } from '../src/data/questions'
import { CODE_PUZZLES, MEMORY_PAIRS, BOSSES } from '../src/data/games'
import { WORLDS, ALL_LESSONS } from '../src/data/curriculum'
import { GLOSSARY } from '../src/data/glossary'
import { VISUALIZER_META, VISUALIZER_SCENARIOS } from '../src/data/visualizers'
import { BADGES } from '../src/data/achievements'
import { GAME_MODES } from '../src/data/gameModes'
import { bubbleSortSteps, selectionSortSteps, insertionSortSteps, linearSearchSteps, binarySearchSteps } from '../src/lib/algorithms'
import { acceptedAnswers, isAnswerCorrect } from '../src/lib/answers'
import { parseImportedProgress } from '../src/lib/storage'
import { JUDGE_PROBLEMS } from '../src/data/judgeProblems'
import { evaluateJudgeCase, normalizeOutput } from '../src/lib/judge'

let errors = 0
function fail(message: string) {
  errors++
  console.error('  ✗ ' + message)
}
function ok(message: string) {
  console.log('  ✓ ' + message)
}

console.log('Questions')
const qIds = new Set<string>()
for (const q of QUESTIONS) {
  if (qIds.has(q.id)) fail(`duplicate question id ${q.id}`)
  qIds.add(q.id)
  if (!q.explanation?.trim()) fail(`${q.id} has no explanation`)
  if (!q.modes.length) fail(`${q.id} has no modes`)
  if (q.options && q.options.length > 0) {
    const optIds = new Set(q.options.map((o) => o.id))
    const expected = Array.isArray(q.correct) ? q.correct : [q.correct]
    for (const c of expected) {
      if (!optIds.has(String(c))) fail(`${q.id} correct answer "${c}" not in options`)
    }
    if (q.type === 'multiple-select' && !Array.isArray(q.correct)) fail(`${q.id} multiple-select must have array answer`)
    if (!Array.isArray(q.correct) && q.correct === undefined) fail(`${q.id} missing correct`)
  } else if (q.type === 'fill-blank') {
    const expected = Array.isArray(q.correct) ? q.correct : [q.correct]
    if (!expected.length) fail(`${q.id} fill-blank has no accepted answer`)
  } else {
    fail(`${q.id} has no options and is not fill-blank`)
  }
}
for (const mode of ['brain-quiz', 'predict-output', 'bug-hunter', 'code-completion', 'logic-lab'] as const) {
  const count = QUESTIONS.filter((q) => q.modes.includes(mode)).length
  if (count < 10) fail(`mode ${mode} only has ${count} questions (need >= 10)`)
  else ok(`mode ${mode}: ${count} questions`)
}

console.log('Code puzzles')
for (const p of CODE_PUZZLES) {
  const set = new Set(p.blocks)
  for (const line of p.solution) if (!set.has(line)) fail(`${p.id} solution line not in blocks: "${line}"`)
  if (p.blocks.length !== p.solution.length) fail(`${p.id} blocks (${p.blocks.length}) != solution (${p.solution.length})`)
  if (new Set(p.blocks).size !== p.blocks.length) fail(`${p.id} has duplicate blocks`)
}
ok(`${CODE_PUZZLES.length} puzzles checked`)

console.log('Memory pairs')
const mpIds = new Set<string>()
for (const p of MEMORY_PAIRS) {
  if (mpIds.has(p.id)) fail(`duplicate memory pair ${p.id}`)
  mpIds.add(p.id)
}
ok(`${MEMORY_PAIRS.length} pairs checked`)

console.log('Lessons')
const glossaryTerms = new Set(GLOSSARY.map((g) => g.term.toLowerCase()))
const vizIds = new Set(VISUALIZER_META.map((v) => v.id))
const lessonIds = new Set<string>()
for (const lesson of ALL_LESSONS) {
  if (lessonIds.has(lesson.id)) fail(`duplicate lesson id ${lesson.id}`)
  lessonIds.add(lesson.id)
  if (!lesson.whatIsIt || !lesson.analogy || !lesson.syntax) fail(`${lesson.id} missing core content`)
  if (lesson.visualizer && !vizIds.has(lesson.visualizer)) fail(`${lesson.id} unknown visualizer ${lesson.visualizer}`)
  for (const term of lesson.glossaryTerms) if (!glossaryTerms.has(term.toLowerCase())) fail(`${lesson.id} unknown glossary term ${term}`)
  for (const pq of lesson.practice) {
    if (pq.type === 'multiple-choice') {
      if (!pq.options || pq.options.length === 0) fail(`${lesson.id}/${pq.id} no options`)
      else if (Number(pq.correct) < 0 || Number(pq.correct) >= pq.options.length) fail(`${lesson.id}/${pq.id} correct index out of range`)
    }
    if (pq.type === 'fill-blank' && !String(pq.correct).trim()) fail(`${lesson.id}/${pq.id} empty fill answer`)
  }
  if (!lesson.practice.length) fail(`${lesson.id} has no practice questions`)
}
ok(`${ALL_LESSONS.length} lessons checked`)

console.log('Worlds / game modes / bosses / badges')
for (const w of WORLDS) {
  if (w.available && w.modules.length === 0) fail(`world ${w.id} available but has no modules`)
  if (!w.available && w.modules.length > 0) fail(`world ${w.id} locked but has modules`)
}
if (new Set(GAME_MODES.map((m) => m.id)).size !== GAME_MODES.length) fail('duplicate game mode ids')
for (const b of BOSSES) {
  const pool = QUESTIONS.filter((q) => b.topics.includes(q.topic))
  if (pool.length < 3) fail(`boss ${b.id} only has ${pool.length} questions`)
}
if (new Set(BADGES.map((b) => b.id)).size !== BADGES.length) fail('duplicate badge ids')
ok('metadata checked')

console.log('Visualizer scenarios')
for (const [id, scenarios] of Object.entries(VISUALIZER_SCENARIOS)) {
  if (!vizIds.has(id)) fail(`scenario group ${id} not in meta`)
  for (const s of scenarios) {
    const lineCount = s.code.split('\n').length
    if (!s.frames.length) fail(`${id}/${s.id} has no frames`)
    for (const f of s.frames) {
      if (f.line < 1 || f.line > lineCount) fail(`${id}/${s.id} frame line ${f.line} out of range (${lineCount})`)
      if (!f.note) fail(`${id}/${s.id} frame missing note`)
    }
  }
}
ok('visualizer frames checked')

console.log('Algorithms')
const sortCases = [
  ['bubble', bubbleSortSteps],
  ['selection', selectionSortSteps],
  ['insertion', insertionSortSteps],
] as const
for (const [name, fn] of sortCases) {
  const steps = fn([5, 1, 4, 2, 8])
  const last = steps[steps.length - 1]
  const sorted = [...last.array].every((v, i, arr) => i === 0 || arr[i - 1] <= v)
  if (!sorted) fail(`${name} sort did not sort array: ${last.array}`)
  else ok(`${name} sort ok (${steps.length} steps)`)
}
if (linearSearchSteps([4, 2, 7], 7).at(-1)?.note.includes('indeks') !== true) fail('linear search did not find 7')
else ok('linear search ok')
if (binarySearchSteps([1, 3, 5, 7, 9], 7).at(-1)?.note.includes('indeks') !== true) fail('binary search did not find 7')
else ok('binary search ok')

console.log('Answer validation')
for (const q of QUESTIONS) {
  if (q.type === 'fill-blank') {
    for (const a of acceptedAnswers(q)) {
      if (!isAnswerCorrect(q, [], a)) fail(`${q.id} rejects its own answer "${a}"`)
    }
    if (isAnswerCorrect(q, [], '___bukan_jawaban___')) fail(`${q.id} accepts nonsense for fill-blank`)
  } else if (q.options?.length) {
    const correctIds = acceptedAnswers(q)
    if (!isAnswerCorrect(q, correctIds)) fail(`${q.id} rejects its own answer`)
    const wrong = q.options.map((o) => o.id).find((id) => !correctIds.includes(id))
    if (wrong) {
      if (isAnswerCorrect(q, [wrong])) fail(`${q.id} accepts wrong answer "${wrong}"`)
      if (q.type === 'multiple-select' && isAnswerCorrect(q, [...correctIds, wrong])) {
        fail(`${q.id} accepts an extra wrong option`)
      }
      if (q.type === 'multiple-select' && correctIds.length > 1 && isAnswerCorrect(q, correctIds.slice(0, 1))) {
        fail(`${q.id} accepts an incomplete multiple-select answer`)
      }
    }
  }
}
ok('all questions validate their own answers')

console.log('Judge problems')
for (const p of JUDGE_PROBLEMS) {
  if (p.tests.length === 0) fail(`${p.id} has no tests`)
  if (!p.tests.some((t) => !t.hidden)) fail(`${p.id} has no visible sample test`)
  if (!p.starterCode.trim()) fail(`${p.id} missing starter code`)
  if (p.hints.length === 0) fail(`${p.id} missing hints`)
  if (!p.explanation.trim()) fail(`${p.id} missing explanation`)
  const signatures = new Set(p.tests.map((t) => t.input + '\u0000' + t.expected))
  if (signatures.size !== p.tests.length) fail(`${p.id} has duplicate test cases`)
}
ok(`${JUDGE_PROBLEMS.length} judge problems checked`)
if (normalizeOutput('a  \r\nb\n\n') !== 'a\nb') fail('normalizeOutput should trim trailing whitespace')
if (!evaluateJudgeCase('5\n', '5').passed) fail('evaluateJudgeCase should pass equal output')
if (evaluateJudgeCase('4\n', '5').passed) fail('evaluateJudgeCase should reject different output')
if (evaluateJudgeCase('5\n', '5', 'Traceback').passed) fail('evaluateJudgeCase should reject runtime errors')
ok('judge comparison logic checked')

console.log('Progress import validation')
{
  const dirty = parseImportedProgress(
    JSON.stringify({
      version: 1,
      xp: 'banyak',
      completedLessons: null,
      gameHistory: 'rusak',
      badges: {},
      lessonBookmarks: { a: 'x', b: 3 },
      questionStats: { q1: null, q2: { attempts: 2, correct: 5 } },
      topicStats: { t: 'x' },
      dailyChallenges: { '2026-01-01': { completed: 'yes' } },
      bestScores: { mode: 'tinggi' },
      solvedChallenges: 'rusak',
      settings: { theme: 'neon', reducedMotion: 'yes' },
    }),
  )
  if (dirty.xp !== 0) fail('import: xp should fall back to 0')
  if (!Array.isArray(dirty.gameHistory) || dirty.gameHistory.length !== 0) fail('import: gameHistory should be []')
  if (!Array.isArray(dirty.completedLessons)) fail('import: completedLessons should be []')
  if (!Array.isArray(dirty.badges)) fail('import: badges should be []')
  if (!Array.isArray(dirty.solvedChallenges) || dirty.solvedChallenges.length !== 0) {
    fail('import: solvedChallenges should be []')
  }
  if (dirty.questionStats.q2?.correct !== 2) fail('import: correct must not exceed attempts')
  if (dirty.lessonBookmarks.a !== undefined) fail('import: non-numeric bookmark kept')
  if (dirty.settings.theme === 'neon') fail('import: invalid theme kept')
  if (dirty.settings.reducedMotion !== false) fail('import: invalid boolean kept')
  let threw = false
  try {
    parseImportedProgress('{"version":2}')
  } catch {
    threw = true
  }
  if (!threw) fail('import: wrong version should throw')
  threw = false
  try {
    parseImportedProgress('bukan json')
  } catch {
    threw = true
  }
  if (!threw) fail('import: invalid JSON should throw')
  ok('progress import is sanitized and validated')
}


if (errors > 0) {
  console.error(`\n${errors} problem(s) found`)
  process.exit(1)
}
console.log('\nAll content checks passed.')
