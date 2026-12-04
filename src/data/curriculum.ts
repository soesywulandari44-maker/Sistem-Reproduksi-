export type ZoneId = 'zona1' | 'zona2' | 'zona3' | 'zona4';

export type MovementMechanic = 'Berlari' | 'Meloncat' | 'Berenang';

export interface OrganInfo {
  id: string;
  system: 'pria' | 'wanita';
  name: string;
  latinOrAlt: string;
  summary: string;
  functionDetail: string;
  processLink: string;
  colorHex: string;
  cameraOffset: [number, number, number];
}

export interface QuizOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface MissionData {
  id: string;
  zoneId: ZoneId;
  order: number;
  title: string;
  mechanic: MovementMechanic;
  type: 'identifikasi' | 'konsep' | 'perhitungan' | 'penerapan';
  prompt: string;
  hint?: string;
  hasMenstrualCalculator?: boolean;
  options: QuizOption[];
  points: number;
  position: [number, number, number];
}

export interface ZoneInfo {
  id: ZoneId;
  code: string;
  title: string;
  subtitle: string;
  mechanic: MovementMechanic;
  objective: string;
  spawnPoint: [number, number, number];
  accentColor: string;
}

export const ZONES: ZoneInfo[] = [
  {
    id: 'zona1',
    code: 'Zona 01',
    title: 'Plaza Anatomi Pria',
    subtitle: 'Pengenalan & Struktur Organ Reproduksi Pria',
    mechanic: 'Berlari',
    objective: 'Berlari menjelajahi model 3D sistem reproduksi pria dan identifikasi fungsi testis, epididimis, serta saluran reproduksi.',
    spawnPoint: [0, 0.2, 8],
    accentColor: '#0284C7',
  },
  {
    id: 'zona2',
    code: 'Zona 02',
    title: 'Jembatan Gametogenesis & Pulau Wanita',
    subtitle: 'Loncatan Pembelahan Sel & Anatomi Reproduksi Wanita',
    mechanic: 'Meloncat',
    objective: 'Meloncati platform kromosom, hitung hasil spermatogenesis & oogenesis, serta eksplorasi model 3D ovarium, tuba fallopi, dan uterus.',
    spawnPoint: [0, 0.2, -16],
    accentColor: '#D97706',
  },
  {
    id: 'zona3',
    code: 'Zona 03',
    title: 'Terowongan Cairan Biologis',
    subtitle: 'Menyelam: Fertilisasi & Siklus Menstruasi',
    mechanic: 'Berenang',
    objective: 'Berenang menembus cairan biologis untuk mengamati proses fertilisasi di tuba fallopi dan menghitung fase serta hari ovulasi siklus menstruasi.',
    spawnPoint: [0, -0.4, -48],
    accentColor: '#0D9488',
  },
  {
    id: 'zona4',
    code: 'Zona 04',
    title: 'Taman Hidup Sehat',
    subtitle: 'Penerapan Kebersihan & Kesehatan Organ Reproduksi',
    mechanic: 'Berlari',
    objective: 'Naik ke plaza kesehatan dan terapkan kebiasaan bersih, sehat, serta pencegahan gangguan sistem reproduksi dalam kehidupan sehari-hari.',
    spawnPoint: [0, 1.2, -83],
    accentColor: '#059669',
  },
];

export const ORGANS: OrganInfo[] = [
  // Sistem Reproduksi Pria
  {
    id: 'testis',
    system: 'pria',
    name: 'Testis',
    latinOrAlt: 'Gonad Pria (Sepasang)',
    summary: 'Kelenjar kelamin pria penghasil sel sperma dan hormon testosteron.',
    functionDetail:
      'Di dalam testis terdapat tubulus seminiferus yang menjadi tempat berlangsungnya spermatogenesis (pembentukan spermatozoa) serta sel Leydig penghasil hormon testosteron.',
    processLink: 'Spermatogenesis (2n -> 4 spermatozoa haploid n)',
    colorHex: '#E07A5F',
    cameraOffset: [2.8, 2.2, 4.2],
  },
  {
    id: 'skrotum',
    system: 'pria',
    name: 'Skrotum',
    latinOrAlt: 'Kantung Pelindung Testis',
    summary: 'Kantung kulit pelindung yang mengatur suhu optimum testis.',
    functionDetail:
      'Menjaga suhu testis sekitar 2°C lebih rendah dari suhu inti tubuh (±35°C) agar proses pembentukan sperma (spermatogenesis) berjalan optimal.',
    processLink: 'Termoregulasi pembentukan sel kelamin jantan',
    colorHex: '#94A3B8',
    cameraOffset: [3.2, 1.8, 4.4],
  },
  {
    id: 'epididimis',
    system: 'pria',
    name: 'Epididimis',
    latinOrAlt: 'Saluran Berkelok di Atas Testis',
    summary: 'Tempat pematangan dan penyimpanan sementara sel sperma.',
    functionDetail:
      'Sperma yang baru dibentuk di testis belum mampu bergerak aktif. Di epididimis, sperma mengalami pematangan hingga mampu berenang (motil) dan disimpan sementara.',
    processLink: 'Pematangan fisiologis spermatozoa',
    colorHex: '#F59E0B',
    cameraOffset: [2.6, 2.6, 3.8],
  },
  {
    id: 'vas_deferens',
    system: 'pria',
    name: 'Vas Deferens',
    latinOrAlt: 'Saluran Panjang Penghubung',
    summary: 'Menyalurkan sperma matang dari epididimis menuju uretra.',
    functionDetail:
      'Saluran lurus berotot yang mengarahkan sperma dari kantung skrotum naik menuju rongga panggul hingga bertemu saluran kelenjar aksesori.',
    processLink: 'Transportasi sperma menuju saluran ejakulasi',
    colorHex: '#38BDF8',
    cameraOffset: [3.5, 3.2, 4.5],
  },
  {
    id: 'kelenjar_aksesori',
    system: 'pria',
    name: 'Vesikula Seminalis & Prostat',
    latinOrAlt: 'Kelenjar Aksesori Reproduksi',
    summary: 'Menghasilkan cairan semen pemberi nutrisi dan pelindung sperma.',
    functionDetail:
      'Vesikula seminalis menyekresikan cairan kaya fruktosa (sumber energi gerak sperma), sedangkan kelenjar prostat menghasilkan cairan bersifat basa untuk menetralkan kondisi asam.',
    processLink: 'Pembentukan cairan semen & suplai energi ATP sperma',
    colorHex: '#A78BFA',
    cameraOffset: [3.2, 3.4, 4.2],
  },
  {
    id: 'uretra',
    system: 'pria',
    name: 'Uretra & Penis',
    latinOrAlt: 'Saluran Akhir Reproduksi',
    summary: 'Saluran keluarnya cairan semen (sperma) serta urine secara bergantian.',
    functionDetail:
      'Uretra adalah saluran akhir yang membentang di dalam organ kopulasi (penis), dilengkapi katup pengatur sehingga urine dan semen tidak keluar bersamaan.',
    processLink: 'Penyaluran sel kelamin keluar tubuh',
    colorHex: '#60A5FA',
    cameraOffset: [3.6, 2.5, 4.6],
  },

  // Sistem Reproduksi Wanita
  {
    id: 'ovarium',
    system: 'wanita',
    name: 'Ovarium',
    latinOrAlt: 'Indung Telur (Kiri & Kanan)',
    summary: 'Menghasilkan sel telur (ovum) serta hormon estrogen dan progesteron.',
    functionDetail:
      'Setiap bulan, satu folikel di dalam ovarium matang dan melepaskan satu sel telur (ovulasi). Ovarium juga mengatur ciri kelamin sekunder dan siklus menstruasi melalui hormon.',
    processLink: 'Oogenesis & sekresi estrogen/progesteron',
    colorHex: '#F59E0B',
    cameraOffset: [3.6, 2.8, 4.5],
  },
  {
    id: 'tuba_fallopi',
    system: 'wanita',
    name: 'Tuba Fallopi (Oviduk)',
    latinOrAlt: 'Saluran Telur & Fimbriae',
    summary: 'Tempat terjadinya fertilisasi dan penyalur ovum menuju rahim.',
    functionDetail:
      'Ujungnya memiliki rumbai fimbriae yang menangkap ovum saat ovulasi. Di bagian ampula tuba fallopi inilah sel sperma bertemu dan membuahi ovum membentuk zigot.',
    processLink: 'Lokasi utama Fertilisasi (Pembuahan)',
    colorHex: '#38BDF8',
    cameraOffset: [3.4, 3.2, 4.4],
  },
  {
    id: 'uterus',
    system: 'wanita',
    name: 'Uterus (Rahim) & Endometrium',
    latinOrAlt: 'Organ Berotot Berbentuk Pir Terbalik',
    summary: 'Tempat menempel (implantasi) dan berkembangnya embrio hingga janin.',
    functionDetail:
      'Dinding terdalam rahim disebut endometrium yang menebal untuk persiapan kehamilan. Jika tidak terjadi pembuahan, lapisan endometrium ini meluruh sebagai darah menstruasi.',
    processLink: 'Implantasi embrio & perubahan siklus menstruasi',
    colorHex: '#FB7185',
    cameraOffset: [3.0, 2.9, 4.6],
  },
  {
    id: 'serviks_vagina',
    system: 'wanita',
    name: 'Serviks & Vagina',
    latinOrAlt: 'Leher Rahim & Saluran Kelahiran',
    summary: 'Penghubung rahim ke luar tubuh, jalan lahir alami, dan keluarnya darah haid.',
    functionDetail:
      'Serviks adalah leher rahim yang memproduksi mukus pelindung dan melebar saat persalinan. Vagina merupakan saluran elastis jalan keluar bayi serta aliran darah menstruasi.',
    processLink: 'Saluran kelahiran & peluruhan menstruasi',
    colorHex: '#C084FC',
    cameraOffset: [3.2, 2.0, 4.6],
  },
];

export const MISSIONS: MissionData[] = [
  // ZONA 1: PRIA
  {
    id: 'm1_testis_suhu',
    zoneId: 'zona1',
    order: 1,
    title: 'Misi 1: Pengatur Suhu Sperma',
    mechanic: 'Berlari',
    type: 'identifikasi',
    prompt:
      'Mengapa testis pada manusia berada di dalam kantung skrotum di luar rongga perut?',
    hint: 'Periksa label Testis & Skrotum pada model 3D sistem reproduksi pria di sebelahmu.',
    options: [
      {
        id: 'a',
        label: 'Menjaga suhu testis ±2°C lebih rendah dari suhu tubuh agar spermatogenesis optimal',
        isCorrect: true,
        feedback:
          'Tepat! Pembentukan sel sperma (spermatogenesis) membutuhkan suhu sekitar 34–35°C, yaitu lebih rendah daripada suhu inti tubuh (37°C). Skrotum berkontraksi atau mengendur untuk menjaga suhu ini.',
      },
      {
        id: 'b',
        label: 'Agar testis dapat memproduksi cairan semen berwarna putih',
        isCorrect: false,
        feedback:
          'Kurang tepat. Cairan semen diproduksi oleh kelenjar aksesori (vesikula seminalis, prostat, dan Cowper), bukan karena posisi skrotum.',
      },
      {
        id: 'c',
        label: 'Sebagai tempat pematangan akhir sperma sebelum menuju vas deferens',
        isCorrect: false,
        feedback:
          'Belum tepat. Tempat pematangan dan penyimpanan sementara sperma adalah epididimis, bukan fungsi utama posisi skrotum.',
      },
    ],
    points: 100,
    position: [-5.5, 0.2, 2.5],
  },
  {
    id: 'm2_saluran_pria',
    zoneId: 'zona1',
    order: 2,
    title: 'Misi 2: Jalur Perjalanan Sperma',
    mechanic: 'Berlari',
    type: 'konsep',
    prompt:
      'Urutan jalur perjalanan sperma yang benar mulai dari tempat pembentukannya hingga keluar tubuh adalah...',
    hint: 'Ikuti alur warna dari bola testis → lilitan di atasnya → saluran lengkung biru → saluran akhir.',
    options: [
      {
        id: 'a',
        label: 'Testis → Vas deferens → Epididimis → Uretra',
        isCorrect: false,
        feedback:
          'Urutan terbalik di tengah! Sperma dari testis harus masuk ke epididimis terlebih dahulu untuk dimatangkan sebelum naik melalui vas deferens.',
      },
      {
        id: 'b',
        label: 'Testis → Epididimis → Vas deferens → Uretra',
        isCorrect: true,
        feedback:
          'Benar sekali! Sperma dibentuk di tubulus seminiferus testis, dimatangkan di epididimis, disalurkan oleh vas deferens, mendapat cairan dari kelenjar aksesori, lalu keluar melalui uretra.',
      },
      {
        id: 'c',
        label: 'Epididimis → Testis → Prostat → Uretra',
        isCorrect: false,
        feedback:
          'Belum tepat. Testis adalah pabrik pembentuk sperma yang pertama, sedangkan prostat adalah kelenjar penghasil cairan semen (bukan saluran utama).',
      },
    ],
    points: 100,
    position: [5.5, 0.2, -3.5],
  },

  // ZONA 2: MELONCAT GAMETOGENESIS & WANITA
  {
    id: 'm3_hitung_gamet',
    zoneId: 'zona2',
    order: 3,
    title: 'Misi 3: Hitung Hasil Gametogenesis',
    mechanic: 'Meloncat',
    type: 'perhitungan',
    prompt:
      'Jika terdapat 3 sel induk sperma (spermatogonium, 2n=46) dan 3 sel induk ovum (oogonium, 2n=46) yang mengalami meiosis sempurna, berapakah jumlah sel kelamin fungsional yang dihasilkan?',
    hint: '1 spermatogonium → 4 spermatozoa fungsional; 1 oogonium → 1 ovum fungsional (+ 3 badan polar).',
    options: [
      {
        id: 'a',
        label: '12 spermatozoa fungsional dan 3 ovum fungsional',
        isCorrect: true,
        feedback:
          'Sangat akurat! Pada spermatogenesis, 1 sel induk menghasilkan 4 sperma fungsional (3 × 4 = 12). Pada oogenesis, 1 sel induk hanya menghasilkan 1 ovum fungsional dan 3 badan polar (3 × 1 = 3).',
      },
      {
        id: 'b',
        label: '12 spermatozoa fungsional dan 12 ovum fungsional',
        isCorrect: false,
        feedback:
          'Hati-hati! Berbeda dengan spermatogenesis, pembelahan sitoplasma pada oogenesis tidak merata sehingga hanya 1 sel yang menjadi ovum fungsional dan 3 sisanya menjadi badan polar.',
      },
      {
        id: 'c',
        label: '6 spermatozoa fungsional dan 3 ovum fungsional',
        isCorrect: false,
        feedback:
          'Periksa kembali tahapan meiosis: Meiosis I menghasilkan 2 sel, lalu Meiosis II membelah masing-masing menjadi total 4 spermatozoa fungsional dari 1 spermatogonium.',
      },
    ],
    points: 150,
    position: [0, 1.4, -23],
  },
  {
    id: 'm4_organ_wanita',
    zoneId: 'zona2',
    order: 4,
    title: 'Misi 4: Peta Anatomi Wanita',
    mechanic: 'Meloncat',
    type: 'identifikasi',
    prompt:
      'Bagian organ reproduksi wanita yang menjadi lokasi utama terjadinya fertilisasi (bertemunya ovum dan sperma) adalah...',
    hint: 'Amati saluran melengkung kiri-kanan pada model 3D sistem reproduksi wanita di Pulau Wanita.',
    options: [
      {
        id: 'a',
        label: 'Ovarium',
        isCorrect: false,
        feedback:
          'Ovarium berfungsi memproduksi sel telur (ovum) dan hormon estrogen/progesteron, bukan tempat terjadinya fertilisasi.',
      },
      {
        id: 'b',
        label: 'Tuba Fallopi (Oviduk)',
        isCorrect: true,
        feedback:
          'Tepat! Setelah ovulasi, fimbriae menangkap ovum menuju tuba fallopi. Di saluran inilah fertilisasi berlangsung membentuk zigot sebelum bergerak ke rahim.',
      },
      {
        id: 'c',
        label: 'Uterus (Rahim)',
        isCorrect: false,
        feedback:
          'Uterus adalah tempat implantasi (menempelnya embrio) dan pertumbuhan janin selama kehamilan, sedangkan pembuahan terjadi lebih awal di saluran telur.',
      },
    ],
    points: 100,
    position: [5.5, 0.2, -37],
  },

  // ZONA 3: BERENANG (FERTILISASI & SIKLUS MENSTRUASI)
  {
    id: 'm5_kromosom_zigot',
    zoneId: 'zona3',
    order: 5,
    title: 'Misi 5: Kode Kromosom Fertilisasi',
    mechanic: 'Berenang',
    type: 'perhitungan',
    prompt:
      'Sel ovum memiliki 23 kromosom (n) dan sel sperma memiliki 23 kromosom (n). Ketika terjadi fertilisasi membentuk zigot, berapakah jumlah kromosom zigot tersebut?',
    hint: 'Amati diorama 3D peleburan sel sperma dan ovum di dalam terowongan cairan biologis.',
    options: [
      {
        id: 'a',
        label: '23 kromosom (haploid / n)',
        isCorrect: false,
        feedback:
          '23 adalah jumlah kromosom pada masing-masing gamet (haploid). Saat sperma dan ovum melebur, jumlah kromosom keduanya digabungkan.',
      },
      {
        id: 'b',
        label: '46 kromosom (diploid / 2n)',
        isCorrect: true,
        feedback:
          'Benar! Peleburan inti sel sperma (n = 23) dan ovum (n = 23) memulihkan jumlah kromosom menjadi diploid (2n = 46), sama seperti sel tubuh manusia.',
      },
      {
        id: 'c',
        label: '92 kromosom (tetraploid / 4n)',
        isCorrect: false,
        feedback:
          'Keliru. Gamet sudah mengalami meiosis (reduksi kromosom menjadi setengahnya) justru agar saat fertilisasi tetap menghasilkan 46 kromosom, bukan 92.',
      },
    ],
    points: 150,
    position: [-3.0, -0.8, -54],
  },
  {
    id: 'm6_hitung_menstruasi',
    zoneId: 'zona3',
    order: 6,
    title: 'Misi 6: Kalkulasi Siklus Menstruasi',
    mechanic: 'Berenang',
    type: 'perhitungan',
    prompt:
      'Siska memiliki siklus menstruasi teratur 30 hari. Jika hari pertama menstruasinya jatuh pada tanggal 2 Mei, kapankah perkiraan hari ovulasi (pelepasan sel telur) Siska berikutnya?',
    hint: 'Gunakan aturan biologis: ovulasi terjadi sekitar 14 hari SEBELUM hari pertama haid berikutnya (30 - 14 = hari ke-16 siklus). Gunakan kalkulator siklus di bawah!',
    hasMenstrualCalculator: true,
    options: [
      {
        id: 'a',
        label: 'Tanggal 16 Mei (Hari ke-14 sejak haid)',
        isCorrect: false,
        feedback:
          'Hati-hati! Hari ke-14 berlaku untuk siklus 28 hari (28 - 14 = 14). Karena siklus Siska 30 hari, fase folikuler lebih panjang 2 hari (30 - 14 = 16 hari setelah hari pertama haid).',
      },
      {
        id: 'b',
        label: 'Tanggal 18 Mei (Hari ke-16 siklus: 2 Mei + 16 hari)',
        isCorrect: true,
        feedback:
          'Cerdas! Haid berikutnya jatuh 30 hari setelah 2 Mei (1 Juni). Karena fase luteal relatif konstan 14 hari sebelum haid berikutnya, maka ovulasi terjadi pada 30 - 14 = 16 hari setelah 2 Mei, yakni sekitar 18 Mei.',
      },
      {
        id: 'c',
        label: 'Tanggal 7 Mei (Hari ke-5 saat menstruasi selesai)',
        isCorrect: false,
        feedback:
          'Tanggal 7 Mei baru merupakan akhir fase menstruasi (peluruhan endometrium). Ovulasi baru terjadi setelah fase proliferasi/folikuler mematangkan folikel.',
      },
    ],
    points: 200,
    position: [3.0, -0.8, -64],
  },
  {
    id: 'm7_hormon_endometrium',
    zoneId: 'zona3',
    order: 7,
    title: 'Misi 7: Hormon & Peluruhan Endometrium',
    mechanic: 'Berenang',
    type: 'konsep',
    prompt:
      'Apa penyebab utama meluruhnya dinding rahim (endometrium) pada fase menstruasi (Hari 1–5) jika tidak terjadi pembuahan?',
    hint: 'Lihat cincin 3D Siklus Menstruasi bagian segmen merah (Hari 1–5).',
    options: [
      {
        id: 'a',
        label: 'Kadar hormon estrogen dan progesteron menurun drastis akibat korpus luteum berdegenerasi',
        isCorrect: true,
        feedback:
          'Tepat sekali! Tanpa implantasi embrio, korpus luteum berhenti menghasilkan progesteron dan estrogen. Penurunan drastis kedua hormon ini membuat pembuluh darah endometrium mengerut dan lapisannya meluruh.',
      },
      {
        id: 'b',
        label: 'Lonjakan mendadak hormon LH yang merobek dinding rahim',
        isCorrect: false,
        feedback:
          'Lonjakan hormon LH (Luteinizing Hormone) berfungsi memicu pelepasan sel telur (ovulasi) di pertengahan siklus, bukan meluruhkan dinding rahim.',
      },
      {
        id: 'c',
        label: 'Kadar hormon progesteron meningkat sangat tinggi untuk mengeluarkan ovum',
        isCorrect: false,
        feedback:
          'Sebaliknya! Hormon progesteron yang tinggi justru berfungsi mempertahankan ketebalan endometrium agar siap menerima embrio.',
      },
    ],
    points: 150,
    position: [0, -0.8, -73],
  },

  // ZONA 4: KESEHATAN REPRODUKSI
  {
    id: 'm8_hidup_sehat',
    zoneId: 'zona4',
    order: 8,
    title: 'Misi 8: Perilaku Menjaga Kesehatan Reproduksi',
    mechanic: 'Berlari',
    type: 'penerapan',
    prompt:
      'Manakah kebiasaan sehari-hari berikut yang paling tepat dan ilmiah untuk mencegah infeksi jamur (keputihan patologis) serta menjaga kebersihan organ reproduksi remaja?',
    hint: 'Perhatikan stasiun kebiasaan sehat di Taman Hidup Sehat.',
    options: [
      {
        id: 'a',
        label: 'Mengganti pakaian dalam minimal 2 kali sehari (bahan katun), membilas dari depan ke belakang, dan mengeringkannya dengan handuk bersih',
        isCorrect: true,
        feedback:
          'Luar biasa! Pakaian dalam katun menyerap keringat agar tidak lembap (mencegah jamur Candida albicans), sedangkan membilas dari depan ke belakang mencegah bakteri dari anus masuk ke saluran reproduksi atau saluran kemih.',
      },
      {
        id: 'b',
        label: 'Selalu memakai celana jeans ketat setiap hari dan menggunakan sabun berparfum keras di area intim',
        isCorrect: false,
        feedback:
          'Kurang tepat. Celana ketat meningkatkan kelembapan dan suhu area testis/organ intim, sementara sabun berparfum keras dapat merusak keseimbangan pH dan bakteri baik alami.',
      },
      {
        id: 'c',
        label: 'Membilas dari arah belakang ke depan dan membiarkan area tetap basah agar terasa sejuk',
        isCorrect: false,
        feedback:
          'Berbahaya bagi kesehatan! Membilas dari belakang ke depan berisiko membawa bakteri E. coli dari anus ke saluran kemih dan organ reproduksi, serta kondisi basah memicu pertumbuhan jamur.',
      },
    ],
    points: 150,
    position: [0, 1.2, -93],
  },
];

export const TEACHER_GUIDE = {
  analisisMateri: [
    {
      aspek: 'Konsep Struktur & Fungsi',
      ringkasan:
        'Sistem reproduksi pria (testis, skrotum, epididimis, vas deferens, vesikula seminalis, prostat, uretra, penis) dan wanita (ovarium, tuba fallopi/oviduk, uterus/endometrium, serviks, vagina) beserta hormon pengaturnya.',
    },
    {
      aspek: 'Identifikasi Proses Biologis',
      ringkasan:
        'Gametogenesis (spermatogenesis vs oogenesis), fertilisasi (peleburan ovum & sperma di tuba fallopi membentuk zigot 2n), implantasi di endometrium, dan 4 fase siklus menstruasi.',
    },
    {
      aspek: 'Aspek Kuantitatif / Perhitungan',
      ringkasan:
        'Perhitungan hasil meiosis gametogenesis (1 spermatogonium → 4 sperma fungsional; 1 oogonium → 1 ovum fungsional), jumlah kromosom (n=23, 2n=46), dan estimasi tanggal ovulasi siklus menstruasi (Hari Haid Berikutnya − 14 hari).',
    },
    {
      aspek: 'Penerapan Hidup Sehat',
      ringkasan:
        'Menjaga kebersihan organ reproduksi: ganti celana dalam katun ≥2x/hari, bilas dari depan ke belakang, keringkan dengan handuk bersih, hindari pakaian ketat, serta pencegahan infeksi menular.',
    },
  ],
  alurPembelajaran: [
    {
      tahap: '1. Zona Pengenalan & Organ Pria',
      aktivitas: 'Berlari mengelilingi model 3D penampang sagital pria, mengklik 6 organ utama, dan menjawab Misi 1–2.',
    },
    {
      tahap: '2. Jembatan Loncat Gametogenesis & Pulau Wanita',
      aktivitas: 'Meloncat di atas platform kromosom 3D untuk memilih jawaban pembelahan meiosis (Misi 3) lalu menginspeksi model 3D organ wanita (Misi 4).',
    },
    {
      tahap: '3. Terowongan Cairan Biologis (Berenang)',
      aktivitas: 'Berenang masuk ke lingkungan fluida mikroskopis, mengamati diorama sperma-ovum & roda siklus menstruasi 3D, dan menyelesaikan Misi 5–7 dengan kalkulator siklus.',
    },
    {
      tahap: '4. Taman Hidup Sehat Reproduksi',
      aktivitas: 'Naik keluar kolam menuju taman kesehatan, menerapkan kebiasaan bersih harian pada Misi 8, dan meraih rekap skor kompetensi.',
    },
  ],
  storyboard: [
    {
      adegan: 'Adegan 1 (Zona 01)',
      objek3D: 'Avatar Penjelajah Bio, Pedestal Model 3D Sistem Reproduksi Pria (9 komponen prosedural), 2 Pos Misi bercahaya.',
      interaksi: 'Berlari (WASD/Joystick), klik organ untuk zoom & baca fungsi, tekan Interaksi di pos misi.',
    },
    {
      adegan: 'Adegan 2 (Zona 02)',
      objek3D: 'Platform loncat bertingkat, Papan Tantangan Gametogenesis, Model 3D Sistem Reproduksi Wanita (9 komponen prosedural).',
      interaksi: 'Meloncat (Spasi/Tombol Loncat) menyeberangi celah, inspeksi ovarium-tuba fallopi-uterus.',
    },
    {
      adegan: 'Adegan 3 (Zona 03)',
      objek3D: 'Terowongan Cairan Biologis tembus pandang, gelembung naik, Diorama 3D Fertilisasi (Ovum + Sperma berenang), Roda 3D Siklus Menstruasi 28 Hari.',
      interaksi: 'Berenang 3D (Maju + Naik/Selam), sentuh 3 Kapsul Mikroskopis, hitung tanggal ovulasi.',
    },
    {
      adegan: 'Adegan 4 (Zona 04)',
      objek3D: 'Taman Kesehatan hijau zamrud, Pod Edukasi Kebersihan, Gerbang Kelulusan.',
      interaksi: 'Berlari menuju Pos Misi akhir, pilih perilaku hidup sehat, cetak/simpan ringkasan pencapaian.',
    },
  ],
};
