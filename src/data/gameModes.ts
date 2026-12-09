import type { GameModeId } from '../types'

export interface GameModeMeta {
  id: GameModeId
  name: string
  tagline: string
  description: string
  icon: string
  accent: 'brand' | 'mint' | 'sun' | 'berry'
  kind: 'quiz' | 'puzzle' | 'memory' | 'daily' | 'survival' | 'boss'
  howTo: string
}

export const GAME_MODES: GameModeMeta[] = [
  {
    id: 'brain-quiz',
    name: 'Brain Quiz',
    tagline: 'Uji pengetahuan Python',
    description: 'Soal pilihan ganda, benar/salah, pilih semua, dan isi bagian kosong dengan penjelasan langsung.',
    icon: 'brain',
    accent: 'brand',
    kind: 'quiz',
    howTo: 'Jawab 8 soal campuran. Setiap jawaban langsung diberi penjelasan.',
  },
  {
    id: 'predict-output',
    name: 'Predict the Output',
    tagline: 'Tebak hasil sebelum dijalankan',
    description: 'Baca potongan kode, prediksi output-nya, lalu lihat eksekusi langkah demi langkah.',
    icon: 'terminal',
    accent: 'mint',
    kind: 'quiz',
    howTo: 'Tebak output dari 8 potongan kode. Urutan kesulitan naik pelan-pelan.',
  },
  {
    id: 'bug-hunter',
    name: 'Bug Hunter',
    tagline: 'Jadi detektif bug',
    description: 'Kode yang rusak menunggu kamu: temukan penyebabnya dan pilih perbaikan yang benar.',
    icon: 'bug',
    accent: 'berry',
    kind: 'quiz',
    howTo: 'Identifikasi bug pada 8 potongan kode dan pilih perbaikannya.',
  },
  {
    id: 'code-puzzle',
    name: 'Code Puzzle',
    tagline: 'Susun blok jadi program',
    description: 'Acak balik blok kode yang berantakan menjadi program yang berjalan benar.',
    icon: 'puzzle',
    accent: 'sun',
    kind: 'puzzle',
    howTo: 'Seret (atau ketuk) blok ke area jawaban sesuai urutan yang logis.',
  },
  {
    id: 'code-completion',
    name: 'Code Completion',
    tagline: 'Isi bagian yang hilang',
    description: 'Lengkapi kode: keyword, operator, kondisi, argumen, atau blok yang belum lengkap.',
    icon: 'code',
    accent: 'brand',
    kind: 'quiz',
    howTo: 'Pilih potongan kode yang tepat untuk mengisi bagian kosong.',
  },
  {
    id: 'logic-lab',
    name: 'Logic Lab',
    tagline: 'Latih otak & computational thinking',
    description: 'Pola angka, penalaran logis, dekomposisi masalah, dan cara berpikir algoritma.',
    icon: 'lightbulb',
    accent: 'sun',
    kind: 'quiz',
    howTo: 'Selesaikan 8 tantangan logika yang terhubung ke konsep programming.',
  },
  {
    id: 'memory-match',
    name: 'Memory Match',
    tagline: 'Cocokkan konsep & makna',
    description: 'Balik kartu dan pasangkan fungsi dengan kegunaannya, kode dengan output, istilah dengan definisi.',
    icon: 'layers',
    accent: 'mint',
    kind: 'memory',
    howTo: 'Cari pasangan tersembunyi. Semakin sedikit langkah, semakin baik.',
  },
  {
    id: 'daily-challenge',
    name: 'Daily Challenge',
    tagline: '7 soal baru setiap hari',
    description: 'Campuran soal dari semua topik yang sama untuk semua orang pada hari yang sama.',
    icon: 'calendar',
    accent: 'brand',
    kind: 'daily',
    howTo: 'Selesaikan set harian sekali. Datang lagi besok untuk set baru.',
  },
  {
    id: 'survival',
    name: 'Survival Mode',
    tagline: 'Bertahan selama mungkin',
    description: 'Soal terus datang dengan kesulitan naik. Tiga nyawa, lalu mulai lagi. Tanpa kehilangan progres.',
    icon: 'heart',
    accent: 'berry',
    kind: 'survival',
    howTo: 'Jawab benar untuk lanjut. Salah mengurangi satu nyawa.',
  },
  {
    id: 'boss-battle',
    name: 'Boss Battle',
    tagline: 'Kalahkan penjaga dunia',
    description: 'Rangkaian tantangan melawan boss dengan health bar. Kalah? Ulangi tanpa kehilangan progres.',
    icon: 'swords',
    accent: 'sun',
    kind: 'boss',
    howTo: 'Pilih boss, lalu kalahkan setiap stage dengan jawaban benar.',
  },
]

export function gameModeById(id: string): GameModeMeta | undefined {
  return GAME_MODES.find((m) => m.id === id)
}
