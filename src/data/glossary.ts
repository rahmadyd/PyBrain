import type { GlossaryEntry } from '../types'

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Variabel',
    definition:
      'Nama yang menunjuk ke sebuah nilai yang disimpan di memori. Anggap sebagai kotak berlabel yang isinya bisa diganti.',
    example: 'umur = 20\nnama = "Ayu"',
    tags: ['dasar', 'variabel'],
  },
  {
    term: 'Tipe Data',
    definition:
      'Jenis nilai yang disimpan, misalnya teks (str), bilangan bulat (int), bilangan desimal (float), atau benar/salah (bool).',
    example: 'type(20)      # <class "int">\ntype("halo")  # <class "str">',
    tags: ['dasar', 'tipe data'],
  },
  {
    term: 'String',
    definition: 'Tipe data untuk teks, ditulis di antara tanda kutip tunggal atau ganda.',
    example: 'sapaan = "Halo, dunia!"',
    tags: ['dasar', 'string'],
  },
  {
    term: 'Integer',
    definition: 'Bilangan bulat tanpa titik desimal, bisa positif, negatif, atau nol.',
    example: 'skor = 100',
    tags: ['dasar', 'angka'],
  },
  {
    term: 'Float',
    definition: 'Bilangan yang memiliki bagian desimal.',
    example: 'berat = 62.5',
    tags: ['dasar', 'angka'],
  },
  {
    term: 'Boolean',
    definition: 'Nilai yang hanya bisa True atau False. Biasanya dihasilkan dari perbandingan.',
    example: 'lulus = 85 > 70   # True',
    tags: ['dasar', 'boolean'],
  },
  {
    term: 'List',
    definition:
      'Kumpulan nilai berurutan yang bisa diubah. Ditulis dengan tanda kurung siku dan dipisah koma.',
    example: 'buah = ["apel", "jeruk", "mangga"]',
    tags: ['struktur data', 'list'],
  },
  {
    term: 'Tuple',
    definition:
      'Kumpulan nilai berurutan yang tidak bisa diubah setelah dibuat. Cocok untuk data tetap.',
    example: 'koordinat = (10, 25)',
    tags: ['struktur data', 'tuple'],
  },
  {
    term: 'Set',
    definition:
      'Kumpulan nilai unik tanpa urutan. Berguna untuk menghapus duplikat dan operasi himpunan.',
    example: 'angka = {1, 2, 2, 3}   # {1, 2, 3}',
    tags: ['struktur data', 'set'],
  },
  {
    term: 'Dictionary',
    definition:
      'Kumpulan pasangan kunci-nilai. Setiap kunci unik dan dipakai untuk mengambil nilainya.',
    example: 'siswa = {"nama": "Budi", "umur": 17}',
    tags: ['struktur data', 'dictionary'],
  },
  {
    term: 'Indeks',
    definition:
      'Posisi sebuah elemen dalam urutan. Indeks Python dimulai dari 0, dan -1 berarti elemen terakhir.',
    example: 'buah[0]   # "apel"\nbuah[-1]  # "mangga"',
    tags: ['struktur data', 'list'],
  },
  {
    term: 'Slicing',
    definition:
      'Mengambil sebagian urutan dengan sintaks [mulai:selesai:langkah]. Nilai selesai tidak ikut diambil.',
    example: 'angka = [10, 20, 30, 40, 50]\nangka[1:4]  # [20, 30, 40]',
    tags: ['struktur data', 'list'],
  },
  {
    term: 'Fungsi',
    definition:
      'Blok kode bernama yang menjalankan tugas tertentu. Dibuat sekali, bisa dipanggil berkali-kali.',
    example: 'def sapa(nama):\n    return f"Halo, {nama}!"',
    tags: ['fungsi'],
  },
  {
    term: 'Parameter',
    definition: 'Variabel yang dideklarasikan pada definisi fungsi untuk menerima nilai masuk.',
    example: 'def tambah(a, b):   # a dan b adalah parameter',
    tags: ['fungsi'],
  },
  {
    term: 'Argumen',
    definition: 'Nilai yang kamu kirimkan saat memanggil fungsi.',
    example: 'tambah(3, 5)   # 3 dan 5 adalah argumen',
    tags: ['fungsi'],
  },
  {
    term: 'Return',
    definition: 'Nilai yang dikirim balik oleh fungsi kepada pemanggilnya menggunakan kata kunci return.',
    example: 'def kuadrat(x):\n    return x * x',
    tags: ['fungsi'],
  },
  {
    term: 'Scope',
    definition:
      'Wilayah tempat sebuah variabel bisa diakses. Variabel di dalam fungsi bersifat lokal.',
    example: 'def hitung():\n    hasil = 10   # lokal\n    return hasil',
    tags: ['fungsi'],
  },
  {
    term: 'Iterable',
    definition:
      'Objek yang bisa diulang satu per satu, misalnya list, string, tuple, atau dictionary. Bisa dipakai pada for loop.',
    example: 'for huruf in "abc":\n    print(huruf)',
    tags: ['loop', 'struktur data'],
  },
  {
    term: 'Iterasi',
    definition: 'Satu putaran di dalam loop. Loop dengan 5 iterasi berarti blok kodenya dijalankan 5 kali.',
    example: 'for i in range(3):   # 3 iterasi\n    print(i)',
    tags: ['loop'],
  },
  {
    term: 'Kondisi',
    definition:
      'Ekspresi yang menghasilkan True atau False, dipakai untuk menentukan jalannya program.',
    example: 'if nilai >= 75:\n    print("Lulus")',
    tags: ['kondisi', 'dasar'],
  },
  {
    term: 'Operator',
    definition:
      'Simbol yang melakukan operasi pada nilai, seperti +, -, *, ==, dan and.',
    example: '5 + 3   # 8\n5 > 3   # True',
    tags: ['dasar', 'operator'],
  },
  {
    term: 'Class',
    definition:
      'Cetak biru (blueprint) untuk membuat objek. Mendefinisikan atribut dan method yang dimiliki objeknya.',
    example: 'class Kucing:\n    def __init__(self, nama):\n        self.nama = nama',
    tags: ['oop'],
  },
  {
    term: 'Objek',
    definition: 'Hasil nyata yang dibuat dari sebuah class, memiliki data dan perilaku sendiri.',
    example: 'milo = Kucing("Milo")',
    tags: ['oop'],
  },
  {
    term: 'Instance',
    definition:
      'Sebutan lain untuk objek yang dibuat dari class. Setiap instance punya atribut sendiri.',
    example: 'milo = Kucing("Milo")   # instance pertama\nkitty = Kucing("Kitty")  # instance kedua',
    tags: ['oop'],
  },
  {
    term: 'Atribut',
    definition: 'Data yang menempel pada objek atau class, diakses dengan titik.',
    example: 'milo.nama   # "Milo"',
    tags: ['oop'],
  },
  {
    term: 'Method',
    definition: 'Fungsi yang didefinisikan di dalam class dan bekerja pada objeknya.',
    example: 'class Kucing:\n    def bersuara(self):\n        return "Meong"',
    tags: ['oop'],
  },
  {
    term: 'Constructor',
    definition:
      'Method khusus __init__ yang otomatis dipanggil saat objek dibuat, biasanya untuk mengisi atribut awal.',
    example: 'def __init__(self, nama):\n    self.nama = nama',
    tags: ['oop'],
  },
  {
    term: 'Inheritance',
    definition:
      'Pewarisan sifat dari class induk ke class anak. Class anak mendapat atribut dan method induknya.',
    example: 'class Anjing(Hewan):\n    pass',
    tags: ['oop'],
  },
  {
    term: 'Polymorphism',
    definition:
      'Kemampuan objek berbeda merespons method yang sama dengan caranya masing-masing.',
    example: 'for hewan in [Anjing(), Kucing()]:\n    print(hewan.bersuara())',
    tags: ['oop'],
  },
  {
    term: 'Exception',
    definition:
      'Error yang terjadi saat program berjalan (runtime). Bisa ditangani dengan try/except.',
    example: 'try:\n    angka = int(input())\nexcept ValueError:\n    print("Bukan angka!")',
    tags: ['lanjutan'],
  },
  {
    term: 'Module',
    definition: 'File Python berisi kode yang bisa diimpor dan dipakai ulang di tempat lain.',
    example: 'import math\nprint(math.sqrt(16))',
    tags: ['lanjutan'],
  },
  {
    term: 'Package',
    definition: 'Kumpulan module yang tersusun dalam folder, biasanya berisi file __init__.py.',
    tags: ['lanjutan'],
  },
  {
    term: 'Comprehension',
    definition:
      'Cara singkat membuat list atau dictionary baru dari iterable dalam satu baris.',
    example: 'kuadrat = [x * x for x in range(5)]',
    tags: ['lanjutan'],
  },
  {
    term: 'Lambda',
    definition: 'Fungsi anonim satu baris, sering dipakai untuk operasi sederhana.',
    example: 'kali_dua = lambda x: x * 2',
    tags: ['lanjutan'],
  },
  {
    term: 'Generator',
    definition:
      'Fungsi yang menghasilkan nilai satu per satu menggunakan yield, hemat memori untuk data besar.',
    example: 'def hitung(n):\n    for i in range(n):\n        yield i',
    tags: ['lanjutan'],
  },
  {
    term: 'Decorator',
    definition:
      'Fungsi yang membungkus fungsi lain untuk menambah perilaku tanpa mengubah isinya.',
    example: '@timer\ndef proses():\n    pass',
    tags: ['lanjutan'],
  },
  {
    term: 'API',
    definition:
      'Antarmuka yang memungkinkan program berkomunikasi dengan program atau layanan lain.',
    tags: ['lanjutan', 'ai'],
  },
  {
    term: 'JSON',
    definition:
      'Format teks untuk pertukaran data, berbentuk pasangan kunci-nilai yang mirip dictionary Python.',
    example: '{"nama": "Budi", "umur": 17}',
    tags: ['lanjutan'],
  },
]

export function findGlossary(term: string): GlossaryEntry | undefined {
  return GLOSSARY.find((g) => g.term.toLowerCase() === term.toLowerCase())
}
