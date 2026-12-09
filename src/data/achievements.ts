import type { ProgressState } from '../types'
import { levelInfo } from '../lib/levels'

export interface BadgeDefinition {
  id: string
  name: string
  description: string
  icon: string
  accent: 'brand' | 'mint' | 'sun' | 'berry'
  check: (progress: ProgressState) => boolean
}

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first-steps',
    name: 'Langkah Pertama',
    description: 'Selesaikan satu pelajaran atau satu game pertamamu.',
    icon: 'footprints',
    accent: 'mint',
    check: (p) => p.completedLessons.length >= 1 || p.gameHistory.length >= 1,
  },
  {
    id: 'variable-explorer',
    name: 'Penjelajah Variabel',
    description: 'Selesaikan pelajaran Variabel dan Tipe Data.',
    icon: 'box',
    accent: 'brand',
    check: (p) => p.completedLessons.includes('variables'),
  },
  {
    id: 'loop-master',
    name: 'Master Loop',
    description: 'Jawab 5 soal perulangan dengan benar.',
    icon: 'repeat',
    accent: 'sun',
    check: (p) => (p.topicStats['Perulangan']?.correct ?? 0) >= 5,
  },
  {
    id: 'bug-detective',
    name: 'Detektif Bug',
    description: 'Mainkan Bug Hunter minimal satu kali.',
    icon: 'bug',
    accent: 'berry',
    check: (p) => p.gameHistory.some((g) => g.mode === 'bug-hunter'),
  },
  {
    id: 'function-builder',
    name: 'Perakit Fungsi',
    description: 'Selesaikan pelajaran Fungsi.',
    icon: 'wrench',
    accent: 'mint',
    check: (p) => p.completedLessons.includes('functions'),
  },
  {
    id: 'data-structure-explorer',
    name: 'Penjelajah Struktur Data',
    description: 'Selesaikan 3 pelajaran di Dunia 2.',
    icon: 'layers',
    accent: 'brand',
    check: (p) =>
      ['lists', 'tuples-sets', 'dictionaries'].filter((id) => p.completedLessons.includes(id)).length >= 3,
  },
  {
    id: 'oop-apprentice',
    name: 'Magang OOP',
    description: 'Selesaikan pelajaran Class & Object.',
    icon: 'boxes',
    accent: 'berry',
    check: (p) => p.completedLessons.includes('classes-objects'),
  },
  {
    id: 'problem-solver',
    name: 'Pemecah Masalah',
    description: 'Selesaikan 10 sesi game.',
    icon: 'puzzle',
    accent: 'sun',
    check: (p) => p.gameHistory.length >= 10,
  },
  {
    id: 'perfect-run',
    name: 'Sempurna',
    description: 'Dapatkan skor 100% pada game dengan minimal 5 soal.',
    icon: 'trophy',
    accent: 'sun',
    check: (p) => p.gameHistory.some((g) => g.total >= 5 && g.score === g.total),
  },
  {
    id: 'level-5',
    name: 'Naik Level 5',
    description: 'Capai level 5.',
    icon: 'star',
    accent: 'brand',
    check: (p) => levelInfo(p.xp).level >= 5,
  },
  {
    id: 'quiz-whiz',
    name: 'Kuis Cerdas',
    description: 'Kumpulkan 25 jawaban benar.',
    icon: 'brain',
    accent: 'mint',
    check: (p) =>
      Object.values(p.questionStats).reduce((sum, q) => sum + q.correct, 0) >= 25,
  },
  {
    id: 'daily-streak',
    name: 'Konsisten',
    description: 'Selesaikan 3 Daily Challenge.',
    icon: 'flame',
    accent: 'berry',
    check: (p) => Object.values(p.dailyChallenges).filter((d) => d.completed).length >= 3,
  },
  {
    id: 'judge-rookie',
    name: 'Judge Rookie',
    description: 'Selesaikan 3 soal Mini Judge (semua test lulus).',
    icon: 'gavel',
    accent: 'mint',
    check: (p) => p.solvedChallenges.length >= 3,
  },
]

export function badgeById(id: string): BadgeDefinition | undefined {
  return BADGES.find((b) => b.id === id)
}
