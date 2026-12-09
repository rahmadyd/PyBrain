import type { World } from '../../types'

export const WORLD_1: World = {
  id: 'world-1',
  order: 1,
  title: 'Fondasi Python',
  subtitle: 'Dunia 1',
  description:
    'Mulai dari nol: variabel, tipe data, operator, kondisi, perulangan, dan fungsi. Fondasi yang dipakai di semua dunia berikutnya.',
  icon: 'sprout',
  accent: 'mint',
  available: true,
  modules: [
    {
      id: 'm-dasar',
      worldId: 'world-1',
      title: 'Dasar-Dasar Python',
      description: 'Menyimpan nilai dan mengenali jenisnya.',
      lessons: [
        {
          id: 'variables',
          moduleId: 'm-dasar',
          worldId: 'world-1',
          title: 'Variabel: Menyimpan Nilai',
          summary: 'Belajar menyimpan data dengan nama yang bisa dipakai ulang.',
          estMinutes: 8,
          whatIsIt:
            'Variabel adalah nama yang menunjuk ke sebuah nilai di memori. Anggap saja seperti kotak berlabel: labelnya nama variabel, isinya nilai. Di Python kamu cukup menulis nama = nilai, tanpa perlu menyebutkan tipe datanya karena Python menebak otomatis.',
          analogy:
            'Bayangkan loker sekolah. Setiap loker punya nomor (nama variabel) dan isi (nilai). Kamu bisa mengambil isi loker, menggantinya dengan barang lain, atau memindahkan barang ke loker lain. Jika kamu menaruh barang baru di loker yang sama, barang lama tertimpa.',
          visualizer: 'variables',
          syntax: 'nama = "Ayu"\numur = 20\numur = 21\nprint(nama, umur)',
          steps: [
            {
              code: 'nama = "Ayu"',
              explanation:
                'Membuat variabel bernama nama dan menyimpan teks "Ayu" di dalamnya. Tanda = adalah "isi dengan", bukan "sama dengan".',
            },
            {
              code: 'umur = 20',
              explanation: 'Menyimpan bilangan bulat 20 ke variabel umur.',
            },
            {
              code: 'umur = 21',
              explanation:
                'Mengisi ulang umur dengan 21. Nilai 20 hilang karena tertimpa, seperti loker yang isinya diganti.',
            },
            {
              code: 'print(nama, umur)',
              explanation: 'Menampilkan isi kedua variabel: Ayu 21.',
            },
          ],
          experiment: {
            description:
              'Ganti nilai variabel dan lihat hasilnya. Coba juga membuat variabel baru lalu menampilkannya.',
            starterCode: 'nama = "Ayu"\numur = 20\numur = umur + 1\nprint("Nama:", nama)\nprint("Umur:", umur)',
          },
          commonMistakes: [
            {
              mistake: 'Memakai variabel sebelum diisi, misalnya print(skor).',
              fix: 'Beri nilai dulu: skor = 0, baru print(skor). Python akan menampilkan NameError jika variabel belum ada.',
            },
            {
              mistake: 'Menulis nama variabel dengan spasi: nilai akhir = 10.',
              fix: 'Gunakan garis bawah atau camelCase: nilai_akhir = 10.',
            },
            {
              mistake: 'Mengira = berarti perbandingan.',
              fix: 'Untuk membandingkan gunakan ==. Tanda = hanya untuk mengisi nilai.',
            },
          ],
          recap: [
            'Variabel adalah nama untuk sebuah nilai.',
            'Tanda = berarti mengisi, bukan membandingkan.',
            'Mengisi ulang variabel akan menimpa nilai lama.',
            'Nama variabel harus tanpa spasi dan sebaiknya deskriptif.',
          ],
          practice: [
            {
              id: 'p-var-1',
              type: 'multiple-choice',
              prompt: 'Setelah kode berikut, apa nilai dari x?\nx = 5\nx = x + 3',
              options: ['5', '3', '8', 'x + 3'],
              correct: 2,
              explanation:
                'x mulai bernilai 5, lalu x + 3 dihitung menjadi 8 dan disimpan kembali ke x. Nilai lama tertimpa.',
            },
            {
              id: 'p-var-2',
              type: 'true-false',
              prompt: 'Di Python, setiap variabel wajib dituliskan tipe datanya saat dibuat.',
              correct: 'false',
              explanation:
                'Python adalah bahasa dinamis: tipe data dikenali otomatis dari nilainya. Kamu cukup menulis nama = nilai.',
            },
          ],
          gameMode: 'brain-quiz',
          glossaryTerms: ['Variabel', 'Tipe Data'],
          explainDifferently: {
            simple: 'Variabel itu nama panggilan untuk sebuah nilai. Kamu bisa memanggil nilai itu lewat namanya.',
            analogy:
              'Seperti kontak di ponsel: nama "Ibu" terhubung ke nomor tertentu. Mengubah nomornya tidak mengubah namanya.',
            anotherExample: {
              code: 'skor = 0\nskor = skor + 10\nprint(skor)  # 10',
              note: 'Skor bertambah karena nilai lama dibaca, ditambah 10, lalu disimpan lagi dengan nama yang sama.',
            },
          },
        },
        {
          id: 'data-types',
          moduleId: 'm-dasar',
          worldId: 'world-1',
          title: 'Tipe Data: Mengenal Isi Variabel',
          summary: 'str, int, float, dan bool: jenis nilai yang paling sering dipakai.',
          estMinutes: 9,
          whatIsIt:
            'Setiap nilai di Python punya tipe data. Empat yang paling dasar: str untuk teks, int untuk bilangan bulat, float untuk bilangan desimal, dan bool untuk True/False. Fungsi type() memberitahu tipe sebuah nilai.',
          analogy:
            'Bayangkan wadah di dapur: botol untuk air, kotak untuk biskuit, dan kantong untuk buah. Isinya berbeda, wadahnya juga berbeda. Tipe data adalah jenis "wadah" dari sebuah nilai, dan menentukan operasi apa yang bisa dilakukan.',
          visualizer: 'data-types',
          syntax: 'nama = "Ayu"\numur = 20\ntinggi = 158.5\nis_siswa = True\n\nprint(type(nama))\nprint(type(umur))',
          steps: [
            { code: 'nama = "Ayu"', explanation: 'Teks diapit tanda kutip menghasilkan tipe str.' },
            { code: 'umur = 20', explanation: 'Bilangan bulat tanpa titik menghasilkan tipe int.' },
            { code: 'tinggi = 158.5', explanation: 'Bilangan dengan titik desimal menghasilkan tipe float.' },
            { code: 'is_siswa = True', explanation: 'True dan False (huruf besar) bertipe bool.' },
            {
              code: 'print(type(nama))',
              explanation: 'type() mengembalikan jenis nilai, di sini <class "str">.',
            },
          ],
          experiment: {
            description: 'Ubah nilai dan perhatikan tipe yang muncul. Coba juga print(type(10 / 2)) untuk melihat int berubah menjadi float.',
            starterCode: 'a = 10\nb = 2.5\nc = "10"\nd = False\n\nprint(type(a))\nprint(type(b))\nprint(type(c))\nprint(type(d))\nprint(type(a / 2))',
          },
          commonMistakes: [
            { mistake: 'Menulis "10" (teks) lalu menjumlahkannya dengan 5.', fix: 'Konversi dulu: int("10") + 5, atau simpan sebagai angka sejak awal.' },
            { mistake: 'Menulis true atau false dengan huruf kecil.', fix: 'Python memakai True dan False dengan huruf T dan F besar.' },
            { mistake: 'Mengira 10 / 2 menghasilkan int.', fix: 'Pembagian / selalu menghasilkan float (5.0). Gunakan // untuk pembagian bulat.' },
          ],
          recap: [
            'str = teks, int = bilangan bulat, float = desimal, bool = True/False.',
            'type() melihat tipe sebuah nilai.',
            'Tipe menentukan operasi yang valid: "a" + "b" berbeda dengan 1 + 2.',
            'Pembagian / selalu menghasilkan float.',
          ],
          practice: [
            {
              id: 'p-type-1',
              type: 'multiple-choice',
              prompt: 'Apa tipe data dari nilai 3.14?',
              options: ['int', 'float', 'str', 'bool'],
              correct: 1,
              explanation: '3.14 memiliki bagian desimal sehingga bertipe float.',
            },
            {
              id: 'p-type-2',
              type: 'fill-blank',
              prompt: 'Lengkapi: untuk mengecek tipe sebuah nilai, kita memakai fungsi ____(x).',
              correct: 'type',
              explanation: 'Fungsi type(x) mengembalikan tipe data dari x.',
            },
          ],
          gameMode: 'predict-output',
          glossaryTerms: ['Tipe Data', 'String', 'Integer', 'Float', 'Boolean'],
          explainDifferently: {
            simple: 'Tipe data adalah "jenis barang". Angka, teks, dan benar/salah diperlakukan berbeda oleh Python.',
            analogy: 'Sama seperti aplikasi: kolom angka hanya menerima angka, kolom teks menerima huruf.',
            anotherExample: {
              code: 'print(10 + 5)      # 15\nprint("10" + "5")  # 105',
              note: 'Angka dijumlahkan, teks digabungkan. Tipe data menentukan arti operator +.',
            },
          },
        },
      ],
    },
    {
      id: 'm-teks-logika',
      worldId: 'world-1',
      title: 'Teks, Angka & Logika',
      description: 'Mengolah teks, berhitung, dan membuat keputusan logis.',
      lessons: [
        {
          id: 'strings-numbers',
          moduleId: 'm-teks-logika',
          worldId: 'world-1',
          title: 'Teks dan Angka',
          summary: 'Menggabung teks, memformat output, dan mengubah tipe.',
          estMinutes: 8,
          whatIsIt:
            'Teks (str) dan angka (int/float) bisa diolah dengan cara berbeda. Teks bisa digabung dengan +, diulang dengan *, dan disisipi nilai memakai f-string. Angka bisa dihitung. Untuk mencampurnya, konversi dulu dengan str(), int(), atau float().',
          analogy:
            'Seperti menulis undangan: kalimat "Halo, " dan nama "Ayu" disambung menjadi satu kalimat. Tapi kalau kamu ingin mengalikan dua nama, itu tidak masuk akal. Setiap jenis bahan punya cara pengolahan sendiri.',
          syntax: 'nama = "Ayu"\numur = 20\n\nsapaan = "Halo, " + nama\ninfo = f"{nama} berumur {umur} tahun"\nprint(sapaan)\nprint(info)\nprint(len(nama))',
          steps: [
            { code: 'sapaan = "Halo, " + nama', explanation: 'Operator + pada teks menggabungkan (concatenate) dua string.' },
            { code: 'info = f"{nama} berumur {umur} tahun"', explanation: 'Huruf f di depan kutip membuat f-string: ekspresi di dalam {} dihitung lalu disisipkan sebagai teks.' },
            { code: 'print(sapaan)', explanation: 'Menampilkan hasil gabungan: Halo, Ayu.' },
            { code: 'print(len(nama))', explanation: 'len() menghitung jumlah karakter, "Ayu" punya 3 karakter.' },
          ],
          experiment: {
            description: 'Coba ubah nama dan umur, lalu bandingkan hasil f-string dengan penggabungan biasa.',
            starterCode: 'nama = "Ayu"\numur = 20\n\nprint("Halo, " + nama)\nprint(f"Halo, {nama}! Umurmu {umur} tahun.")\nprint("Umur 5 tahun lagi:", umur + 5)\nprint("Teks angka:", "20" + "5")',
          },
          commonMistakes: [
            { mistake: 'Mencoba "Umur: " + 20.', fix: 'Konversi dulu: "Umur: " + str(20), atau pakai f-string f"Umur: {20}".' },
            { mistake: 'Mengira "10" + 5 berhasil.', fix: 'Teks dan angka tidak bisa digabung langsung. Gunakan int("10") + 5.' },
            { mistake: 'Lupa huruf f di depan kutip.', fix: 'Tanpa f, {nama} akan tampil apa adanya, bukan diganti nilainya.' },
          ],
          recap: [
            '+ menggabung teks, bukan menjumlahkan isinya.',
            'f-string memudahkan menyisipkan nilai ke dalam teks.',
            'Konversi tipe dengan str(), int(), dan float().',
            'len() menghitung panjang teks atau elemen.',
          ],
          practice: [
            {
              id: 'p-str-1',
              type: 'multiple-choice',
              prompt: 'Apa hasil dari print("2" + "3")?',
              options: ['5', '23', 'Error', '"2" + "3"'],
              correct: 1,
              explanation: 'Keduanya teks, jadi + menggabungkan menjadi "23", bukan menjumlahkan menjadi 5.',
            },
            {
              id: 'p-str-2',
              type: 'fill-blank',
              prompt: 'Lengkapi agar menampilkan Halo Ayu: print(f"Halo ____").',
              correct: '{nama}',
              explanation: 'Dalam f-string, kurung kurawal {} menyisipkan nilai variabel.',
            },
          ],
          gameMode: 'code-completion',
          glossaryTerms: ['String', 'Integer', 'Float'],
          explainDifferently: {
            simple: 'Teks dan angka itu beda bahan. "5" adalah tulisan, 5 adalah angka. Untuk menggabungkannya, ubah dulu salah satunya.',
            analogy: 'Seperti nomor rumah di papan jalan: "12" hanyalah tulisan, bukan angka yang bisa dikurangi.',
            anotherExample: {
              code: 'umur = "20"\numur_asli = int(umur)\nprint(umur_asli + 1)  # 21',
              note: 'Teks "20" diubah menjadi angka 20 terlebih dahulu dengan int().',
            },
          },
        },
        {
          id: 'booleans-operators',
          moduleId: 'm-teks-logika',
          worldId: 'world-1',
          title: 'Boolean dan Operator',
          summary: 'Perbandingan, operator logika, dan nilai benar/salah.',
          estMinutes: 9,
          whatIsIt:
            'Boolean hanya punya dua nilai: True dan False. Perbandingan (==, !=, >, <, >=, <=) menghasilkan boolean. Boolean bisa digabung dengan and, or, dan not. Operator aritmatika (+, -, *, /, %, //, **) bekerja pada angka.',
          analogy:
            'Seperti menjawab pertanyaan "apakah hujan AND saya bawa payung?". Jika salah satu syarat tidak terpenuhi, and menghasilkan salah. or cukup salah satu terpenuhi. not membalik jawaban.',
          visualizer: 'operators',
          syntax: 'umur = 20\npunya_ktp = True\n\nprint(umur >= 17)          # True\nprint(umur >= 17 and punya_ktp)\nprint(not punya_ktp)\nprint(17 % 5)               # sisa bagi\nprint(2 ** 3)               # pangkat',
          steps: [
            { code: 'umur = 20', explanation: 'Menyimpan angka 20.' },
            { code: 'print(umur >= 17)', explanation: 'Perbandingan menghasilkan boolean True karena 20 lebih besar atau sama dengan 17.' },
            { code: 'print(umur >= 17 and punya_ktp)', explanation: 'and bernilai True hanya jika kedua sisi True.' },
            { code: 'print(not punya_ktp)', explanation: 'not membalik nilai: True menjadi False.' },
            { code: 'print(17 % 5)', explanation: 'Modulo % memberi sisa pembagian: 17 dibagi 5 sisa 2.' },
            { code: 'print(2 ** 3)', explanation: '** adalah pangkat: 2 pangkat 3 = 8.' },
          ],
          experiment: {
            description: 'Ubah umur dan punya_ktp, lalu tebak hasil setiap baris sebelum menjalankannya.',
            starterCode: 'umur = 16\npunya_ktp = False\n\nprint(umur >= 17)\nprint(umur >= 17 and punya_ktp)\nprint(umur >= 17 or punya_ktp)\nprint(not punya_ktp)\nprint(10 // 3)\nprint(10 % 3)',
          },
          commonMistakes: [
            { mistake: 'Menulis if umur = 17.', fix: 'Gunakan == untuk membandingkan dan = untuk mengisi.' },
            { mistake: 'Mengira and dan or sama saja.', fix: 'and butuh keduanya benar, or cukup salah satu benar.' },
            { mistake: 'Mengira 10 / 3 menghasilkan 3.', fix: '10 / 3 = 3.333..., gunakan 10 // 3 untuk hasil bulat 3.' },
          ],
          recap: [
            'Perbandingan menghasilkan True atau False.',
            'and, or, not menggabungkan boolean.',
            '% memberi sisa bagi, // membagi bulat, ** memangkatkan.',
            '== membandingkan, = mengisi nilai.',
          ],
          practice: [
            {
              id: 'p-bool-1',
              type: 'multiple-choice',
              prompt: 'Apa hasil dari 10 % 3?',
              options: ['3', '1', '0.33', '30'],
              correct: 1,
              explanation: '10 dibagi 3 adalah 3 sisa 1, jadi 10 % 3 = 1.',
            },
            {
              id: 'p-bool-2',
              type: 'true-false',
              prompt: 'Ekspresi True or False bernilai True.',
              correct: 'true',
              explanation: 'or bernilai True jika minimal salah satu sisi True. Di sini sisi kiri sudah True.',
            },
          ],
          gameMode: 'logic-lab',
          glossaryTerms: ['Boolean', 'Operator', 'Kondisi'],
          explainDifferently: {
            simple: 'Boolean adalah jawaban ya/tidak. Operator logika menggabungkan beberapa jawaban ya/tidak.',
            analogy: 'Syarat masuk klub: "minimal 17 tahun DAN membawa kartu". Keduanya harus terpenuhi.',
            anotherExample: {
              code: 'hujan = True\npayung = False\nprint(hujan and payung)  # False',
              note: 'Meskipun hujan, tanpa payung hasil gabungan and tetap False.',
            },
          },
        },
      ],
    },
    {
      id: 'm-alur',
      worldId: 'world-1',
      title: 'Kontrol Alur',
      description: 'Membuat program mengambil keputusan dan mengulang pekerjaan.',
      lessons: [
        {
          id: 'conditionals',
          moduleId: 'm-alur',
          worldId: 'world-1',
          title: 'If, Elif, Else',
          summary: 'Membuat program memilih jalur berdasarkan kondisi.',
          estMinutes: 10,
          whatIsIt:
            'Percabangan membuat program menjalankan blok kode tertentu hanya jika kondisi terpenuhi. if mengecek kondisi pertama, elif mengecek kondisi berikutnya, dan else menangkap semua kemungkinan sisanya. Blok kode ditandai dengan indentasi (4 spasi).',
          analogy:
            'Seperti memilih jalur di jalan bercabang: jika jalan utama macet, coba jalur alternatif; jika itu juga macet, tunggu di rumah. Program memeriksa satu syarat demi satu syarat dari atas ke bawah.',
          visualizer: 'conditionals',
          syntax: 'nilai = 82\n\nif nilai >= 90:\n    print("A")\nelif nilai >= 75:\n    print("B")\nelse:\n    print("C")',
          steps: [
            { code: 'nilai = 82', explanation: 'Menyiapkan data yang akan diperiksa.' },
            { code: 'if nilai >= 90:', explanation: 'Cek pertama: 82 >= 90 salah, jadi blok ini dilewati.' },
            { code: 'elif nilai >= 75:', explanation: 'Cek kedua: 82 >= 75 benar, jadi print("B") dijalankan.' },
            { code: 'else:', explanation: 'Karena sudah ada kondisi yang benar, else dilewati. else hanya jalan bila semua kondisi sebelumnya salah.' },
          ],
          experiment: {
            description: 'Ubah nilai dan perhatikan huruf yang muncul. Coba nilai 65, 82, dan 95.',
            starterCode: 'nilai = 82\n\nif nilai >= 90:\n    print("Grade A")\nelif nilai >= 75:\n    print("Grade B")\nelse:\n    print("Grade C")',
          },
          commonMistakes: [
            { mistake: 'Lupa titik dua setelah if nilai >= 75', fix: 'Tambahkan : di akhir baris kondisi.' },
            { mistake: 'Tidak memberi indentasi pada blok di bawah if.', fix: 'Gunakan 4 spasi konsisten. Python memakai indentasi sebagai penanda blok.' },
            { mistake: 'Menulis else if.', fix: 'Di Python gunakan elif.' },
          ],
          recap: [
            'if menjalankan blok saat kondisi True.',
            'elif dicek hanya jika kondisi sebelumnya False.',
            'else menangani semua kasus sisa.',
            'Indentasi menentukan blok kode.',
          ],
          practice: [
            {
              id: 'p-cond-1',
              type: 'multiple-choice',
              prompt: 'Dengan nilai = 70, apa yang dicetak?\nif nilai >= 75:\n    print("Lulus")\nelse:\n    print("Remedial")',
              options: ['Lulus', 'Remedial', 'Keduanya', 'Tidak ada'],
              correct: 1,
              explanation: '70 >= 75 salah, sehingga blok else dijalankan dan mencetak Remedial.',
            },
            {
              id: 'p-cond-2',
              type: 'true-false',
              prompt: 'elif bisa digunakan tanpa if sebelumnya.',
              correct: 'false',
              explanation: 'elif selalu terkait dengan if di atasnya. Tanpa if, Python menampilkan SyntaxError.',
            },
          ],
          gameMode: 'predict-output',
          glossaryTerms: ['Kondisi'],
          explainDifferently: {
            simple: 'if adalah pintu bersyarat: hanya terbuka jika syaratnya benar. else adalah pintu cadangan.',
            analogy: 'Seperti memilih menu restoran: kalau ada ayam goreng pilih itu, kalau tidak ada pilih nasi goreng, kalau semuanya habis baru pilih yang lain.',
            anotherExample: {
              code: 'umur = 15\nif umur >= 17:\n    print("Boleh buat SIM")\nelse:\n    print("Belum cukup umur")',
              note: 'Hanya satu cabang yang dijalankan, tergantung kondisi.',
            },
          },
        },
        {
          id: 'for-loops',
          moduleId: 'm-alur',
          worldId: 'world-1',
          title: 'For Loop',
          summary: 'Mengulang kode untuk setiap item dalam koleksi.',
          estMinutes: 9,
          whatIsIt:
            'for loop mengulang blok kode untuk setiap elemen dari iterable (list, string, range, dan lain-lain). Kamu tidak perlu mengurus penghitung secara manual: Python mengambil item satu per satu sampai habis.',
          analogy:
            'Seperti memeriksa setiap lembar tugas dalam tumpukan: ambil satu, periksa, taruh, ambil berikutnya. Begitu tumpukan habis, kamu berhenti.',
          visualizer: 'loops',
          syntax: 'total = 0\n\nfor angka in [3, 5, 2]:\n    total = total + angka\n    print("Sekarang:", total)\n\nprint("Total akhir:", total)',
          steps: [
            { code: 'total = 0', explanation: 'Wadah penampung dimulai dari nol.' },
            { code: 'for angka in [3, 5, 2]:', explanation: 'Setiap putaran, angka berisi item berikutnya: 3, lalu 5, lalu 2.' },
            { code: 'total = total + angka', explanation: 'Menambahkan item saat ini ke total.' },
            { code: 'print("Sekarang:", total)', explanation: 'Dijalankan di dalam loop, jadi tampil tiga kali.' },
            { code: 'print("Total akhir:", total)', explanation: 'Tanpa indentasi, jadi hanya jalan sekali setelah loop selesai.' },
          ],
          experiment: {
            description: 'Ubah list angka dan tebak total akhirnya sebelum menjalankan. Coba juga range(1, 5).',
            starterCode: 'total = 0\nfor angka in [3, 5, 2]:\n    total += angka\n    print("Sekarang:", total)\nprint("Total akhir:", total)\n\nfor i in range(1, 5):\n    print("i =", i)',
          },
          commonMistakes: [
            { mistake: 'Menulis for di akhir baris tanpa titik dua.', fix: 'Tambahkan : seperti for angka in data:' },
            { mistake: 'Lupa indentasi isi loop.', fix: 'Isi loop harus diindentasi 4 spasi.' },
            { mistake: 'Mengira range(5) berisi 1 sampai 5.', fix: 'range(5) menghasilkan 0, 1, 2, 3, 4.' },
          ],
          recap: [
            'for mengulang untuk setiap item iterable.',
            'range(n) menghasilkan 0 sampai n-1.',
            'Indentasi menentukan kode mana yang ikut diulang.',
            'Variabel loop berisi item saat ini.',
          ],
          practice: [
            {
              id: 'p-for-1',
              type: 'multiple-choice',
              prompt: 'Apa output dari:\nfor i in range(3):\n    print(i)',
              options: ['1 2 3', '0 1 2', '0 1 2 3', '3'],
              correct: 1,
              explanation: 'range(3) menghasilkan 0, 1, 2. Masing-masing dicetak pada baris sendiri.',
            },
            {
              id: 'p-for-2',
              type: 'fill-blank',
              prompt: 'Agar loop berjalan 5 kali mulai dari 0, gunakan for i in ____(5):',
              correct: 'range',
              explanation: 'range(5) menghasilkan urutan 0 sampai 4, yaitu 5 angka.',
            },
          ],
          gameMode: 'code-puzzle',
          glossaryTerms: ['Iterable', 'Iterasi'],
          explainDifferently: {
            simple: 'for loop berarti "untuk setiap item, lakukan ini". Kamu tidak perlu menyebut berapa kali; Python mengikuti panjang koleksinya.',
            analogy: 'Seperti mencuci setiap piring di tumpukan: satu per satu sampai tumpukan habis.',
            anotherExample: {
              code: 'for huruf in "ABC":\n    print(huruf)',
              note: 'String juga iterable: setiap karakter dicetak bergantian.',
            },
          },
        },
        {
          id: 'while-loops',
          moduleId: 'm-alur',
          worldId: 'world-1',
          title: 'While Loop',
          summary: 'Mengulang selama kondisi masih benar.',
          estMinutes: 8,
          whatIsIt:
            'while loop terus mengulang selama kondisinya True. Cocok saat jumlah pengulangan belum pasti, misalnya menunggu input yang valid. Pastikan ada sesuatu yang berubah agar kondisi akhirnya menjadi False, kalau tidak loop akan berjalan selamanya.',
          analogy:
            'Seperti mengisi ember sampai penuh: terus menuang selama ember belum penuh. Begitu penuh, berhenti. Jika kamu tidak pernah berhenti menuang, airnya tumpah terus.',
          visualizer: 'loops',
          syntax: 'hitung = 3\n\nwhile hitung > 0:\n    print("Sisa:", hitung)\n    hitung = hitung - 1\n\nprint("Selesai!")',
          steps: [
            { code: 'hitung = 3', explanation: 'Kondisi awal.' },
            { code: 'while hitung > 0:', explanation: 'Periksa kondisi sebelum setiap putaran. 3 > 0 benar, lanjut.' },
            { code: 'print("Sisa:", hitung)', explanation: 'Menampilkan nilai saat ini.' },
            { code: 'hitung = hitung - 1', explanation: 'Penting! Nilai berkurang sehingga loop bisa berhenti.' },
            { code: 'print("Selesai!")', explanation: 'Dijalankan setelah kondisi menjadi False (hitung = 0).' },
          ],
          experiment: {
            description: 'Ubah nilai awal. Hati-hati: jika kamu menghapus baris hitung = hitung - 1, loop tidak akan berhenti (infinite loop).',
            starterCode: 'hitung = 3\nwhile hitung > 0:\n    print("Sisa:", hitung)\n    hitung -= 1\nprint("Selesai!")',
          },
          commonMistakes: [
            { mistake: 'Lupa mengubah variabel kondisi.', fix: 'Pastikan ada perubahan di dalam loop, misalnya hitung -= 1.' },
            { mistake: 'Menggunakan while padahal jumlah putaran sudah pasti.', fix: 'Gunakan for range() jika jumlahnya jelas.' },
            { mistake: 'Kondisi selalu True seperti while True tanpa break.', fix: 'Tambahkan break ketika tujuan tercapai.' },
          ],
          recap: [
            'while mengulang selama kondisi True.',
            'Perbarui variabel kondisi agar loop berhenti.',
            'Hati-hati infinite loop.',
            'break menghentikan loop lebih awal.',
          ],
          practice: [
            {
              id: 'p-while-1',
              type: 'multiple-choice',
              prompt: 'Berapa kali "Hai" dicetak?\nn = 0\nwhile n < 3:\n    print("Hai")\n    n += 1',
              options: ['0 kali', '3 kali', '4 kali', 'Tak terhingga'],
              correct: 1,
              explanation: 'n bernilai 0, 1, 2 saat kondisi < 3 benar. Setelah n menjadi 3 loop berhenti. Total 3 kali.',
            },
            {
              id: 'p-while-2',
              type: 'true-false',
              prompt: 'while True: akan terus berjalan kecuali dihentikan dengan break.',
              correct: 'true',
              explanation: 'Kondisi True tidak pernah berubah sendiri, jadi butuh break atau return untuk keluar.',
            },
          ],
          gameMode: 'bug-hunter',
          glossaryTerms: ['Iterasi', 'Kondisi'],
          explainDifferently: {
            simple: 'while = "selama masih benar, ulangi". for = "untuk setiap item".',
            analogy: 'Seperti menunggu bus: selama belum datang, kamu tetap menunggu di halte.',
            anotherExample: {
              code: 'pin = ""\nwhile pin != "1234":\n    pin = input("Masukkan PIN: ")\nprint("Berhasil")',
              note: 'Loop berhenti ketika pengguna memasukkan PIN yang benar.',
            },
          },
        },
      ],
    },
    {
      id: 'm-fungsi',
      worldId: 'world-1',
      title: 'Fungsi',
      description: 'Mengemas kode agar bisa dipakai ulang.',
      lessons: [
        {
          id: 'functions',
          moduleId: 'm-fungsi',
          worldId: 'world-1',
          title: 'Fungsi, Parameter, dan Return',
          summary: 'Membuat blok kode bernama yang menerima input dan mengembalikan hasil.',
          estMinutes: 11,
          whatIsIt:
            'Fungsi adalah blok kode bernama yang mengerjakan satu tugas. Dibuat dengan def, bisa menerima parameter, dan mengembalikan nilai dengan return. Fungsi membuat kode lebih rapi, bisa dipakai ulang, dan mudah diuji.',
          analogy:
            'Seperti mesin jus: kamu memasukkan buah (argumen), mesin bekerja (isi fungsi), lalu keluar jus (return). Mesin yang sama bisa dipakai berkali-kali dengan bahan berbeda.',
          visualizer: 'functions',
          syntax: 'def hitung_luas(panjang, lebar):\n    luas = panjang * lebar\n    return luas\n\nhasil = hitung_luas(4, 5)\nprint(hasil)  # 20',
          steps: [
            { code: 'def hitung_luas(panjang, lebar):', explanation: 'Mendefinisikan fungsi bernama hitung_luas dengan dua parameter. Blok ini belum dijalankan.' },
            { code: 'luas = panjang * lebar', explanation: 'Variabel lokal di dalam fungsi, hanya hidup selama fungsi berjalan.' },
            { code: 'return luas', explanation: 'Mengirim hasil kembali ke pemanggil dan mengakhiri fungsi.' },
            { code: 'hasil = hitung_luas(4, 5)', explanation: 'Memanggil fungsi dengan argumen 4 dan 5. panjang = 4, lebar = 5.' },
            { code: 'print(hasil)', explanation: 'Mencetak nilai yang dikembalikan, yaitu 20.' },
          ],
          experiment: {
            description: 'Ubah argumen dan tambahkan fungsi baru. Coba panggil hitung_luas tanpa argumen untuk melihat error.',
            starterCode: 'def hitung_luas(panjang, lebar):\n    luas = panjang * lebar\n    return luas\n\nprint(hitung_luas(4, 5))\nprint(hitung_luas(10, 2))\n\nhasil = hitung_luas(3, 3)\nprint("Hasil:", hasil)',
          },
          commonMistakes: [
            { mistake: 'Lupa return sehingga hasilnya None.', fix: 'Tambahkan return nilai di akhir fungsi jika ingin mengembalikan hasil.' },
            { mistake: 'Memakai print di dalam fungsi lalu mengira nilainya bisa dihitung.', fix: 'print hanya menampilkan; gunakan return agar nilainya bisa dipakai.' },
            { mistake: 'Mengira parameter dan argumen sama.', fix: 'Parameter ada di definisi (panjang, lebar), argumen adalah nilai saat memanggil (4, 5).' },
          ],
          recap: [
            'def membuat fungsi, diikuti nama dan parameter.',
            'return mengembalikan nilai ke pemanggil.',
            'Fungsi tanpa return menghasilkan None.',
            'Variabel di dalam fungsi bersifat lokal (scope).',
          ],
          practice: [
            {
              id: 'p-func-1',
              type: 'multiple-choice',
              prompt: 'Apa yang dicetak?\ndef kali(a, b):\n    return a * b\nprint(kali(3, 4))',
              options: ['12', '7', 'None', 'Error'],
              correct: 0,
              explanation: 'Fungsi mengembalikan 3 * 4 = 12, lalu print menampilkannya.',
            },
            {
              id: 'p-func-2',
              type: 'fill-blank',
              prompt: 'Agar fungsi mengembalikan nilai, gunakan kata kunci ____.',
              correct: 'return',
              explanation: 'return mengirim nilai kembali ke kode yang memanggil fungsi.',
            },
          ],
          gameMode: 'code-completion',
          glossaryTerms: ['Fungsi', 'Parameter', 'Argumen', 'Return', 'Scope'],
          explainDifferently: {
            simple: 'Fungsi itu resep bernama. Kamu memberi bahan (argumen), resep dijalankan, hasilnya keluar (return).',
            analogy: 'Seperti tombol di mesin kopi: tekan tombol "latte" (panggil fungsi), mesin mengolah (isi fungsi), keluar latte (return).',
            anotherExample: {
              code: 'def sapa(nama):\n    return f"Halo, {nama}!"\n\nprint(sapa("Ayu"))\nprint(sapa("Budi"))',
              note: 'Satu fungsi dipakai dua kali dengan argumen berbeda.',
            },
          },
        },
      ],
    },
  ],
}
