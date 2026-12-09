const TITLES = [
  'Pemula Penasaran',
  'Penjelajah Variabel',
  'Pemburu Bug',
  'Perakit Logika',
  'Arsitek Fungsi',
  'Penjinak Struktur Data',
  'Magang OOP',
  'Pemecah Masalah',
  'Kandidat AI Engineer',
  'Legenda Python Quest',
]

export interface LevelInfo {
  level: number
  title: string
  xpIntoLevel: number
  xpForNext: number
  progress: number
  totalXp: number
}

export function levelInfo(xp: number): LevelInfo {
  let level = 1
  let accumulated = 0
  let need = 100
  while (xp >= accumulated + need) {
    accumulated += need
    level += 1
    need = 100 + (level - 1) * 50
  }
  return {
    level,
    title: TITLES[Math.min(level - 1, TITLES.length - 1)],
    xpIntoLevel: xp - accumulated,
    xpForNext: need,
    progress: Math.min(1, (xp - accumulated) / need),
    totalXp: xp,
  }
}

export const XP_REWARDS = {
  correctAnswer: 10,
  lessonComplete: 40,
  practiceCorrect: 5,
  gameComplete: 20,
  badge: 25,
} as const
