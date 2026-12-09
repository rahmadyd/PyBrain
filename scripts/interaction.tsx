import React from 'react'
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
})

const g = globalThis as Record<string, unknown>
function setGlobal(name: string, value: unknown) {
  Object.defineProperty(g, name, { value, configurable: true, writable: true })
}
setGlobal('window', dom.window)
setGlobal('document', dom.window.document)
setGlobal('navigator', dom.window.navigator)
setGlobal('localStorage', dom.window.localStorage)
setGlobal('HTMLElement', dom.window.HTMLElement)
setGlobal('Node', dom.window.Node)
setGlobal('Event', dom.window.Event)
setGlobal('MouseEvent', dom.window.MouseEvent)
setGlobal('getComputedStyle', dom.window.getComputedStyle)
setGlobal('requestAnimationFrame', dom.window.requestAnimationFrame.bind(dom.window))
setGlobal('cancelAnimationFrame', dom.window.cancelAnimationFrame.bind(dom.window))
setGlobal('IS_REACT_ACT_ENVIRONMENT', true)
for (const name of [
  'Element',
  'SVGElement',
  'HTMLDivElement',
  'HTMLInputElement',
  'HTMLButtonElement',
  'DocumentFragment',
  'MutationObserver',
  'CustomEvent',
  'KeyboardEvent',
  'FocusEvent',
  'PointerEvent',
]) {
  const value = (dom.window as unknown as Record<string, unknown>)[name]
  if (value !== undefined) setGlobal(name, value)
}

const { render, screen, fireEvent, cleanup } = await import('@testing-library/react')
const { MemoryRouter } = await import('react-router-dom')
const { ProgressProvider } = await import('../src/context/ProgressContext')
const { QuestionCard } = await import('../src/components/games/QuestionCard')
const { QuestionGame } = await import('../src/components/games/QuestionGame')
const { QUESTIONS } = await import('../src/data/questions')

let failures = 0
function check(name: string, condition: boolean) {
  if (condition) console.log(`  ✓ ${name}`)
  else {
    failures++
    console.error(`  ✗ ${name}`)
  }
}

function wrap(ui: React.ReactNode) {
  return render(
    <ProgressProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </ProgressProvider>,
  )
}

// 1. Single choice: correct answer shows explanation
{
  const q = QUESTIONS.find((x) => x.id === 'bq-01')!
  wrap(<QuestionCard question={q} index={0} total={1} onAnswered={() => {}} onNext={() => {}} />)
  fireEvent.click(screen.getByText('float'))
  check('single choice shows correct feedback', screen.getByText('Tepat sekali!') !== null)
  check('single choice shows explanation', screen.getByText(/3.14 memiliki bagian desimal/).textContent!.length > 0)
  cleanup()
}

// 2. Single choice: wrong answer shows option explanation + main explanation
{
  const q = QUESTIONS.find((x) => x.id === 'bq-01')!
  wrap(<QuestionCard question={q} index={0} total={1} onAnswered={() => {}} onNext={() => {}} />)
  fireEvent.click(screen.getByText('int'))
  check('wrong answer shows "Belum tepat"', screen.getByText('Belum tepat') !== null)
  check('wrong answer shows per-option explanation', screen.getByText(/int adalah bilangan bulat/).textContent!.length > 0)
  cleanup()
}

// 3. Multiple select
{
  const q = QUESTIONS.find((x) => x.id === 'bq-05')!
  wrap(<QuestionCard question={q} index={0} total={1} onAnswered={() => {}} onNext={() => {}} />)
  fireEvent.click(screen.getByText('tuple'))
  fireEvent.click(screen.getByText('string'))
  fireEvent.click(screen.getByText('Periksa Jawaban'))
  check('multiple select correct', screen.getByText('Tepat sekali!') !== null)
  cleanup()
}

// 4. Fill blank
{
  const q = QUESTIONS.find((x) => x.id === 'bq-06')!
  wrap(<QuestionCard question={q} index={0} total={1} onAnswered={() => {}} onNext={() => {}} />)
  fireEvent.change(screen.getByPlaceholderText('Tulis jawaban di sini...'), { target: { value: '  DEF ' } })
  fireEvent.click(screen.getByText('Periksa Jawaban'))
  check('fill blank normalizes case/space', screen.getByText('Tepat sekali!') !== null)
  cleanup()
}

// 4b. Fill blank wrong answer reveals the accepted answer
{
  const q = QUESTIONS.find((x) => x.id === 'bq-06')!
  wrap(<QuestionCard question={q} index={0} total={1} onAnswered={() => {}} onNext={() => {}} />)
  fireEvent.change(screen.getByPlaceholderText('Tulis jawaban di sini...'), { target: { value: 'lambda' } })
  fireEvent.click(screen.getByText('Periksa Jawaban'))
  check('wrong fill answer shows accepted answer', screen.getByText(/Jawaban yang diterima:/) !== null)
  cleanup()
}

// 5. Full one-question game: results screen + progress persisted
{
  const q = QUESTIONS.find((x) => x.id === 'bq-01')!
  window.localStorage.clear()
  wrap(<QuestionGame mode="brain-quiz" title="Tes" questions={[q]} />)
  fireEvent.click(screen.getByText('float'))
  fireEvent.click(screen.getByText(/Lihat Hasil/))
  check('results screen appears', screen.getByText('Luar biasa!') !== null)
  const saved = JSON.parse(window.localStorage.getItem('python-quest-progress-v1') ?? '{}')
  check('progress persisted with xp', (saved.xp ?? 0) > 0)
  check('game history recorded', (saved.gameHistory ?? []).length === 1)
  cleanup()
}

// 6. Wrong answer still lets the user continue and finish
{
  const q = QUESTIONS.find((x) => x.id === 'po-01')!
  wrap(<QuestionGame mode="predict-output" title="Tes2" questions={[q]} />)
  fireEvent.click(screen.getByText('4'))
  check('wrong answer shows feedback', screen.getByText('Belum tepat') !== null)
  fireEvent.click(screen.getByText(/Lihat Hasil/))
  check('results screen after wrong answer', screen.getByText('Awal yang baik!') !== null)
  cleanup()
}

// 7. Code puzzle: add block, reset
{
  const { CodePuzzleGame } = await import('../src/components/games/CodePuzzleGame')
  const { container } = wrap(<CodePuzzleGame />)
  const poolButtons = container.querySelectorAll('button[draggable="true"]')
  check('code puzzle renders draggable blocks', poolButtons.length >= 3)
  fireEvent.click(poolButtons[0])
  check('block moves into answer area', screen.getByText(/Susunanmu \(1\)/) !== null)
  fireEvent.click(screen.getByText('Acak Ulang'))
  check('reset returns blocks to pool', screen.getByText(/Susunanmu \(0\)/) !== null)
  cleanup()
}

// 8. Memory match: flipping two cards counts a move
{
  const { MemoryMatchGame } = await import('../src/components/games/MemoryMatchGame')
  wrap(<MemoryMatchGame />)
  const cards = screen.getAllByRole('button', { name: 'Kartu tertutup' })
  check('memory match deals cards', cards.length === 12)
  fireEvent.click(cards[0])
  fireEvent.click(cards[1])
  check('memory match counts a move', screen.getByText(/1 langkah/) !== null)
  cleanup()
}

// 9. Boss battle: selecting a boss starts the battle UI
{
  const { BossBattleGame } = await import('../src/components/games/BossBattleGame')
  wrap(<BossBattleGame />)
  fireEvent.click(screen.getByText('Variable Guardian'))
  check('boss battle starts with HP bar', screen.getByText('HP Boss') !== null)
  cleanup()
}

// 10. Survival: three wrong answers end the run
{
  const pool = ['bq-01', 'po-02', 'bq-11', 'po-03']
    .map((id) => QUESTIONS.find((q) => q.id === id)!)
    .filter(Boolean)
  wrap(<QuestionGame mode="brain-quiz" title="Survival" questions={pool} survival />)
  for (const wrong of ['int', '10', 'Salah']) {
    fireEvent.click(screen.getByText(wrong))
    fireEvent.click(screen.getByText(/Lanjut/))
  }
  check('survival ends after three wrong answers', screen.getByText('Awal yang baik!') !== null)
  cleanup()
}

// 11. Settings switches on the Progress page are functional and persisted
{
  const { ProgressPage } = await import('../src/pages/ProgressPage')
  window.localStorage.clear()
  wrap(<ProgressPage />)
  const switches = screen.getAllByRole('switch')
  check('progress page renders all setting switches', switches.length === 4)

  fireEvent.click(switches[0])
  check('theme switch turns on', screen.getAllByRole('switch')[0].getAttribute('aria-checked') === 'true')
  check('theme applied to document', document.documentElement.classList.contains('dark'))

  fireEvent.click(screen.getAllByRole('switch')[1])
  check('reduced motion switch turns on', screen.getAllByRole('switch')[1].getAttribute('aria-checked') === 'true')
  check('reduced motion class applied', document.documentElement.classList.contains('reduce-motion'))

  fireEvent.click(screen.getAllByRole('switch')[2])
  check('focus mode class applied', document.documentElement.classList.contains('low-distraction'))

  fireEvent.click(screen.getAllByRole('switch')[3])
  const saved = JSON.parse(window.localStorage.getItem('python-quest-progress-v1') ?? '{}')
  check('timer setting persisted', saved.settings?.timerEnabled === true)
  check('theme persisted', saved.settings?.theme === 'dark')
  cleanup()
  document.documentElement.className = ''
}

if (failures > 0) {
  console.error(`\n${failures} interaction test(s) failed`)
  process.exit(1)
}
console.log('\nAll interaction tests passed.')
