export function normalizeOutput(value: string): string {
  return value
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/, ''))
    .join('\n')
    .replace(/\n+$/, '')
}

export interface JudgeEvaluation {
  passed: boolean
  expected: string
  actual: string
  error?: string
}

export function evaluateJudgeCase(stdout: string, expected: string, error?: string): JudgeEvaluation {
  const actual = normalizeOutput(stdout)
  const normalizedExpected = normalizeOutput(expected)
  return {
    passed: !error && actual === normalizedExpected,
    expected: normalizedExpected,
    actual,
    error,
  }
}
