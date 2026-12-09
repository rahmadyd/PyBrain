import { spawnSync } from 'node:child_process'
import { JUDGE_PROBLEMS } from '../src/data/judgeProblems'
import { normalizeOutput } from '../src/lib/judge'

const SOLUTIONS: Record<string, string> = {
  'judge-sum': 'a, b = map(int, input().split())\nprint(a + b)',
  'judge-even':
    'n = int(input())\nangka = list(map(int, input().split()))\nprint(len([x for x in angka if x % 2 == 0]))',
  'judge-reverse': 'print(input()[::-1])',
  'judge-max': 'n = int(input())\nangka = list(map(int, input().split()))\nprint(max(angka))',
  'judge-fizzbuzz':
    'n = int(input())\nfor i in range(1, n + 1):\n    if i % 15 == 0:\n        print("FizzBuzz")\n    elif i % 3 == 0:\n        print("Fizz")\n    elif i % 5 == 0:\n        print("Buzz")\n    else:\n        print(i)',
  'judge-sum-eof': 'import sys\nprint(sum(map(int, sys.stdin.read().split())))',
}

const python = process.platform === 'win32' ? 'python' : 'python3'
let failures = 0

function execute(code: string, input: string): { stdout: string; error?: string } {
  const res = spawnSync(python, ['-c', code], { input, encoding: 'utf8', timeout: 10000 })
  if (res.error) return { stdout: '', error: String(res.error) }
  if (res.status !== 0) return { stdout: res.stdout ?? '', error: res.stderr ?? 'unknown error' }
  return { stdout: res.stdout ?? '' }
}

for (const problem of JUDGE_PROBLEMS) {
  const solution = SOLUTIONS[problem.id]
  if (!solution) {
    console.error(`  ✗ ${problem.id}: no reference solution`)
    failures++
    continue
  }
  for (const [i, test] of problem.tests.entries()) {
    const expected = normalizeOutput(test.expected)
    const run = execute(solution, test.input)
    if (run.error) {
      console.error(`  ✗ ${problem.id} test ${i + 1}: reference solution errored\n${run.error}`)
      failures++
    } else if (normalizeOutput(run.stdout) !== expected) {
      console.error(
        `  ✗ ${problem.id} test ${i + 1}: expected ${JSON.stringify(expected)} got ${JSON.stringify(normalizeOutput(run.stdout))}`,
      )
      failures++
    }
  }
  // The starter must not already solve the problem.
  const starterPassesAll = problem.tests.every((test) => {
    const run = execute(problem.starterCode, test.input)
    return !run.error && normalizeOutput(run.stdout) === normalizeOutput(test.expected)
  })
  if (starterPassesAll) {
    console.error(`  ✗ ${problem.id}: starter code already passes all tests`)
    failures++
  }
  console.log(`  ✓ ${problem.id}: ${problem.tests.length} tests verified with Python`)
}

if (failures > 0) {
  console.error(`\n${failures} judge problem check(s) failed`)
  process.exit(1)
}
console.log('\nAll judge problems verified with real Python execution.')
