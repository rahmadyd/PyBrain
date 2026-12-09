export interface JudgeTest {
  input: string
  expected: string
  hidden?: boolean
}

export interface JudgeProblem {
  id: string
  title: string
  difficulty: 'beginner' | 'intermediate'
  topics: string[]
  statement: string
  inputFormat: string
  outputFormat: string
  constraints: string[]
  starterCode: string
  hints: string[]
  explanation: string
  tests: JudgeTest[]
}

export const JUDGE_PROBLEMS: JudgeProblem[] = [
  {
    id: 'judge-sum',
    title: 'Jumlah Dua Angka',
    difficulty: 'beginner',
    topics: ['input', 'operator'],
    statement:
      'Diberikan dua bilangan bulat pada satu baris. Cetak hasil penjumlahan keduanya.',
    inputFormat: 'Satu baris berisi dua bilangan bulat a dan b, dipisahkan spasi.',
    outputFormat: 'Satu bilangan bulat: a + b.',
    constraints: ['-1000 ≤ a, b ≤ 1000'],
    starterCode: `# Dua angka diberikan pada satu baris.
a, b = map(int, input().split())

# TODO: cetak hasil penjumlahan a dan b
`,
    hints: [
      'input().split() memecah satu baris menjadi potongan teks.',
      'map(int, ...) mengubah setiap potongan menjadi bilangan bulat.',
      'Setelah a dan b berisi angka, gunakan print(a + b).',
    ],
    explanation:
      'Baca baris dengan input(), pecah dengan split(), konversi ke int, lalu cetak hasil penjumlahannya.',
    tests: [
      { input: '2 3', expected: '5' },
      { input: '10 20', expected: '30', hidden: true },
      { input: '-5 8', expected: '3', hidden: true },
      { input: '0 0', expected: '0', hidden: true },
    ],
  },
  {
    id: 'judge-even',
    title: 'Hitung Bilangan Genap',
    difficulty: 'beginner',
    topics: ['loop', 'kondisi', 'list'],
    statement:
      'Baris pertama berisi N, banyaknya bilangan. Baris kedua berisi N bilangan bulat. Hitung dan cetak berapa banyak bilangan yang genap.',
    inputFormat: 'Baris 1: N. Baris 2: N bilangan bulat dipisahkan spasi.',
    outputFormat: 'Satu bilangan bulat: banyaknya bilangan genap.',
    constraints: ['1 ≤ N ≤ 1000', 'Setiap bilangan antara -1000 dan 1000'],
    starterCode: `n = int(input())
angka = list(map(int, input().split()))

# TODO: hitung berapa angka yang genap, lalu cetak hasilnya
`,
    hints: [
      'Sebuah bilangan genap jika sisa baginya 0: n % 2 == 0.',
      'Kamu bisa memakai loop dengan penghitung, atau len([x for x in angka if x % 2 == 0]).',
      'Ingat: 0 juga bilangan genap.',
    ],
    explanation:
      'Filter setiap elemen dengan kondisi x % 2 == 0 lalu hitung hasilnya. Bisa dengan loop dan counter, atau list comprehension + len().',
    tests: [
      { input: '5\n1 2 3 4 6', expected: '3' },
      { input: '3\n1 3 5', expected: '0', hidden: true },
      { input: '1\n8', expected: '1', hidden: true },
      { input: '4\n-2 -3 0 7', expected: '2', hidden: true },
    ],
  },
  {
    id: 'judge-reverse',
    title: 'Balik Kata',
    difficulty: 'beginner',
    topics: ['string', 'slicing'],
    statement:
      'Diberikan satu baris teks tanpa spasi. Cetak teks tersebut dalam urutan terbalik.',
    inputFormat: 'Satu baris teks tanpa spasi.',
    outputFormat: 'Teks yang sama, dibalik.',
    constraints: ['1 ≤ panjang teks ≤ 1000'],
    starterCode: `kata = input()

# TODO: cetak kata dalam urutan terbalik
`,
    hints: [
      'Slicing dengan langkah -1 membalik urutan: kata[::-1].',
      'Alternatif: "".join(reversed(kata)).',
    ],
    explanation:
      'String di Python bisa di-slice. kata[::-1] berarti mulai dari awal sampai akhir dengan langkah -1, sehingga urutannya terbalik.',
    tests: [
      { input: 'python', expected: 'nohtyp' },
      { input: 'Ayu', expected: 'uyA', hidden: true },
      { input: 'a', expected: 'a', hidden: true },
      { input: 'madam', expected: 'madam', hidden: true },
    ],
  },
  {
    id: 'judge-max',
    title: 'Nilai Terbesar',
    difficulty: 'beginner',
    topics: ['list', 'loop'],
    statement:
      'Baris pertama berisi N, baris kedua berisi N bilangan bulat. Cetak nilai terbesar di antara bilangan tersebut.',
    inputFormat: 'Baris 1: N. Baris 2: N bilangan bulat dipisahkan spasi.',
    outputFormat: 'Satu bilangan bulat: nilai terbesar.',
    constraints: ['1 ≤ N ≤ 1000', '-1.000.000 ≤ nilai ≤ 1.000.000'],
    starterCode: `n = int(input())
angka = list(map(int, input().split()))

# TODO: cetak nilai terbesar
`,
    hints: [
      'Fungsi bawaan max(angka) langsung mengembalikan nilai terbesar.',
      'Kalau ingin manual: simpan nilai pertama, lalu bandingkan dengan setiap elemen berikutnya.',
      'Perhatikan angka negatif: jangan mulai pembanding dari 0.',
    ],
    explanation:
      'max() menyelesaikan ini dalam satu baris. Versi manual menginisialisasi terbesar = angka[0] lalu memperbarui jika menemukan yang lebih besar.',
    tests: [
      { input: '4\n3 9 2 7', expected: '9' },
      { input: '1\n42', expected: '42', hidden: true },
      { input: '5\n-10 -3 -7 -1 -9', expected: '-1', hidden: true },
      { input: '3\n5 5 5', expected: '5', hidden: true },
    ],
  },
  {
    id: 'judge-fizzbuzz',
    title: 'FizzBuzz Mini',
    difficulty: 'intermediate',
    topics: ['loop', 'kondisi', 'modulo'],
    statement:
      'Diberikan N. Untuk setiap angka dari 1 sampai N, cetak satu baris: "Fizz" jika kelipatan 3, "Buzz" jika kelipatan 5, "FizzBuzz" jika kelipatan 15, selain itu cetak angkanya.',
    inputFormat: 'Satu baris berisi N.',
    outputFormat: 'N baris output, satu untuk setiap angka 1..N.',
    constraints: ['1 ≤ N ≤ 100'],
    starterCode: `n = int(input())

for i in range(1, n + 1):
    # TODO: tentukan apa yang dicetak untuk i
    pass
`,
    hints: [
      'Periksa kelipatan 15 lebih dulu, baru 3, lalu 5. Mengapa urutannya penting?',
      'Gunakan if i % 15 == 0, elif i % 3 == 0, elif i % 5 == 0, else.',
      'Jangan lupa else untuk mencetak angkanya.',
    ],
    explanation:
      'Kelipatan 15 juga kelipatan 3 dan 5, jadi harus dicek paling awal. Urutan kondisi dari yang paling spesifik ke paling umum.',
    tests: [
      {
        input: '5',
        expected: '1\n2\nFizz\n4\nBuzz',
      },
      { input: '3', expected: '1\n2\nFizz', hidden: true },
      {
        input: '15',
        expected:
          '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
        hidden: true,
      },
      { input: '1', expected: '1', hidden: true },
    ],
  },
  {
    id: 'judge-sum-eof',
    title: 'Jumlahkan Sampai Habis',
    difficulty: 'intermediate',
    topics: ['input', 'EOF', 'list'],
    statement:
      'Baca semua bilangan bulat dari input sampai habis (bisa satu baris atau beberapa baris), lalu cetak jumlahnya.',
    inputFormat: 'Semua isi input, berisi bilangan bulat dipisahkan spasi atau baris baru. Bisa juga kosong.',
    outputFormat: 'Satu bilangan bulat: jumlah semua bilangan. Jika tidak ada input, cetak 0.',
    constraints: ['Jumlah angka tidak diketahui sebelumnya', 'Setiap angka antara -10^6 dan 10^6'],
    starterCode: `import sys

data = sys.stdin.read().split()

# TODO: ubah ke angka, jumlahkan, lalu cetak
`,
    hints: [
      'sys.stdin.read() membaca seluruh input sekaligus sampai EOF.',
      '.split() memecahnya menjadi token tanpa peduli spasi atau baris baru.',
      'map(int, data) lalu sum(...) menyelesaikan semuanya. Input kosong otomatis menghasilkan 0.',
    ],
    explanation:
      'Di soal nyata, jumlah baris input sering tidak diketahui. Membaca seluruh stdin lalu memproses tokennya lebih aman daripada memanggil input() berulang kali tanpa tahu batasnya.',
    tests: [
      { input: '1 2 3', expected: '6' },
      { input: '10\n20\n30', expected: '60', hidden: true },
      { input: '5 -2 10', expected: '13', hidden: true },
      { input: '', expected: '0', hidden: true },
    ],
  },
]

export function problemById(id: string): JudgeProblem | undefined {
  return JUDGE_PROBLEMS.find((p) => p.id === id)
}
