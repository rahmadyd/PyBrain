import type { VizScenario } from '../types'

export const VARIABLES_SCENARIOS: VizScenario[] = [
  {
    id: 'var-basic',
    name: 'Menyimpan & Mengubah',
    description: 'Lihat isi memori berubah setiap baris dijalankan.',
    code: 'nama = "Ayu"\numur = 20\numur = umur + 1\nnama = "Budi"',
    frames: [
      {
        line: 1,
        note: 'Variabel nama dibuat dan menunjuk ke teks "Ayu".',
        variables: { nama: '"Ayu"' },
        types: { nama: 'str' },
      },
      {
        line: 2,
        note: 'Variabel umur dibuat dengan nilai 20.',
        variables: { nama: '"Ayu"', umur: '20' },
        types: { nama: 'str', umur: 'int' },
      },
      {
        line: 3,
        note: 'Sisi kanan dihitung dulu: umur + 1 = 21. Hasilnya disimpan menimpa nilai lama.',
        variables: { nama: '"Ayu"', umur: '21' },
        types: { nama: 'str', umur: 'int' },
      },
      {
        line: 4,
        note: 'Nama diisi ulang dengan "Budi". Nilai "Ayu" hilang dari variabel ini.',
        variables: { nama: '"Budi"', umur: '21' },
        types: { nama: 'str', umur: 'int' },
      },
    ],
  },
  {
    id: 'var-swap',
    name: 'Menukar Nilai',
    description: 'Cara klasik menukar isi dua variabel dengan variabel bantu.',
    code: 'a = 1\nb = 2\ntemp = a\na = b\nb = temp',
    frames: [
      { line: 1, note: 'a berisi 1.', variables: { a: '1' }, types: { a: 'int' } },
      { line: 2, note: 'b berisi 2.', variables: { a: '1', b: '2' }, types: { a: 'int', b: 'int' } },
      { line: 3, note: 'Simpan nilai a ke temp agar tidak hilang.', variables: { a: '1', b: '2', temp: '1' }, types: { a: 'int', b: 'int', temp: 'int' } },
      { line: 4, note: 'a sekarang berisi nilai b (2).', variables: { a: '2', b: '2', temp: '1' }, types: { a: 'int', b: 'int', temp: 'int' } },
      { line: 5, note: 'b mengambil nilai lama a dari temp (1). Tukar selesai!', variables: { a: '2', b: '1', temp: '1' }, types: { a: 'int', b: 'int', temp: 'int' } },
    ],
  },
]

export const DATA_TYPE_SCENARIOS: VizScenario[] = [
  {
    id: 'types-basic',
    name: 'Empat Tipe Dasar',
    description: 'str, int, float, bool, dan list dikenali dari bentuk nilainya.',
    code: 'teks = "Halo"\nangka = 42\ndesimal = 3.14\naktif = True\ncampuran = [1, "dua", 3.0]',
    frames: [
      { line: 1, note: 'Teks diapit kutip -> str.', variables: { teks: '"Halo"' }, types: { teks: 'str' } },
      { line: 2, note: 'Bilangan bulat -> int.', variables: { teks: '"Halo"', angka: '42' }, types: { teks: 'str', angka: 'int' } },
      { line: 3, note: 'Ada titik desimal -> float.', variables: { teks: '"Halo"', angka: '42', desimal: '3.14' }, types: { teks: 'str', angka: 'int', desimal: 'float' } },
      { line: 4, note: 'True/False -> bool.', variables: { teks: '"Halo"', angka: '42', desimal: '3.14', aktif: 'True' }, types: { teks: 'str', angka: 'int', desimal: 'float', aktif: 'bool' } },
      {
        line: 5,
        note: 'List bisa berisi campuran tipe! Tiap elemen menyimpan tipenya sendiri.',
        variables: { teks: '"Halo"', angka: '42', desimal: '3.14', aktif: 'True', campuran: '[1, "dua", 3.0]' },
        types: { teks: 'str', angka: 'int', desimal: 'float', aktif: 'bool', campuran: 'list' },
      },
    ],
  },
]

export const OPERATOR_SCENARIOS: VizScenario[] = [
  {
    id: 'op-basic',
    name: 'Aritmatika & Perbandingan',
    description: 'Setiap operator menghasilkan nilai baru.',
    code: 'a = 10\nb = 3\nhasil = a + b\nsisa = a % b\nlebih_besar = a > b\nlogika = lebih_besar and b > 5',
    frames: [
      { line: 1, note: 'a = 10', variables: { a: '10' }, types: { a: 'int' } },
      { line: 2, note: 'b = 3', variables: { a: '10', b: '3' }, types: { a: 'int', b: 'int' } },
      { line: 3, note: '10 + 3 = 13', variables: { a: '10', b: '3', hasil: '13' }, types: { a: 'int', b: 'int', hasil: 'int' } },
      { line: 4, note: '10 % 3 = 1 (sisa bagi)', variables: { a: '10', b: '3', hasil: '13', sisa: '1' }, types: { a: 'int', b: 'int', hasil: 'int', sisa: 'int' } },
      {
        line: 5,
        note: '10 > 3 bernilai True.',
        variables: { a: '10', b: '3', hasil: '13', sisa: '1', lebih_besar: 'True' },
        types: { a: 'int', b: 'int', hasil: 'int', sisa: 'int', lebih_besar: 'bool' },
        condition: { text: '10 > 3', result: true },
      },
      {
        line: 6,
        note: 'True and (3 > 5) = True and False = False.',
        variables: { a: '10', b: '3', hasil: '13', sisa: '1', lebih_besar: 'True', logika: 'False' },
        types: { a: 'int', b: 'int', hasil: 'int', sisa: 'int', lebih_besar: 'bool', logika: 'bool' },
        condition: { text: 'True and False', result: false },
      },
    ],
  },
]

export const CONDITIONAL_SCENARIOS: VizScenario[] = [
  {
    id: 'cond-grade',
    name: 'Percabangan Nilai',
    description: 'Hanya satu cabang yang akhirnya dijalankan.',
    code: 'nilai = 82\nif nilai >= 90:\n    grade = "A"\nelif nilai >= 75:\n    grade = "B"\nelse:\n    grade = "C"',
    frames: [
      { line: 1, note: 'nilai = 82', variables: { nilai: '82' } },
      { line: 2, note: 'Cek 82 >= 90? Salah. Blok if dilewati.', variables: { nilai: '82' }, condition: { text: '82 >= 90', result: false } },
      { line: 4, note: 'Cek 82 >= 75? Benar. Masuk ke blok elif.', variables: { nilai: '82' }, condition: { text: '82 >= 75', result: true } },
      { line: 5, note: 'grade diisi "B". Else setelahnya otomatis dilewati.', variables: { nilai: '82', grade: '"B"' } },
      { line: 5, note: 'Selesai. grade = "B".', variables: { nilai: '82', grade: '"B"' }, output: 'B' },
    ],
  },
  {
    id: 'cond-else',
    name: 'Semua Salah -> Else',
    description: 'Else menangkap kondisi yang tidak terpenuhi.',
    code: 'suhu = 18\nif suhu > 30:\n    pesan = "Panas"\nelif suhu > 24:\n    pesan = "Hangat"\nelse:\n    pesan = "Sejuk"',
    frames: [
      { line: 1, note: 'suhu = 18', variables: { suhu: '18' } },
      { line: 2, note: '18 > 30? Salah.', variables: { suhu: '18' }, condition: { text: '18 > 30', result: false } },
      { line: 4, note: '18 > 24? Salah.', variables: { suhu: '18' }, condition: { text: '18 > 24', result: false } },
      { line: 7, note: 'Semua salah, jadi else dijalankan.', variables: { suhu: '18', pesan: '"Sejuk"' } },
    ],
  },
]

export const LOOP_SCENARIOS: VizScenario[] = [
  {
    id: 'loop-for-sum',
    name: 'For: Menjumlahkan List',
    description: 'Loop berjalan untuk setiap item, variabel loop berganti isi.',
    code: 'total = 0\nfor angka in [3, 5, 2]:\n    total = total + angka',
    frames: [
      { line: 1, note: 'total dimulai dari 0.', variables: { total: '0' } },
      { line: 2, note: 'Iterasi 1: angka = 3.', variables: { total: '0', angka: '3', iterasi: '1' } },
      { line: 3, note: 'total = 0 + 3 = 3.', variables: { total: '3', angka: '3', iterasi: '1' } },
      { line: 2, note: 'Iterasi 2: angka = 5.', variables: { total: '3', angka: '5', iterasi: '2' } },
      { line: 3, note: 'total = 3 + 5 = 8.', variables: { total: '8', angka: '5', iterasi: '2' } },
      { line: 2, note: 'Iterasi 3: angka = 2.', variables: { total: '8', angka: '2', iterasi: '3' } },
      { line: 3, note: 'total = 8 + 2 = 10.', variables: { total: '10', angka: '2', iterasi: '3' } },
      { line: 2, note: 'List habis. Loop selesai, total akhir 10.', variables: { total: '10' }, output: '10' },
    ],
  },
  {
    id: 'loop-while-countdown',
    name: 'While: Hitung Mundur',
    description: 'Kondisi diperiksa sebelum setiap putaran.',
    code: 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1',
    frames: [
      { line: 1, note: 'n = 3', variables: { n: '3' } },
      { line: 2, note: 'Cek 3 > 0? Benar, masuk loop.', variables: { n: '3' }, condition: { text: '3 > 0', result: true } },
      { line: 3, note: 'Cetak 3.', variables: { n: '3' }, output: '3' },
      { line: 4, note: 'n menjadi 2.', variables: { n: '2' } },
      { line: 2, note: 'Cek 2 > 0? Benar.', variables: { n: '2' }, condition: { text: '2 > 0', result: true } },
      { line: 3, note: 'Cetak 2.', variables: { n: '2' }, output: '3\\n2' },
      { line: 4, note: 'n menjadi 1.', variables: { n: '1' } },
      { line: 2, note: 'Cek 1 > 0? Benar.', variables: { n: '1' }, condition: { text: '1 > 0', result: true } },
      { line: 3, note: 'Cetak 1.', variables: { n: '1' }, output: '3\\n2\\n1' },
      { line: 4, note: 'n menjadi 0.', variables: { n: '0' } },
      { line: 2, note: 'Cek 0 > 0? Salah. Loop berhenti.', variables: { n: '0' }, condition: { text: '0 > 0', result: false } },
    ],
  },
]

export const FUNCTION_SCENARIOS: VizScenario[] = [
  {
    id: 'func-call',
    name: 'Memanggil Fungsi',
    description: 'Ikuti alur masuk ke fungsi lalu kembali dengan nilai.',
    code: 'def tambah(a, b):\n    hasil = a + b\n    return hasil\n\nx = tambah(3, 4)',
    frames: [
      { line: 1, note: 'Fungsi didefinisikan. Kode di dalamnya belum dijalankan.', variables: { tambah: '<function>' } },
      { line: 5, note: 'Fungsi dipanggil dengan argumen 3 dan 4.', variables: { tambah: '<function>' }, callStack: ['tambah(3, 4)'] },
      { line: 2, note: 'Masuk ke fungsi: parameter a = 3, b = 4.', variables: { a: '3', b: '4' }, callStack: ['tambah(3, 4)'] },
      { line: 3, note: 'hasil = 3 + 4 = 7. Ini variabel lokal.', variables: { a: '3', b: '4', hasil: '7' }, callStack: ['tambah(3, 4)'] },
      { line: 4, note: 'return 7 mengakhiri fungsi dan mengirim 7 ke pemanggil.', variables: { a: '3', b: '4', hasil: '7' }, callStack: ['tambah(3, 4)'], output: '7' },
      { line: 5, note: 'Nilai kembali ke luar: x = 7. Variabel lokal a, b, hasil hilang.', variables: { tambah: '<function>', x: '7' } },
    ],
  },
  {
    id: 'func-no-return',
    name: 'Tanpa Return',
    description: 'Fungsi tanpa return menghasilkan None.',
    code: 'def sapa(nama):\n    print("Halo", nama)\n\nhasil = sapa("Ayu")',
    frames: [
      { line: 1, note: 'Definisi fungsi.', variables: { sapa: '<function>' } },
      { line: 4, note: 'Memanggil sapa("Ayu").', variables: { sapa: '<function>' }, callStack: ['sapa("Ayu")'] },
      { line: 2, note: 'nama = "Ayu", lalu mencetak Halo Ayu.', variables: { nama: '"Ayu"' }, callStack: ['sapa("Ayu")'], output: 'Halo Ayu' },
      { line: 4, note: 'Tidak ada return, jadi hasil berisi None.', variables: { sapa: '<function>', hasil: 'None' } },
    ],
  },
]

export const OOP_SCENARIOS: VizScenario[] = [
  {
    id: 'oop-instance',
    name: 'Membuat Object',
    description: 'Constructor mengisi atribut milik object baru.',
    code: 'class Kucing:\n    def __init__(self, nama):\n        self.nama = nama\n\n    def bersuara(self):\n        return self.nama + ": Meong!"\n\nmilo = Kucing("Milo")\nsuara = milo.bersuara()',
    frames: [
      { line: 1, note: 'Class Kucing didefinisikan sebagai blueprint.', variables: { Kucing: '<class>' } },
      { line: 8, note: 'Kucing("Milo") membuat object baru dan memanggil __init__.', variables: { Kucing: '<class>' }, callStack: ['Kucing.__init__(nama="Milo")'] },
      { line: 3, note: 'self adalah object baru; self.nama = "Milo". Object kini punya atribut nama.', variables: { 'milo.nama': '"Milo"' }, types: { 'milo.nama': 'str' }, callStack: ['Kucing.__init__(nama="Milo")'] },
      { line: 8, note: 'Object selesai dibuat dan disimpan di variabel milo.', variables: { milo: '<Kucing object>', 'milo.nama': '"Milo"' }, types: { milo: 'Kucing', 'milo.nama': 'str' } },
      { line: 9, note: 'Memanggil method bersuara() pada milo.', variables: { milo: '<Kucing object>', 'milo.nama': '"Milo"' }, callStack: ['milo.bersuara()'] },
      { line: 6, note: 'self.nama ("Milo") digabung dengan ": Meong!" -> "Milo: Meong!".', variables: { milo: '<Kucing object>', 'milo.nama': '"Milo"' }, callStack: ['milo.bersuara()'], output: 'Milo: Meong!' },
      { line: 9, note: 'Nilai kembali disimpan: suara = "Milo: Meong!".', variables: { milo: '<Kucing object>', suara: '"Milo: Meong!"' } },
    ],
  },
]

export const VISUALIZER_SCENARIOS: Record<string, VizScenario[]> = {
  variables: VARIABLES_SCENARIOS,
  'data-types': DATA_TYPE_SCENARIOS,
  operators: OPERATOR_SCENARIOS,
  conditionals: CONDITIONAL_SCENARIOS,
  loops: LOOP_SCENARIOS,
  functions: FUNCTION_SCENARIOS,
  oop: OOP_SCENARIOS,
}

export const VISUALIZER_META: { id: string; name: string; description: string; accent: string }[] = [
  { id: 'variables', name: 'Variabel', description: 'Nilai dan tipe di memori berubah baris demi baris.', accent: 'brand' },
  { id: 'data-types', name: 'Tipe Data', description: 'str, int, float, bool, list dikenali dari nilainya.', accent: 'mint' },
  { id: 'operators', name: 'Operator', description: 'Aritmatika, perbandingan, dan logika menghasilkan nilai.', accent: 'sun' },
  { id: 'conditionals', name: 'Percabangan', description: 'Ikuti jalur if / elif / else yang benar-benar dieksekusi.', accent: 'berry' },
  { id: 'loops', name: 'Perulangan', description: 'Iterasi, nilai yang berubah, dan kapan loop berhenti.', accent: 'brand' },
  { id: 'functions', name: 'Fungsi', description: 'Parameter, variabel lokal, call stack, dan return.', accent: 'mint' },
  { id: 'oop', name: 'OOP', description: 'Class, object, atribut, dan constructor.', accent: 'berry' },
  { id: 'data-structures', name: 'Struktur Data', description: 'Indexing list, stack push/pop, dan queue.', accent: 'brand' },
  { id: 'algorithms', name: 'Algoritma', description: 'Sorting dan searching langkah demi langkah.', accent: 'sun' },
]
