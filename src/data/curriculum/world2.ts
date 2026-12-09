import type { World } from '../../types'

export const WORLD_2: World = {
  id: 'world-2',
  order: 2,
  title: 'Struktur Data',
  subtitle: 'Dunia 2',
  description:
    'Belajar menyimpan banyak data sekaligus: list, tuple, set, dan dictionary, lengkap dengan indexing, slicing, serta operasi dasarnya.',
  icon: 'layers',
  accent: 'brand',
  available: true,
  modules: [
    {
      id: 'm-koleksi',
      worldId: 'world-2',
      title: 'Koleksi Data',
      description: 'Empat cara menyimpan banyak nilai dan kapan memakainya.',
      lessons: [
        {
          id: 'lists',
          moduleId: 'm-koleksi',
          worldId: 'world-2',
          title: 'List: Koleksi yang Bisa Berubah',
          summary: 'Menyimpan banyak nilai berurutan, mengaksesnya, dan mengubahnya.',
          estMinutes: 10,
          whatIsIt:
            'List adalah kumpulan nilai berurutan yang bisa diubah (mutable), ditulis dengan kurung siku. Setiap elemen punya indeks mulai dari 0. List bisa berisi angka, teks, bahkan list lain.',
          analogy:
            'Seperti daftar belanja di kertas: urutannya jelas, kamu bisa menambah barang di akhir, mencoret barang tertentu, atau membaca item ke-3. Nomor urut dimulai dari 0, seperti nomor indeks komputer.',
          visualizer: 'data-structures',
          syntax: 'buah = ["apel", "jeruk", "mangga"]\n\nprint(buah[0])      # apel\nprint(buah[-1])     # mangga\nbuah.append("pisang")\nbuah[1] = "anggur"\nprint(buah)\nprint(len(buah))',
          steps: [
            { code: 'buah = ["apel", "jeruk", "mangga"]', explanation: 'Membuat list berisi tiga teks.' },
            { code: 'print(buah[0])', explanation: 'Indeks 0 menunjuk elemen pertama, "apel".' },
            { code: 'print(buah[-1])', explanation: 'Indeks negatif dihitung dari belakang: -1 adalah elemen terakhir.' },
            { code: 'buah.append("pisang")', explanation: 'Menambahkan elemen baru di akhir list.' },
            { code: 'buah[1] = "anggur"', explanation: 'Mengganti elemen pada indeks 1 karena list bersifat mutable.' },
            { code: 'print(len(buah))', explanation: 'len() menghitung jumlah elemen, sekarang 4.' },
          ],
          experiment: {
            description: 'Coba potong list dengan slicing: buah[1:3], buah[::-1]. Lalu coba hapus item dengan remove().',
            starterCode: 'buah = ["apel", "jeruk", "mangga"]\nbuah.append("pisang")\nprint(buah)\nprint(buah[1:3])\nprint(buah[::-1])\nbuah.remove("jeruk")\nprint(buah)',
          },
          commonMistakes: [
            { mistake: 'Mengakses buah[3] padahal panjang list 3.', fix: 'Indeks maksimal adalah panjang - 1, yaitu 2. Python memberi IndexError.' },
            { mistake: 'Mengira list bisa dipakai sebagai kunci dictionary.', fix: 'List tidak bisa di-hash karena mutable. Gunakan tuple sebagai kunci.' },
            { mistake: 'Menulis list2 = list1 lalu mengira salinannya bebas.', fix: 'Itu hanya alias. Gunakan list1.copy() untuk salinan baru.' },
          ],
          recap: [
            'List berurutan, mutable, ditulis dengan [ ].',
            'Indeks mulai dari 0; indeks negatif dari belakang.',
            'append menambah, remove menghapus, len menghitung.',
            'Slicing mengambil sebagian list.',
          ],
          practice: [
            {
              id: 'p-list-1',
              type: 'multiple-choice',
              prompt: 'Apa hasil dari [10, 20, 30][1]?',
              options: ['10', '20', '30', 'Error'],
              correct: 1,
              explanation: 'Indeks 1 adalah elemen kedua, yaitu 20.',
            },
            {
              id: 'p-list-2',
              type: 'fill-blank',
              prompt: 'Untuk menambah "x" di akhir list data, tulis data.____("x").',
              correct: 'append',
              explanation: 'append() menambahkan satu elemen di akhir list.',
            },
          ],
          gameMode: 'predict-output',
          glossaryTerms: ['List', 'Indeks', 'Slicing', 'Iterable'],
          explainDifferently: {
            simple: 'List itu banyak nilai di satu tempat, urut, dan bisa diubah.',
            analogy: 'Seperti playlist lagu: urut, bisa ditambah, dihapus, atau diganti.',
            anotherExample: {
              code: 'skor = [80, 90, 70]\nskor.sort()\nprint(skor)  # [70, 80, 90]',
              note: 'sort() mengurutkan list langsung di tempat.',
            },
          },
        },
        {
          id: 'tuples-sets',
          moduleId: 'm-koleksi',
          worldId: 'world-2',
          title: 'Tuple dan Set',
          summary: 'Koleksi tetap dan koleksi unik.',
          estMinutes: 9,
          whatIsIt:
            'Tuple seperti list yang tidak bisa diubah (immutable), ditulis dengan tanda kurung biasa. Set adalah kumpulan unik tanpa urutan, ditulis dengan kurung kurawal. Tuple cocok untuk data tetap, set cocok untuk menghapus duplikat dan operasi himpunan.',
          analogy:
            'Tuple seperti koordinat GPS (x, y): sepasang angka yang tidak seharusnya berubah. Set seperti daftar tamu unik: walau ada nama yang ditulis dua kali, tamu hanya diundang sekali.',
          visualizer: 'data-structures',
          syntax: 'koordinat = (10, 25)\nx, y = koordinat\n\nanggota = {1, 2, 2, 3, 3, 3}\nprint(anggota)          # {1, 2, 3}\nprint(2 in anggota)     # True\n\nA = {1, 2, 3}\nB = {3, 4}\nprint(A | B)            # gabungan\nprint(A & B)            # irisan',
          steps: [
            { code: 'koordinat = (10, 25)', explanation: 'Membuat tuple dengan dua nilai.' },
            { code: 'x, y = koordinat', explanation: 'Unpacking: isi tuple dibagi ke dua variabel sekaligus.' },
            { code: 'anggota = {1, 2, 2, 3, 3, 3}', explanation: 'Set otomatis membuang nilai duplikat.' },
            { code: 'print(2 in anggota)', explanation: 'Operator in mengecek keanggotaan, bekerja di set dan tuple.' },
            { code: 'print(A | B)', explanation: '| adalah gabungan (union) dua himpunan.' },
            { code: 'print(A & B)', explanation: '& adalah irisan (intersection): elemen yang ada di keduanya.' },
          ],
          experiment: {
            description: 'Coba tambahkan elemen ke tuple untuk melihat error, lalu bandingkan dengan set.add().',
            starterCode: 't = (1, 2, 3)\ns = {1, 2, 3}\nprint(t, s)\ns.add(4)\nprint(s)\nprint(s & {2, 4})\nprint((1, 2) + (3,))',
          },
          commonMistakes: [
            { mistake: 'Membuat tuple satu elemen dengan (5).', fix: 'Tambahkan koma: (5,) karena (5) hanyalah angka dalam tanda kurung.' },
            { mistake: 'Mencoba t[0] = 99 pada tuple.', fix: 'Tuple immutable. Buat tuple baru jika ingin nilai berbeda.' },
            { mistake: 'Mengira set menjaga urutan.', fix: 'Set tidak berurutan. Gunakan list jika urutan penting.' },
          ],
          recap: [
            'Tuple immutable, ditulis (a, b).',
            'Set menyimpan nilai unik tanpa urutan.',
            'Unpacking membagi tuple ke variabel.',
            '| gabungan, & irisan, - selisih.',
          ],
          practice: [
            {
              id: 'p-tuple-1',
              type: 'multiple-choice',
              prompt: 'Apa hasil len({1, 1, 2, 2, 3})?',
              options: ['5', '3', '2', '1'],
              correct: 1,
              explanation: 'Set menghapus duplikat, tersisa {1, 2, 3} yang berjumlah 3 elemen.',
            },
            {
              id: 'p-tuple-2',
              type: 'true-false',
              prompt: 'Tuple bisa diubah setelah dibuat.',
              correct: 'false',
              explanation: 'Tuple immutable. Operasi seperti t[0] = 1 akan menghasilkan TypeError.',
            },
          ],
          gameMode: 'brain-quiz',
          glossaryTerms: ['Tuple', 'Set', 'Iterable'],
          explainDifferently: {
            simple: 'Tuple = daftar yang dikunci. Set = daftar tanpa duplikat dan tanpa urutan.',
            analogy: 'Tuple seperti tanggal lahir yang tetap. Set seperti kumpulan stiker unik.',
            anotherExample: {
              code: 'nilai = [70, 80, 80, 90]\nunik = set(nilai)\nprint(unik)  # {70, 80, 90}',
              note: 'set() sering dipakai untuk menghapus duplikat dari list.',
            },
          },
        },
        {
          id: 'dictionaries',
          moduleId: 'm-koleksi',
          worldId: 'world-2',
          title: 'Dictionary: Data Berlabel',
          summary: 'Menyimpan pasangan kunci-nilai dan mengaksesnya dengan nama.',
          estMinutes: 10,
          whatIsIt:
            'Dictionary menyimpan pasangan kunci (key) dan nilai (value), ditulis dengan {kunci: nilai}. Alih-alih indeks angka, kamu mengakses data lewat kunci yang bermakna, misalnya siswa["nama"]. Dictionary bisa diubah dan sangat cepat untuk pencarian berdasarkan kunci.',
          analogy:
            'Seperti kamus bahasa: kamu mencari kata (kunci) untuk mendapatkan artinya (nilai). Atau seperti kartu identitas: setiap kolom punya label ("nama", "umur") dengan isi tertentu.',
          visualizer: 'data-structures',
          syntax: 'siswa = {\n    "nama": "Budi",\n    "umur": 17,\n    "kelas": "XI IPA",\n}\n\nprint(siswa["nama"])\nprint(siswa.get("kota", "tidak diketahui"))\nsiswa["umur"] = 18\nsiswa["kota"] = "Bandung"\n\nfor kunci, nilai in siswa.items():\n    print(kunci, "=", nilai)',
          steps: [
            { code: 'siswa = {...}', explanation: 'Membuat dictionary dengan tiga pasangan kunci-nilai.' },
            { code: 'print(siswa["nama"])', explanation: 'Mengakses nilai lewat kunci "nama".' },
            { code: 'print(siswa.get("kota", "tidak diketahui"))', explanation: 'get() aman: jika kunci tidak ada, mengembalikan nilai default, bukan error.' },
            { code: 'siswa["umur"] = 18', explanation: 'Kunci yang sudah ada diupdate.' },
            { code: 'siswa["kota"] = "Bandung"', explanation: 'Kunci baru otomatis ditambahkan.' },
            { code: 'for kunci, nilai in siswa.items():', explanation: 'items() memberi pasangan kunci dan nilai untuk setiap iterasi.' },
          ],
          experiment: {
            description: 'Akses kunci yang tidak ada dengan [ ] lalu dengan get(), dan bandingkan hasilnya.',
            starterCode: 'siswa = {"nama": "Budi", "umur": 17}\nprint(siswa.get("kota"))\nprint(siswa.get("kota", "Jakarta"))\nsiswa["umur"] += 1\nprint(siswa)\nprint(list(siswa.keys()))\nprint("nama" in siswa)',
          },
          commonMistakes: [
            { mistake: 'Mengakses siswa["kota"] padahal kuncinya tidak ada.', fix: 'Gunakan siswa.get("kota") atau cek "kota" in siswa dulu.' },
            { mistake: 'Memakai list sebagai kunci.', fix: 'Kunci harus immutable, gunakan tuple atau string.' },
            { mistake: 'Mengira dictionary berurutan seperti list.', fix: 'Akses selalu lewat kunci, bukan posisi.' },
          ],
          recap: [
            'Dictionary menyimpan pasangan kunci-nilai.',
            'Akses dengan d[kunci], atau d.get(kunci, default).',
            'Kunci unik dan harus immutable.',
            'items(), keys(), values() membantu iterasi.',
          ],
          practice: [
            {
              id: 'p-dict-1',
              type: 'multiple-choice',
              prompt: 'Apa hasil dari {"a": 1}.get("b", 0)?',
              options: ['Error', 'None', '0', '1'],
              correct: 2,
              explanation: 'Kunci "b" tidak ada, jadi get() mengembalikan default 0.',
            },
            {
              id: 'p-dict-2',
              type: 'fill-blank',
              prompt: 'Untuk menghapus duplikat dari list, kita bisa mengubahnya menjadi ____.',
              correct: 'set',
              explanation: 'set menghapus duplikat karena setiap nilai hanya disimpan sekali.',
            },
          ],
          gameMode: 'code-puzzle',
          glossaryTerms: ['Dictionary', 'Iterable'],
          explainDifferently: {
            simple: 'Dictionary itu daftar berlabel: kamu mencari berdasarkan nama label, bukan nomor urut.',
            analogy: 'Seperti kontak ponsel: cari "Ibu", keluar nomornya.',
            anotherExample: {
              code: 'harga = {"apel": 5000, "jeruk": 7000}\ntotal = 0\nfor item, h in harga.items():\n    total += h\nprint(total)  # 12000',
              note: 'Loop melalui dictionary memberi kunci dan nilai sekaligus.',
            },
          },
        },
      ],
    },
  ],
}
