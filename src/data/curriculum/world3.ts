import type { World } from '../../types'

export const WORLD_3: World = {
  id: 'world-3',
  order: 3,
  title: 'Object-Oriented Programming',
  subtitle: 'Dunia 3',
  description:
    'Belajar memodelkan dunia nyata dengan class dan object: atribut, method, constructor, lalu dasar inheritance.',
  icon: 'boxes',
  accent: 'berry',
  available: true,
  modules: [
    {
      id: 'm-oop',
      worldId: 'world-3',
      title: 'Berpikir dengan Objek',
      description: 'Membuat cetak biru (class) lalu objek nyata dari cetak biru itu.',
      lessons: [
        {
          id: 'classes-objects',
          moduleId: 'm-oop',
          worldId: 'world-3',
          title: 'Class, Object, dan __init__',
          summary: 'Membuat blueprint objek dengan atribut dan method.',
          estMinutes: 12,
          whatIsIt:
            'Class adalah cetak biru (blueprint) yang mendefinisikan atribut (data) dan method (perilaku). Object adalah instance nyata yang dibuat dari class. Method khusus __init__ dipanggil otomatis saat object dibuat, biasanya untuk mengisi atribut awal. Parameter self merujuk ke object yang sedang dipakai.',
          analogy:
            'Class seperti cetakan kue, object seperti kue yang dihasilkan. Satu cetakan bisa membuat banyak kue, masing-masing punya topping sendiri. __init__ adalah proses menuang adonan saat kue baru dibuat.',
          visualizer: 'oop',
          syntax: 'class Kucing:\n    def __init__(self, nama, umur):\n        self.nama = nama\n        self.umur = umur\n\n    def bersuara(self):\n        return f"{self.nama}: Meong!"\n\nmilo = Kucing("Milo", 2)\nprint(milo.nama)\nprint(milo.bersuara())',
          steps: [
            { code: 'class Kucing:', explanation: 'Mendefinisikan blueprint bernama Kucing. Huruf awal biasanya kapital.' },
            { code: 'def __init__(self, nama, umur):', explanation: 'Constructor: dipanggil otomatis saat Kucing(...) dibuat.' },
            { code: 'self.nama = nama', explanation: 'Menyimpan nilai ke atribut milik object. self merujuk ke object yang sedang dibuat.' },
            { code: 'def bersuara(self):', explanation: 'Method: fungsi yang menempel pada object.' },
            { code: 'return f"{self.nama}: Meong!"', explanation: 'Mengakses atribut lewat self.' },
            { code: 'milo = Kucing("Milo", 2)', explanation: 'Membuat object milo. __init__ berjalan otomatis dengan nama="Milo", umur=2.' },
            { code: 'print(milo.bersuara())', explanation: 'Memanggil method pada object milo. self otomatis terisi milo.' },
          ],
          experiment: {
            description: 'Buat dua kucing berbeda dan bandingkan atributnya. Coba tambah method baru, misalnya ulang_tahun().',
            starterCode: 'class Kucing:\n    def __init__(self, nama, umur):\n        self.nama = nama\n        self.umur = umur\n\n    def bersuara(self):\n        return f"{self.nama}: Meong!"\n\n    def ulang_tahun(self):\n        self.umur += 1\n        return self.umur\n\nmilo = Kucing("Milo", 2)\nkitty = Kucing("Kitty", 5)\nprint(milo.bersuara())\nprint(kitty.bersuara())\nprint("Umur baru:", milo.ulang_tahun())',
          },
          commonMistakes: [
            { mistake: 'Lupa menulis self sebagai parameter pertama method.', fix: 'Tulis def bersuara(self):. Python mengisi self otomatis dengan object pemanggil.' },
            { mistake: 'Menulis _init_ alih-alih __init__.', fix: 'Gunakan dua garis bawah di awal dan akhir: __init__.' },
            { mistake: 'Mengira class dan object sama.', fix: 'Class adalah cetakan; object adalah hasilnya. Kucing adalah class, milo adalah object.' },
          ],
          recap: [
            'Class = blueprint, object = instance nyata.',
            '__init__ mengisi atribut saat object dibuat.',
            'self merujuk ke object yang sedang dipakai.',
            'Atribut adalah data, method adalah perilaku.',
          ],
          practice: [
            {
              id: 'p-oop-1',
              type: 'multiple-choice',
              prompt: 'Apa yang dipanggil otomatis saat menulis Kucing("Milo", 2)?',
              options: ['bersuara()', '__init__()', 'print()', 'nama()'],
              correct: 1,
              explanation: 'Constructor __init__ dijalankan otomatis ketika object dibuat.',
            },
            {
              id: 'p-oop-2',
              type: 'true-false',
              prompt: 'Setiap object hasil satu class berbagi atribut yang sama persis.',
              correct: 'false',
              explanation: 'Setiap instance punya atribut sendiri. milo.nama dan kitty.nama bisa berbeda.',
            },
          ],
          gameMode: 'brain-quiz',
          glossaryTerms: ['Class', 'Objek', 'Instance', 'Atribut', 'Method', 'Constructor'],
          explainDifferently: {
            simple: 'Class itu desain, object itu barang jadinya. __init__ adalah bagian yang mengisi data awal.',
            analogy: 'Class seperti template CV, object seperti CV yang sudah diisi datamu.',
            anotherExample: {
              code: 'class Siswa:\n    def __init__(self, nama):\n        self.nama = nama\n\nbudi = Siswa("Budi")\nayu = Siswa("Ayu")\nprint(budi.nama, ayu.nama)  # Budi Ayu',
              note: 'Satu class, dua object, atribut masing-masing.',
            },
          },
        },
      ],
    },
  ],
}
