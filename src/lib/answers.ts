import type { Question } from '../types'

export function acceptedAnswers(question: Question): string[] {
  return (Array.isArray(question.correct) ? question.correct : [question.correct]).map(String)
}

export function normalizeAnswer(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, ' ')
}

export function isAnswerCorrect(question: Question, selectedIds: string[], text = ''): boolean {
  if (question.type === 'multiple-select') {
    const expected = acceptedAnswers(question)
    return (
      selectedIds.length === expected.length && expected.every((id) => selectedIds.includes(id))
    )
  }
  if (question.type === 'fill-blank') {
    const accepted = acceptedAnswers(question).map(normalizeAnswer)
    return accepted.includes(normalizeAnswer(text))
  }
  return selectedIds.length === 1 && selectedIds[0] === String(question.correct)
}
