import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import {
  Check,
  Copy,
  Loader2,
  Play,
  RotateCcw,
  Scale,
  Terminal,
  Trash2,
} from 'lucide-react'
import { PageHeader } from '../components/layout/AppShell'
import { useProgress } from '../context/ProgressContext'
import { usePythonRunner } from '../hooks/usePythonRunner'
import { Segmented } from '../components/ui/Extras'
import { JudgeProblemView } from '../components/playground/JudgeProblemView'
import { JudgeResults, type JudgeCaseResult } from '../components/playground/JudgeResults'
import { JUDGE_PROBLEMS, type JudgeProblem } from '../data/judgeProblems'
import { evaluateJudgeCase } from '../lib/judge'
import { cn } from '../lib/utils'

const SAMPLES = [
  {
    name: 'Variabel & Output',
    code: `nama = "Ayu"\numur = 20\nprint("Nama:", nama)\nprint(f"Umur: {umur} tahun")\nprint("Tahun depan:", umur + 1)\n`,
  },
  {
    name: 'Loop & Kondisi',
    code: `for angka in range(1, 6):\n    if angka % 2 == 0:\n        print(angka, "genap")\n    else:\n        print(angka, "ganjil")\n`,
  },
  {
    name: 'Fungsi',
    code: `def rata_rata(data):\n    if not data:\n        return 0\n    return sum(data) / len(data)\n\nnilai = [80, 90, 75, 100]\nprint("Rata-rata:", rata_rata(nilai))\n`,
  },
  {
    name: 'List & Dictionary',
    code: `buah = ["apel", "jeruk"]\nbuah.append("mangga")\n\nharga = {"apel": 5000, "jeruk": 7000, "mangga": 10000}\nfor item in buah:\n    print(item, "=", harga.get(item, 0))\n`,
  },
  {
    name: 'FizzBuzz',
    code: `for i in range(1, 16):\n    if i % 15 == 0:\n        print("FizzBuzz")\n    elif i % 3 == 0:\n        print("Fizz")\n    elif i % 5 == 0:\n        print("Buzz")\n    else:\n        print(i)\n`,
  },
  {
    name: 'Baca Input',
    code: `# Contoh membaca input dari stdin\nnama = input()\numur = int(input())\nprint(f"Halo {nama}, umurmu {umur}")\n`,
  },
  {
    name: 'Coba Error',
    code: `angka = "10"\n# Ini akan error karena teks + angka\nprint(angka + 5)\n`,
  },
]

type Mode = 'play' | 'judge'

function firstSampleInput(problem: JudgeProblem): string {
  return (problem.tests.find((t) => !t.hidden) ?? problem.tests[0])?.input ?? ''
}

export function PlaygroundPage() {
  const { progress, solveChallenge } = useProgress()
  const { run, phase, result, reset } = usePythonRunner()
  const location = useLocation()
  const incoming = (location.state as { code?: string } | null)?.code

  const [mode, setMode] = useState<Mode>('play')
  const [sampleIndex, setSampleIndex] = useState(incoming ? -1 : 0)
  const [playCode, setPlayCode] = useState(incoming ?? SAMPLES[0].code)
  const [playStdin, setPlayStdin] = useState('')
  const [copied, setCopied] = useState(false)

  const [problemId, setProblemId] = useState(JUDGE_PROBLEMS[0].id)
  const [judgeCode, setJudgeCode] = useState(JUDGE_PROBLEMS[0].starterCode)
  const [judgeStdin, setJudgeStdin] = useState(firstSampleInput(JUDGE_PROBLEMS[0]))
  const [judgeResults, setJudgeResults] = useState<JudgeCaseResult[] | null>(null)
  const [judgeSummary, setJudgeSummary] = useState<{ passed: number; total: number } | null>(null)
  const [judging, setJudging] = useState(false)
  const [justSolved, setJustSolved] = useState(false)

  const problem = JUDGE_PROBLEMS.find((p) => p.id === problemId) ?? JUDGE_PROBLEMS[0]
  const code = mode === 'play' ? playCode : judgeCode
  const stdin = mode === 'play' ? playStdin : judgeStdin
  const running = phase === 'loading' || phase === 'running'
  const busy = running || judging
  const solved = progress.solvedChallenges.includes(problem.id)
  const showJudgePanel = mode === 'judge' && (judging || judgeResults !== null)

  function setCode(value: string) {
    if (mode === 'play') setPlayCode(value)
    else setJudgeCode(value)
  }

  function setStdin(value: string) {
    if (mode === 'play') setPlayStdin(value)
    else setJudgeStdin(value)
  }

  async function handleRun() {
    if (busy) return
    if (mode === 'judge') {
      setJudgeResults(null)
      setJudgeSummary(null)
      setJustSolved(false)
    }
    await run(code, stdin)
  }

  async function handleRunTests() {
    if (busy) return
    setJudging(true)
    setJustSolved(false)
    setJudgeResults([])
    setJudgeSummary(null)
    const collected: JudgeCaseResult[] = []
    for (let i = 0; i < problem.tests.length; i++) {
      const test = problem.tests[i]
      const res = await run(judgeCode, test.input)
      const evaluation = evaluateJudgeCase(res.output, test.expected, res.error)
      collected.push({
        index: i,
        label: test.hidden ? 'Test tersembunyi' : 'Contoh',
        hidden: Boolean(test.hidden),
        input: test.input,
        expected: evaluation.expected,
        actual: evaluation.actual,
        error: res.error,
        passed: evaluation.passed,
      })
      setJudgeResults([...collected])
      if (res.error?.includes('15 detik')) break
    }
    setJudging(false)
    const summary = {
      passed: collected.filter((r) => r.passed).length,
      total: problem.tests.length,
    }
    setJudgeSummary(summary)
    if (summary.passed === summary.total) {
      setJustSolved(solveChallenge(problem.id, problem.title))
    }
  }

  function handleReset() {
    if (busy) return
    if (mode === 'play') {
      setPlayCode(sampleIndex >= 0 ? SAMPLES[sampleIndex].code : (incoming ?? SAMPLES[0].code))
      setPlayStdin('')
    } else {
      setJudgeCode(problem.starterCode)
      setJudgeStdin(firstSampleInput(problem))
    }
    reset()
  }

  function loadSample(i: number) {
    if (busy) return
    setSampleIndex(i)
    setPlayCode(SAMPLES[i].code)
    setPlayStdin('')
    reset()
  }

  function selectProblem(p: JudgeProblem) {
    if (busy) return
    setProblemId(p.id)
    setJudgeCode(p.starterCode)
    setJudgeStdin(firstSampleInput(p))
    setJudgeResults(null)
    setJudgeSummary(null)
    setJustSolved(false)
    reset()
  }

  function changeMode(next: Mode) {
    if (busy) return
    setMode(next)
    reset()
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault()
        void handleRun()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div>
      <PageHeader
        eyebrow="Laboratorium"
        title="Python Playground"
        description="Tulis dan jalankan Python sungguhan langsung di browser, lengkap dengan stdin dan Mini Judge untuk berlatih soal bergaya HackerRank."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={mode}
          onChange={changeMode}
          options={[
            { value: 'play', label: 'Playground' },
            { value: 'judge', label: 'Mini Judge' },
          ]}
        />
        <span className="chip">
          <Terminal size={11} /> stdin & test case didukung
        </span>
      </div>

      {mode === 'play' ? (
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {SAMPLES.map((s, i) => (
            <button
              key={s.name}
              type="button"
              onClick={() => loadSample(i)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-medium transition',
                i === sampleIndex && sampleIndex >= 0
                  ? 'border-brand-500/50 bg-brand-500/12 text-brand-600 dark:text-brand-300'
                  : 'border-line bg-surface text-muted hover:text-ink',
              )}
            >
              {s.name}
            </button>
          ))}
        </div>
      ) : (
        <div className="mb-4 space-y-3">
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {JUDGE_PROBLEMS.map((p) => {
              const done = progress.solvedChallenges.includes(p.id)
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectProblem(p)}
                  className={cn(
                    'flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                    p.id === problemId
                      ? 'border-brand-500/50 bg-brand-500/12 text-brand-600 dark:text-brand-300'
                      : 'border-line bg-surface text-muted hover:text-ink',
                  )}
                >
                  {done && <Check size={11} className="text-good" />}
                  {p.title}
                </button>
              )
            })}
          </div>
          <JudgeProblemView problem={problem} solved={solved} />
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">
              <span className="h-2 w-2 rounded-full bg-mint-500" />
              {mode === 'judge' ? 'solution.py' : 'main.py'}
            </span>
            <div className="flex items-center gap-1">
              <button type="button" onClick={copyCode} className="btn-ghost h-7 px-2 text-[11px]">
                {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Tersalin' : 'Salin'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={busy}
                className="btn-ghost h-7 px-2 text-[11px]"
              >
                <RotateCcw size={12} /> Reset
              </button>
            </div>
          </div>

          <div className="h-[320px] bg-[#1e1e1e]">
            <Editor
              height="100%"
              language="python"
              theme={progress.settings.theme === 'dark' ? 'vs-dark' : 'light'}
              value={code}
              onChange={(value) => setCode(value ?? '')}
              loading={
                <div className="flex h-full items-center justify-center gap-2 bg-surface text-xs text-muted">
                  <Loader2 size={14} className="animate-spin" /> Memuat editor...
                </div>
              }
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                lineHeight: 21,
                padding: { top: 12, bottom: 12 },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 4,
                fontFamily: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
                renderLineHighlight: 'line',
                smoothScrolling: true,
                wordWrap: 'on',
                readOnly: judging,
              }}
            />
          </div>

          <div className="border-t border-line px-3 py-2.5">
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="stdin-box" className="text-[11px] font-semibold text-muted">
                Input (stdin)
              </label>
              {mode === 'judge' && (
                <button
                  type="button"
                  onClick={() => setJudgeStdin(firstSampleInput(problem))}
                  className="text-[10px] font-medium text-brand-500 hover:underline dark:text-brand-300"
                >
                  Isi contoh
                </button>
              )}
            </div>
            <textarea
              id="stdin-box"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={3}
              spellCheck={false}
              placeholder="Input program di sini (dipakai oleh input() dan sys.stdin)..."
              className="w-full resize-y rounded-lg border border-line bg-bg px-2.5 py-2 font-mono text-xs outline-none placeholder:text-muted/60 focus:border-brand-500"
            />
            <p className="mt-1 text-[10px] text-muted">
              {mode === 'judge'
                ? 'Saat menguji, setiap test memakai input-nya sendiri. Kotak ini dipakai tombol Jalankan.'
                : 'Isi kotak ini lalu jalankan kode yang memakai input().'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2.5">
            <span className="hidden text-[11px] text-muted sm:block">
              <span className="kbd">Ctrl</span> + <span className="kbd">Enter</span> untuk menjalankan
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => reset()}
                disabled={busy}
                className="btn-ghost h-9 w-9 p-0"
                aria-label="Bersihkan output"
                title="Bersihkan output"
              >
                <Trash2 size={14} />
              </button>
              {mode === 'judge' && (
                <button
                  type="button"
                  onClick={handleRunTests}
                  disabled={busy}
                  className="btn-secondary h-9 px-3 text-xs"
                >
                  {judging ? <Loader2 size={13} className="animate-spin" /> : <Scale size={13} />}
                  Uji Semua Test
                </button>
              )}
              <button type="button" onClick={handleRun} disabled={busy} className="btn-primary h-9 px-4 text-xs">
                {running ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
                {phase === 'loading' ? 'Menyiapkan...' : phase === 'running' ? 'Menjalankan...' : 'Jalankan'}
              </button>
            </div>
          </div>
        </section>

        <section className="card flex min-h-[420px] flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">
              {showJudgePanel ? <Scale size={12} /> : <Terminal size={12} />}
              {showJudgePanel ? 'Mini Judge' : 'Output Console'}
            </span>
            {result?.ms !== undefined && !showJudgePanel && (
              <span className="text-[10px] text-muted">{result.ms} ms</span>
            )}
          </div>

          {showJudgePanel ? (
            <div className="flex-1 overflow-auto p-4">
              <JudgeResults
                results={judgeResults ?? []}
                total={problem.tests.length}
                judging={judging}
                summary={judgeSummary}
                justSolved={justSolved}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-auto bg-[#0b1020] p-4 font-mono text-[13px] leading-relaxed text-slate-300">
              {!result && !running && (
                <div className="text-slate-500">
                  <p className="text-mint-400">$ python main.py</p>
                  <p className="mt-2 text-xs leading-relaxed">
                    Tulis kode, isi stdin jika perlu, lalu tekan Jalankan.
                    <br />
                    Di tab Mini Judge, pilih soal dan uji kode terhadap test case.
                    <br />
                    Pertama kali butuh koneksi internet untuk mengunduh runtime Pyodide (~10 MB).
                  </p>
                </div>
              )}
              {running && (
                <p className="flex items-center gap-2 text-sun-400">
                  <Loader2 size={13} className="animate-spin" />
                  {phase === 'loading' ? 'Mengunduh & menyiapkan runtime Python...' : 'Menjalankan kode...'}
                </p>
              )}
              {result && (
                <div>
                  <p className="text-mint-400">$ python main.py</p>
                  {result.output && <pre className="mt-1 whitespace-pre-wrap">{result.output}</pre>}
                  {result.result && (
                    <p className="mt-1 text-brand-300">
                      <span className="text-slate-500">=&gt; </span>
                      {result.result}
                    </p>
                  )}
                  {result.error && (
                    <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-bad/30 bg-bad/10 p-2.5 text-red-300">
                      {result.error}
                    </pre>
                  )}
                  {!result.output && !result.result && !result.error && (
                    <p className="mt-1 text-slate-500">(program selesai tanpa output)</p>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-surface-2/50 p-3 text-xs leading-relaxed text-muted">
        <strong className="text-ink">Catatan:</strong> input() didukung lewat kotak stdin. Di Mini Judge,
        output dibandingkan per baris (spasi di akhir baris dan enter berlebih diabaikan). Eksekusi dibatasi
        15 detik untuk mencegah halaman macet.
      </div>
    </div>
  )
}
