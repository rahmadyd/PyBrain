import type { BossDefinition, CodePuzzle, MemoryPair } from '../types'

export const CODE_PUZZLES: CodePuzzle[] = [
  {
    id: 'cp-01',
    title: 'Hitung Total Belanja',
    topic: 'Variabel',
    difficulty: 'beginner',
    prompt: 'Susun blok kode agar menghitung total harga lalu menampilkannya.',
    blocks: ['print(total)', 'harga = 5000', 'total = harga * jumlah', 'jumlah = 3'],
    solution: ['harga = 5000', 'jumlah = 3', 'total = harga * jumlah', 'print(total)'],
    explanation:
      'Variabel harus diberi nilai sebelum dipakai. harga dan jumlah dibuat dulu, lalu total dihitung dari keduanya, terakhir dicetak.',
  },
  {
    id: 'cp-02',
    title: 'Cek Kelulusan',
    topic: 'Kondisi',
    difficulty: 'beginner',
    prompt: 'Susun percabangan: cetak Lulus jika nilai minimal 75, selain itu Remedial.',
    blocks: ['    print("Lulus")', 'nilai = 80', 'else:', 'if nilai >= 75:', '    print("Remedial")'],
    solution: ['nilai = 80', 'if nilai >= 75:', '    print("Lulus")', 'else:', '    print("Remedial")'],
    explanation:
      'Kondisi if memakai >= agar 75 ikut lulus. Blok di bawah if dan else harus diindentasi. else berpasangan dengan if terdekat.',
  },
  {
    id: 'cp-03',
    title: 'Jumlahkan 1 sampai 3',
    topic: 'Perulangan',
    difficulty: 'beginner',
    prompt: 'Susun loop yang menjumlahkan 1 + 2 + 3.',
    blocks: ['print(total)', 'for i in range(1, 4):', 'total = 0', '    total += i'],
    solution: ['total = 0', 'for i in range(1, 4):', '    total += i', 'print(total)'],
    explanation:
      'range(1, 4) menghasilkan 1, 2, 3. total dimulai 0, ditambah setiap iterasi, lalu dicetak setelah loop selesai.',
  },
  {
    id: 'cp-04',
    title: 'Fungsi Luas Persegi Panjang',
    topic: 'Fungsi',
    difficulty: 'intermediate',
    prompt: 'Susun fungsi yang mengembalikan luas, lalu panggil dan cetak hasilnya.',
    blocks: ['print(luas(3, 4))', 'def luas(panjang, lebar):', '    return hasil', '    hasil = panjang * lebar'],
    solution: ['def luas(panjang, lebar):', '    hasil = panjang * lebar', '    return hasil', 'print(luas(3, 4))'],
    explanation:
      'Definisi fungsi harus lengkap sebelum dipanggil. return mengirim nilai kembali, baru kemudian hasilnya bisa dicetak.',
  },
  {
    id: 'cp-05',
    title: 'Kelola List Buah',
    topic: 'List',
    difficulty: 'beginner',
    prompt: 'Susun kode: buat list, tambahkan item, lalu cetak item pertama dan panjangnya.',
    blocks: ['print(len(buah))', 'buah = ["apel", "jeruk"]', 'print(buah[0])', 'buah.append("mangga")'],
    solution: ['buah = ["apel", "jeruk"]', 'buah.append("mangga")', 'print(buah[0])', 'print(len(buah))'],
    explanation:
      'List dibuat dulu, append menambah di akhir. buah[0] mengambil elemen pertama dan len menghitung jumlah elemen (3).',
  },
  {
    id: 'cp-06',
    title: 'Update Data Siswa',
    topic: 'Dictionary',
    difficulty: 'intermediate',
    prompt: 'Susun kode untuk membuat dictionary, mengubah umur, lalu mencetak nama dan kota dengan aman.',
    blocks: ['print(siswa.get("kota", "-"))', 'siswa = {"nama": "Budi", "umur": 17}', 'print(siswa["nama"])', 'siswa["umur"] = 18'],
    solution: ['siswa = {"nama": "Budi", "umur": 17}', 'siswa["umur"] = 18', 'print(siswa["nama"])', 'print(siswa.get("kota", "-"))'],
    explanation:
      'Dictionary dibuat lebih dulu, lalu nilainya diubah lewat kunci. get() dipakai untuk kunci yang mungkin tidak ada agar tidak KeyError.',
  },
  {
    id: 'cp-07',
    title: 'Class Siswa',
    topic: 'OOP',
    difficulty: 'advanced',
    prompt: 'Susun class dengan constructor, lalu buat object dan cetak atributnya.',
    blocks: ['print(s.nama)', 'class Siswa:', '        self.nama = nama', '    def __init__(self, nama):', 's = Siswa("Ayu")'],
    solution: ['class Siswa:', '    def __init__(self, nama):', '        self.nama = nama', 's = Siswa("Ayu")', 'print(s.nama)'],
    explanation:
      'Method __init__ ada di dalam class dan diindentasi. Setelah class didefinisikan, object dibuat, baru atributnya bisa diakses.',
  },
  {
    id: 'cp-08',
    title: 'Hitung Mundur',
    topic: 'Perulangan',
    difficulty: 'beginner',
    prompt: 'Susun while loop yang mencetak 3, 2, 1 lalu "Selesai".',
    blocks: ['    n -= 1', 'print("Selesai")', 'n = 3', 'while n > 0:', '    print(n)'],
    solution: ['n = 3', 'while n > 0:', '    print(n)', '    n -= 1', 'print("Selesai")'],
    explanation:
      'Tanpa n -= 1 loop tidak akan berhenti. print("Selesai") berada di luar loop (tanpa indentasi) sehingga jalan sekali di akhir.',
  },
  {
    id: 'cp-09',
    title: 'Tangkap Error',
    topic: 'Exception',
    difficulty: 'intermediate',
    prompt: 'Susun try/except untuk menangani konversi yang gagal.',
    blocks: ['except ValueError:', 'try:', '    print("Bukan angka")', '    angka = int("abc")'],
    solution: ['try:', '    angka = int("abc")', 'except ValueError:', '    print("Bukan angka")'],
    explanation:
      'Kode berisiko ditaruh di blok try. Jika int("abc") gagal, Python melempar ValueError dan blok except dijalankan alih-alih menghentikan program.',
  },
  {
    id: 'cp-10',
    title: 'Cek Bilangan Genap',
    topic: 'Kondisi',
    difficulty: 'beginner',
    prompt: 'Susun kode untuk mengecek apakah 7 genap atau ganjil.',
    blocks: ['    print("genap")', 'angka = 7', 'else:', 'if angka % 2 == 0:', '    print("ganjil")'],
    solution: ['angka = 7', 'if angka % 2 == 0:', '    print("genap")', 'else:', '    print("ganjil")'],
    explanation:
      'Modulo % 2 menghasilkan sisa pembagian. Jika sisa 0, bilangan genap; selain itu ganjil. else menangani semua kasus yang tidak lolos if.',
  },
]

export const MEMORY_PAIRS: MemoryPair[] = [
  { id: 'mp-01', a: 'len()', b: 'Menghitung panjang', category: 'Fungsi & Kegunaan' },
  { id: 'mp-02', a: 'append()', b: 'Menambah item di akhir list', category: 'Fungsi & Kegunaan' },
  { id: 'mp-03', a: 'range()', b: 'Membuat urutan angka', category: 'Fungsi & Kegunaan' },
  { id: 'mp-04', a: 'int()', b: 'Konversi ke bilangan bulat', category: 'Fungsi & Kegunaan' },
  { id: 'mp-05', a: 'print(2 ** 3)', b: '8', category: 'Kode & Output' },
  { id: 'mp-06', a: 'print(10 % 3)', b: '1', category: 'Kode & Output' },
  { id: 'mp-07', a: 'print(len("abc"))', b: '3', category: 'Kode & Output' },
  { id: 'mp-08', a: 'print(5 // 2)', b: '2', category: 'Kode & Output' },
  { id: 'mp-09', a: 'Variabel', b: 'Nama untuk sebuah nilai', category: 'Istilah & Definisi' },
  { id: 'mp-10', a: 'Loop', b: 'Mengulang kode', category: 'Istilah & Definisi' },
  { id: 'mp-11', a: 'Function', b: 'Blok kode bernama yang bisa dipanggil', category: 'Istilah & Definisi' },
  { id: 'mp-12', a: 'Dictionary', b: 'Kumpulan pasangan kunci-nilai', category: 'Istilah & Definisi' },
]

export const BOSSES: BossDefinition[] = [
  {
    id: 'boss-variable-guardian',
    name: 'Variable Guardian',
    title: 'Penjaga Gerbang Nilai',
    description: 'Menguji pemahaman variabel, tipe data, dan operator dasar.',
    emoji: '🛡️',
    topics: ['Variabel', 'Tipe Data', 'Operator', 'String'],
    stageCount: 4,
  },
  {
    id: 'boss-loop-guardian',
    name: 'Loop Guardian',
    title: 'Penjaga Putaran',
    description: 'Loop for, while, range, dan kapan perulangan berhenti.',
    emoji: '🌀',
    topics: ['Perulangan'],
    stageCount: 5,
  },
  {
    id: 'boss-bug-master',
    name: 'Bug Master',
    title: 'Raja Kesalahan',
    description: 'Syntax error, logika salah, dan kode yang perlu diperbaiki.',
    emoji: '🐛',
    topics: ['Dasar', 'Kondisi', 'Fungsi', 'Struktur Data'],
    stageCount: 5,
  },
  {
    id: 'boss-data-dragon',
    name: 'Data Structure Dragon',
    title: 'Naga Data',
    description: 'List, dictionary, indexing, dan mutasi data.',
    emoji: '🐉',
    topics: ['Struktur Data'],
    stageCount: 4,
  },
  {
    id: 'boss-oop-sentinel',
    name: 'OOP Sentinel',
    title: 'Penjaga Cetak Biru',
    description: 'Class, object, atribut, dan constructor.',
    emoji: '🤖',
    topics: ['OOP'],
    stageCount: 4,
  },
]
