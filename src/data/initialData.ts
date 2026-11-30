import {
  CandidateApplication,
  ScenarioQuestion,
  DakwahItem,
  ShariaAuditItem,
  MasjidPartner,
  UmkmBinaan,
  MicrolearningModule,
  LocalPartnerStrategy,
  DigitalWorkflow,
  CommunityFeedbackItem,
  FacilitatorInitiative
} from '../types';

export const INITIAL_CANDIDATES: CandidateApplication[] = [
  {
    id: 'cand-001',
    fullName: 'Ahmad Faiz Robbani, S.E.I',
    email: 'faiz.robbani@gmail.com',
    phone: '+62 812-3456-7890',
    city: 'Bandung',
    district: 'Coblong',
    targetMasjid: 'Masjid Raya Mujahidin & Masjid Al-Lathiif',
    preferredPillars: ['Berdakwah', 'Bermuamalah'],
    backgroundExperience: 'Ketua Divisi Muamalah Pemuda Masjid, pengalaman 3 tahun membina 14 UMKM kuliner halal berbasis jamaah.',
    visionStatement: 'Mewujudkan masjid mandiri ekonomi melalui akselerasi digital syariah dan dakwah solutif ramah milenial.',
    registrationDate: '2026-08-15',
    status: 'Sertifikasi',
    fitScore: 94,
    dominantPillar: 'Bermuamalah',
    assignedRegion: 'Wilayah Bandung Utara',
    assessmentResult: {
      fitScore: 94,
      dominantPillar: 'Bermuamalah',
      readinessLevel: 'Siap Terjun (Fasilitator Utama)',
      strengths: [
        'Keahlian teknis akad syariah & kurasi produk halal UMKM',
        'Jejaring luas dengan komunitas pemuda masjid dan DKM',
        'Kemampuan adopsi otomasi digital laporan kas dan transaksi'
      ],
      developmentAreas: [
        'Penguatan materi khutbah tematik fiqih kontemporer',
        'Manajemen mediasi musyawarah antar pengurus senior DKM'
      ],
      recommendation: 'Sangat direkomendasikan memimpin klaster percontohan Sentra Kuliner Halal ABDICity.',
      personalizedRoadmap: [
        'Aktivasi 5 UMKM jamaah ke sistem POS Muamalah Syariah',
        'Penyusunan kurikulum dakwah muamalah praktis mingguan',
        'Otomasi broadcast laporan infaq dan sedekah produktif via ABDICity',
        'Penyelenggaraan Expo Hijrah & Bazar Muamalah Masjid'
      ]
    }
  },
  {
    id: 'cand-002',
    fullName: 'Ustazah Nurul Azizah, M.Pd.I',
    email: 'nurul.azizah@islamicity.id',
    phone: '+62 821-9876-5432',
    city: 'Yogyakarta',
    district: 'Depok, Sleman',
    targetMasjid: 'Masjid Kampus Mardliyyah & Masjid Nurul Asr',
    preferredPillars: ['Berdakwah', 'Berjamaah'],
    backgroundExperience: 'Koordinator Majelis Taklim Muslimah & Dosen Pengabdian Masyarakat Fiqih Ibadah.',
    visionStatement: 'Mengembangkan majelis taklim terstruktur berbasis kurikulum kaffah dan konsolidasi keluarga sakinah digital.',
    registrationDate: '2026-08-18',
    status: 'Penempatan Wilayah',
    fitScore: 91,
    dominantPillar: 'Berdakwah',
    assignedRegion: 'Wilayah Sleman & Kampus DIY'
  },
  {
    id: 'cand-003',
    fullName: 'Rian Hidayatullah, S.T',
    email: 'rian.hidayat@gmail.com',
    phone: '+62 856-7890-1234',
    city: 'Surabaya',
    district: 'Wonokromo',
    targetMasjid: 'Masjid Nasional Al-Akbar Cluster Selatan',
    preferredPillars: ['Bersyariah', 'Berjamaah'],
    backgroundExperience: 'Auditor sistem internal & relawan digitalisasi database 2.500 jamaah masjid.',
    visionStatement: 'Membangun standardisasi verifikasi kepatuhan syariah bagi seluruh aktivitas ekonomi majelis.',
    registrationDate: '2026-08-19',
    status: 'Asesmen AI',
    fitScore: 86,
    dominantPillar: 'Bersyariah'
  },
  {
    id: 'cand-004',
    fullName: 'Dr. H. Faisal Basri, Lc., M.A.',
    email: 'faisal.basri@islamicity.id',
    phone: '+62 813-1122-3344',
    city: 'Surakarta',
    district: 'Banjarsari',
    targetMasjid: 'Masjid Raya Sheikh Zayed & Al-Wustho Mangkunegaran',
    preferredPillars: ['Berdakwah', 'Bersyariah'],
    backgroundExperience: 'Pakar Fiqih Muamalah & Dosen Ekonomi Islam, inisiator 22 majelis taklim terstruktur di Jawa Tengah.',
    visionStatement: 'Menghubungkan syiar literasi fiqih kontemporer dengan peradaban masjid percontohan tingkat nasional.',
    registrationDate: '2026-08-10',
    status: 'Penempatan Wilayah',
    fitScore: 97,
    dominantPillar: 'Berdakwah',
    assignedRegion: 'Wilayah Solo Raya & Jateng',
    assessmentResult: {
      fitScore: 97,
      dominantPillar: 'Berdakwah',
      readinessLevel: 'Master Facilitator (Kaffah Coach)',
      strengths: [
        'Penguasaan rujukan dalil fatwa DSN-MUI & fiqih muamalah lintas mazhab',
        'Kapasitas diplomasi kelembagaan DKM percontohan tingkat provinsi',
        'Mentor kaderisasi dai muda dan fasilitator lapangan'
      ],
      developmentAreas: [
        'Optimalisasi dashboard analitik digital ABDICity untuk tim lapangan'
      ],
      recommendation: 'Sangat direkomendasikan memimpin standarisasi kurikulum dakwah syariah nasional.',
      personalizedRoadmap: [
        'Standardisasi modul khutbah tematik 4B Jawa Tengah',
        'Supervisi audit syariah 10 koperasi masjid Solo Raya',
        'Pelatihan 50 calon fasilitator muda ABDICity'
      ]
    }
  },
  {
    id: 'cand-005',
    fullName: 'Hendra Kurniawan, S.E.',
    email: 'hendra.kurniawan@muamalah.id',
    phone: '+62 811-9876-1234',
    city: 'Jakarta Selatan',
    district: 'Tebet & Setiabudi',
    targetMasjid: 'Masjid Agung Al-Azhar & Masjid Baitul Mughni',
    preferredPillars: ['Bermuamalah', 'Bersyariah'],
    backgroundExperience: 'Praktisi Fintech Syariah & Pendamping 35 UMKM Kuliner Halal Jabodetabek.',
    visionStatement: 'Mendorong kedaulatan ekonomi umat melalui ekosistem Qardhul Hasan & Sentra Halal Terverifikasi.',
    registrationDate: '2026-08-12',
    status: 'Penempatan Wilayah',
    fitScore: 95,
    dominantPillar: 'Bermuamalah',
    assignedRegion: 'Wilayah DKI Jakarta & Aglomerasi',
    assessmentResult: {
      fitScore: 95,
      dominantPillar: 'Bermuamalah',
      readinessLevel: 'Siap Terjun (Fasilitator Utama)',
      strengths: [
        'Penyusunan akad pembiayaan bergulir Qardhul Hasan & Mudharabah',
        'Akselerasi sertifikasi halal self-declare & audit berkala',
        'Kemitraan strategis perbankan syariah & BAZNAS'
      ],
      developmentAreas: [
        'Peningkatan engagement kultum subuh tematik di masjid perumahan'
      ],
      recommendation: 'Direkomendasikan memimpin inkubasi bisnis sentra kuliner halal.',
      personalizedRoadmap: [
        'Aktivasi 15 UMKM Sentra Halal Tebet Eco-Park',
        'Penyaluran modal bergulir Rp 250 Juta tanpa bunga',
        'Integrasi QRIS Syariah masjid'
      ]
    }
  },
  {
    id: 'cand-006',
    fullName: 'Siti Maryam, S.Sos.',
    email: 'siti.maryam@berjamaah.org',
    phone: '+62 822-4455-6677',
    city: 'Medan',
    district: 'Medan Kota',
    targetMasjid: 'Masjid Raya Al-Mashun & Masjid Al-Jihad Medan',
    preferredPillars: ['Berjamaah', 'Berdakwah'],
    backgroundExperience: 'Aktivis Pemberdayaan Sosial Dhuafa & Pendamping 1.800 Keluarga Mustahik Berdaya.',
    visionStatement: 'Menguatkan simpul ukhuwah berjamaah dengan mentransformasi mustahik menjadi muzakki produktif.',
    registrationDate: '2026-08-14',
    status: 'Sertifikasi',
    fitScore: 92,
    dominantPillar: 'Berjamaah',
    assignedRegion: 'Wilayah Sumatera Utara (Medan Cluster)',
    assessmentResult: {
      fitScore: 92,
      dominantPillar: 'Berjamaah',
      readinessLevel: 'Siap Terjun (Fasilitator Utama)',
      strengths: [
        'Pendataan sensus jamaah & klasterisasi mustahik berbasis GIS',
        'Konsolidasi majelis taklim dan simpul pemuda lintas ormas',
        'Manajemen distribusi logistik sembako berkah berbasis barcode'
      ],
      developmentAreas: [
        'Penguatan teknis verifikasi akad muamalah koperasi masjid'
      ],
      recommendation: 'Sangat tepat mengelola pilar Berjamaah & pemberdayaan sosial dhuafa.',
      personalizedRoadmap: [
        'Digitalisasi sensus 1.500 KK jamaah Medan Kota',
        'Peluncuran Dapur Berkah Jamaah Masjid Al-Mashun',
        'Pendirian 3 posko layanan kesehatan terpadu masjid'
      ]
    }
  }
];

export const SCENARIO_QUESTIONS: ScenarioQuestion[] = [
  {
    id: 'scen-1',
    pillar: 'Berdakwah',
    title: 'Strategi Dakwah Digital Menghadapi Jamaah Skeptis',
    context: 'Di sebuah masjid kawasan suburban, sebagian jamaah dan pengurus senior menganggap materi digital dan gadget hanya mengganggu kekhusyukan ibadah dan enggan membaca materi online.',
    question: 'Bagaimana langkah pendekatan Anda sebagai Islamicity Facilitator untuk menyusun edukasi dakwah kaffah yang aplikatif?',
    options: [
      {
        label: 'A',
        text: 'Menggabungkan lembaran resume kultum fisik ringkas yang memuat QR code materi audio-visual singkat untuk anak cucu mereka di rumah, didampingi presentasi manfaat nyata.',
        score: 100,
        explanation: 'Sangat bijak dan berdaya: menjembatani tradisi fisik dan digital tanpa konfrontasi, melibatkan lintas generasi.'
      },
      {
        label: 'B',
        text: 'Mewajibkan semua pengurus mengunduh aplikasi dan menolak mencetak jadwal manual agar terpaksa beralih ke digital.',
        score: 40,
        explanation: 'Kurang bijak: pemaksaan mendadak memicu resistensi dan merusak ukhuwah berjamaah.'
      },
      {
        label: 'C',
        text: 'Fokus hanya pada kelompok pemuda dan mengabaikan pengurus senior yang tidak setuju.',
        score: 55,
        explanation: 'Kurang integratif: pilar berjamaah menuntut inklusivitas seluruh shaf jamaah.'
      },
      {
        label: 'D',
        text: 'Menyelenggarakan workshop literasi syariah digital interaktif dengan studi kasus praktis kehidupan keluarga harian.',
        score: 90,
        explanation: 'Bagus dan edukatif: memberikan bukti kemanfaatan langsung bagi kehidupan jamaah.'
      }
    ]
  },
  {
    id: 'scen-2',
    pillar: 'Bersyariah',
    title: 'Audit Skema Transaksi Arisan & Simpan Pinjam Masjid',
    context: 'Kelompok majelis taklim di masjid binaan memiliki program simpan pinjam darurat yang mengenakan biaya admin tambahan 5% tetap tiap bulan sebagai kas organisasi.',
    question: 'Bagaimana fasilitator melakukan verifikasi dan penyesuaian skema sesuai kaidah syariah tanpa mematikan program tolong-menolong?',
    options: [
      {
        label: 'A',
        text: 'Mengubah skema menjadi Akad Qardhul Hasan murni (tanpa persentase), dengan biaya administrasi riil tetap di awal, atau skema Mudharabah/Infaq Sukarela tanpa ikatan hutang.',
        score: 100,
        explanation: 'Solusi syar\'i kaffah: membersihkan dari potensi riba qardh sambil tetap menjaga fungsi tolong-menolong.'
      },
      {
        label: 'B',
        text: 'Membubarkan seketika program simpan pinjam tersebut karena mengandung riba tanpa memberikan alternatif solusi.',
        score: 45,
        explanation: 'Memicu perpecahan dan memutus akses bantuan darurat bagi jamaah yang membutuhkan.'
      },
      {
        label: 'C',
        text: 'Membiarkan berjalan karena niatnya baik untuk kas sosial masjid.',
        score: 20,
        explanation: 'Tidak sesuai prinsip: niat baik tidak melegalkan cara yang melanggar ketentuan syariat.'
      },
      {
        label: 'D',
        text: 'Mengganti nama biaya tambahan menjadi "Infaq Wajib" namun perhitungannya tetap 5% dari saldo pinjaman.',
        score: 30,
        explanation: 'Hilal (manipulasi istilah) yang dilarang dalam kaidah fiqih muamalah kontemporer.'
      }
    ]
  },
  {
    id: 'scen-3',
    pillar: 'Berjamaah',
    title: 'Mobilisasi Masjid & Konsolidasi Remaja Masjid yang Vakum',
    context: 'Data menunjukkan jamaah shalat lima waktu masjid didominasi usia lanjut, sementara remaja di lingkungan sekitar masjid jarang berinteraksi dengan kegiatan keislaman.',
    question: 'Langkah strategis apa yang Anda rancang untuk mengonsolidasikan potensi jamaah secara utuh ke ekosistem ABDICity?',
    options: [
      {
        label: 'A',
        text: 'Menginisiasi Program "Pemuda Berdaya Masjid" dengan pelatihan konten kreator dakwah, sport hijrah, dan pemberian peran resmi mengelola otomasi digital & multimedia masjid.',
        score: 100,
        explanation: 'Memberdayakan potensi generasi muda dengan amanah nyata, teknologi, dan wadah positif.'
      },
      {
        label: 'B',
        text: 'Menegur orang tua jamaah di setiap ceramah agar menyuruh anak-anaknya datang ke masjid.',
        score: 40,
        explanation: 'Kurang efektif dan terkesan menyalahkan tanpa menawarkan program yang menarik minat pemuda.'
      },
      {
        label: 'C',
        text: 'Membuat sayembara doorprize setiap kehadiran shalat tanpa pembinaan lanjutan.',
        score: 60,
        explanation: 'Menarik di awal namun tidak membangun kesadaran ruhaniyah dan komitmen jangka panjang.'
      },
      {
        label: 'D',
        text: 'Membentuk database jamaah berbasis keluarga di aplikasi ABDICity dan memetakan minat/bakat pemuda untuk dilibatkan dalam kepanitiaan hari besar Islam.',
        score: 92,
        explanation: 'Sistematis dan terstruktur berbasis data yang kuat.'
      }
    ]
  },
  {
    id: 'scen-4',
    pillar: 'Bermuamalah',
    title: 'Akselerasi UMKM Halal Binaan & Transaksi Antar-Jamaah',
    context: 'Banyak pedagang kuliner dan sembako milik jamaah sepi pembeli karena kalah bersaing dengan minimarket modern di dekat masjid.',
    question: 'Bagaimana fasilitator mengaktifkan potensi ekosistem ekonomi syariah di lingkungan ABDICity?',
    options: [
      {
        label: 'A',
        text: 'Membentuk "Sentra Halal Jamaah" terintegrasi: kurasi kualitas & sertifikasi halal, onboarding ke katalog digital ABDICity, dan kampanye gerakan "Beli di Warung Tetangga Masjid".',
        score: 100,
        explanation: 'Pendekatan komprehensif mengintegrasikan supply, standarisasi halal, digitalisasi, dan ukhuwah pasar jamaah.'
      },
      {
        label: 'B',
        text: 'Meminta DKM melarang jamaah berbelanja di tempat lain di luar lingkungan masjid.',
        score: 30,
        explanation: 'Tidak realistis, melanggar hak khiyar dan persaingan sehat dalam muamalah Islam.'
      },
      {
        label: 'C',
        text: 'Memberikan bantuan modal tunai langsung tanpa pendampingan pembukuan atau kualitas produk.',
        score: 50,
        explanation: 'Bantuan tunai tanpa literasi dan sistem berisiko habis konsumtif tanpa keberlanjutan bisnis.'
      },
      {
        label: 'D',
        text: 'Menghubungkan UMKM jamaah dengan katering acara masjid, pengadaan sembako bansos DKM, serta program poin berdaya jamaah.',
        score: 95,
        explanation: 'Menciptakan captive market internal yang nyata dan berkelanjutan.'
      }
    ]
  }
];

export const INITIAL_DAKWAH_LIBRARY: DakwahItem[] = [
  {
    id: 'dakwah-1',
    title: 'Adab Berdagang & Menjaga Takaran di Era Digital',
    pillar: 'Berdakwah',
    category: 'Kultum 7 Menit',
    audience: 'Pedagang, UMKM & Jamaah Umum',
    dalil: 'QS. Al-Muthaffifin: 1-3 & HR. Tirmidzi (Pedagang yang jujur dan amanah bersama para nabi...)',
    keyPoints: [
      'Kejujuran spesifikasi foto dan deskripsi produk dalam e-commerce',
      'Larangan menyembunyikan cacat barang (aib bi\'ah)',
      'Keberkahan rizki lahir dari kerelaan kedua belah pihak (an taradhin)'
    ],
    actionGuide: 'Selalu terapkan hak khiyar (kesempatan cek barang) dan cantumkan deskripsi halal secara transparan.',
    broadcastTemplate: '✨ *Kultum Singkat ABDICity*\n\n🛒 *Tema:* Menjaga Takaran & Kejujuran Muamalah\n\nRasulullah ﷺ bersabda bahwa pedagang yang jujur akan dikumpulkan bersama para nabi dan syuhada. Mari biasakan muamalah bersih dari riba dan penipuan.\n\n📲 *Simak selengkapnya di aplikasi ABDICity!*',
    sharesCount: 142,
    date: '2026-08-18'
  },
  {
    id: 'dakwah-2',
    title: 'Revitalisasi Masjid: Pusat Ibadah, Kasih Sayang & Kemandirian',
    pillar: 'Berdakwah',
    category: 'Kajian Tematik',
    audience: 'Pengurus DKM, Remaja Masjid & Tokoh Masyarakat',
    dalil: 'QS. At-Taubah: 18 & Sirah Nabawiyah Pendirian Masjid Nabawi Madinah',
    keyPoints: [
      'Masjid sebagai sentra pembinaan spiritual sekaligus ketahanan pangan/sosial',
      'Transparansi kas masjid untuk kemaslahatan mustahik sekitar shaf',
      'Integrasi teknologi digital untuk mempererat silaturahmi jamaah'
    ],
    actionGuide: 'Bentuk tim kerja terpadu 4B di kepengurusan DKM dengan melibatkan generasi muda.',
    broadcastTemplate: '🕌 *Kajian Tematik ABDICity*\n\n📖 *Tema:* Mengembalikan Masjid Sebagai Episentrum Peradaban Umat\n\nYuk makmurkan masjid tidak hanya untuk shalat, tetapi juga untuk mengangkat kesejahteraan saudara seiman. Salam Berdaya!',
    sharesCount: 215,
    date: '2026-08-19'
  },
  {
    id: 'dakwah-3',
    title: 'Panduan Praktis Bersihkan Harta dari Riba dan Gharar',
    pillar: 'Bersyariah',
    category: 'Infografis Kaffah',
    audience: 'Keluarga Muslim & Profesional',
    dalil: 'QS. Al-Baqarah: 275-279',
    keyPoints: [
      'Membedakan antara jual-beli margin keuntungan dengan riba bunga pinjaman',
      'Bahaya transaksi tidak jelas (gharar) dalam investasi bodong',
      'Alternatif pembiayaan syariah: Mudharabah, Musyarakah, dan Qardh Hasan'
    ],
    actionGuide: 'Gunakan kalkulator audit syariah ABDICity untuk mengecek akad pinjaman/investasi Anda.',
    broadcastTemplate: '⚠️ *Literasi Syariah Harian*\n\n💡 Sahabat Jamaah, hindari jebakan transaksi ribawi dengan memahami akad-akad syariah yang sah. Pelajari panduan 5 menit bebas riba di modul edukasi ABDICity!',
    sharesCount: 310,
    date: '2026-08-20'
  }
];

export const INITIAL_SHARIA_AUDITS: ShariaAuditItem[] = [
  {
    id: 'audit-001',
    businessOrEventName: 'Warung Berkah Kuliner Soto Lamongan H. Sholeh',
    ownerName: 'H. Sholehuddin',
    category: 'UMKM Makanan/Minuman',
    akadType: 'Murabahah',
    complianceStatus: 'Lolos Kaffah',
    complianceScore: 96,
    ribaRisk: 'Nihil (Aman)',
    ghararRisk: 'Transparan',
    fatwaReference: 'Fatwa DSN-MUI No. 04/DSN-MUI/IV/2000 (Murabahah)',
    auditNotes: 'Seluruh bahan baku bersertifikat halal, skema pasokan sembako menggunakan jual beli tangguh tanpa bunga denda keterlambatan.',
    verifierFacilitator: 'Ahmad Faiz Robbani, S.E.I',
    date: '2026-08-17'
  },
  {
    id: 'audit-002',
    businessOrEventName: 'Koperasi Simpan Usaha Jamaah Al-Muhajirin',
    ownerName: 'Pengurus Koperasi DKM',
    category: 'Koperasi Masjid',
    akadType: 'Mudharabah',
    complianceStatus: 'Catatan Perbaikan',
    complianceScore: 84,
    ribaRisk: 'Rendah',
    ghararRisk: 'Cukup Jelas',
    fatwaReference: 'Fatwa DSN-MUI No. 07/DSN-MUI/IV/2000 (Mudharabah)',
    auditNotes: 'Perlu penyesuaian: nisbah bagi hasil harus ditulis dalam rasio keuntungan (contoh 60:40), bukan nominal rupiah tetap per bulan.',
    verifierFacilitator: 'Rian Hidayatullah, S.T',
    date: '2026-08-19'
  },
  {
    id: 'audit-003',
    businessOrEventName: 'Program Pengadaan Motor Operasional Kurir Halal',
    ownerName: 'Remaja Masjid Al-Ikhlas',
    category: 'Pembiayaan Modal Bergulir',
    akadType: 'Ijarah',
    complianceStatus: 'Lolos Kaffah',
    complianceScore: 94,
    ribaRisk: 'Nihil (Aman)',
    ghararRisk: 'Transparan',
    fatwaReference: 'Fatwa DSN-MUI No. 09/DSN-MUI/IV/2000 (Ijarah)',
    auditNotes: 'Sewa beli jasa transportasi untuk distribusi produk UMKM jamaah dengan biaya sewa wajar dan pemeliharaan transparan.',
    verifierFacilitator: 'Ahmad Faiz Robbani, S.E.I',
    date: '2026-08-20'
  }
];

export const INITIAL_MASJID_PARTNERS: MasjidPartner[] = [
  {
    id: 'msj-01',
    name: 'Masjid Raya Mujahidin',
    address: 'Jl. Sancang No. 6, Bandung',
    dkmChairperson: 'Ir. H. Dedi Mulyadi',
    contactNumber: '+62 811-2233-4455',
    totalJamaah: 1850,
    digitalAdoptionLevel: 'Tinggi (Automated)',
    activePrograms: ['Kultum Subuh Digital', 'Pasar Halal Jumat Barokah', 'Otomasi Kas Transparan'],
    lastVisited: '2026-08-19',
    facilitatorInCharge: 'Ahmad Faiz Robbani, S.E.I',
    status: 'Mitra Aktif'
  },
  {
    id: 'msj-02',
    name: 'Masjid Al-Lathiif Komunitas Pemuda',
    address: 'Jl. Saninten No. 2, Bandung',
    dkmChairperson: 'Ust. Muhammad Hanan',
    contactNumber: '+62 813-4455-6677',
    totalJamaah: 2400,
    digitalAdoptionLevel: 'Tinggi (Automated)',
    activePrograms: ['Kajian Malam Hijrah', 'Inkubator Bisnis Syariah Pemuda', 'QR Infak Berdaya'],
    lastVisited: '2026-08-18',
    facilitatorInCharge: 'Ahmad Faiz Robbani, S.E.I',
    status: 'Mitra Aktif'
  },
  {
    id: 'msj-03',
    name: 'Masjid Jami Nurul Huda',
    address: 'Jl. Kaliurang KM 9, Sleman, Yogyakarta',
    dkmChairperson: 'Drs. H. Sukamto, M.Si',
    contactNumber: '+62 812-7788-9900',
    totalJamaah: 920,
    digitalAdoptionLevel: 'Sedang (Transisi)',
    activePrograms: ['Pendataan Jamaah Kaffah', 'Majelis Taklim Muslimah'],
    lastVisited: '2026-08-16',
    facilitatorInCharge: 'Ustazah Nurul Azizah, M.Pd.I',
    status: 'Mitra Aktif'
  },
  {
    id: 'msj-04',
    name: 'Masjid Baitul Muttaqin',
    address: 'Kec. Wonokromo, Surabaya',
    dkmChairperson: 'H. Bambang Irawan',
    contactNumber: '+62 857-3344-5566',
    totalJamaah: 640,
    digitalAdoptionLevel: 'Awal (Pendampingan)',
    activePrograms: ['Sosialisasi Ekosistem ABDICity', 'Audit Koperasi'],
    lastVisited: '2026-08-15',
    facilitatorInCharge: 'Rian Hidayatullah, S.T',
    status: 'Proses Mou'
  }
];

export const INITIAL_UMKM_BINAAN: UmkmBinaan[] = [
  {
    id: 'umkm-1',
    businessName: 'Toko Roti & Pastry Barakah Syariah',
    ownerName: 'Ibu Maryam',
    masjidAffiliation: 'Masjid Raya Mujahidin',
    productType: 'Roti Gandum & Snack Halal Sehat',
    monthlyRevenue: 28500000,
    halalStatus: 'Tersertifikasi Halal',
    fundingScheme: 'Bagi Hasil Mudharabah',
    facilitatorNote: 'Kualitas rasa sangat disukai jamaah, dipasok rutin untuk snack kajian Ahad pagi.'
  },
  {
    id: 'umkm-2',
    businessName: 'Madu Hutan Murni Al-Kautsar',
    ownerName: 'Kang Ridwan',
    masjidAffiliation: 'Masjid Al-Lathiif',
    productType: 'Herbal & Madu Asli Hutan Tropis',
    monthlyRevenue: 19800000,
    halalStatus: 'Tersertifikasi Halal',
    fundingScheme: 'Qardhul Hasan',
    facilitatorNote: 'Mendapat fasilitas etalase digital ABDICity, omzet meningkat 45% dalam 2 bulan.'
  },
  {
    id: 'umkm-3',
    businessName: 'Warung Beras & Sembako Murah Jamaah',
    ownerName: 'Pakde Warsito',
    masjidAffiliation: 'Masjid Jami Nurul Huda',
    productType: 'Sembako & Beras Petani Muslim Lokal',
    monthlyRevenue: 42000000,
    halalStatus: 'Self Declare',
    fundingScheme: 'Infaq Produktif',
    facilitatorNote: 'Memasok beras berkualitas untuk program beras santunan yatim dan dhuafa DKM.'
  }
];

export const INITIAL_MICROLEARNING_MODULES: MicrolearningModule[] = [
  {
    id: 'micro-1',
    title: 'Literasi Akad Muamalah: Mudharabah vs Musyarakah',
    pillar: 'Bersyariah',
    estimatedMinutes: 4,
    summary: 'Memahami perbedaan mendasar antara kepemilikan modal 100% dari shohibul maal (Mudharabah) dengan penyertaan modal bersama (Musyarakah) serta pembagian risiko kerugian secara proporsional.',
    practicalSteps: [
      'Tentukan peran masing-masing pihak: pemilik modal saja atau ikut mengelola.',
      'Tetapkan rasio nisbah keuntungan di awal (contoh 60% pengelola, 40% pemodal).',
      'Pahami bahwa kerugian finansial pada Mudharabah ditanggung pemodal selama bukan karena kelalaian pengelola.'
    ],
    quizQuestion: 'Dalam akad Mudharabah murni, jika terjadi kerugian bisnis yang bukan karena kelalaian pengelola (mudharib), siapa yang menanggung kerugian finansial?',
    quizOptions: [
      'Ditanggung 100% oleh pemodal (shohibul maal)',
      'Pengelola wajib mengganti uang modal secara penuh',
      'Dibagi rata 50:50 antara pemodal dan pengelola',
      'Diambil dari dana kas masjid terdekat'
    ],
    correctOptionIndex: 0,
    explanation: 'Sesuai kaidah Fiqih Muamalah: Al-Ghurmu bil Ghunmi (manfaat seimbang dengan beban risiko). Pada Mudharabah, pemodal menanggung rugi finansial sementara pengelola kehilangan waktu dan tenaga.'
  },
  {
    id: 'micro-2',
    title: 'Teknik Komunikasi Persuasif Mengajak DKM Mengadopsi Digital',
    pillar: 'Berjamaah',
    estimatedMinutes: 5,
    summary: 'Bagaimana fasilitator menyampaikan nilai tambah keterbukaan data kas dan manajemen jamaah digital tanpa menimbulkan kesan menggurui para tetua DKM.',
    practicalSteps: [
      'Gunakan pendekatan silaturahmi ta\'zhim dan minta nasihat para sesepuh terlebih dahulu.',
      'Tunjukkan perbandingan waktu: pembukuan manual 4 jam vs otomatis 5 menit.',
      'Demonstrasikan fitur laporan transparansi yang meningkatkan kepercayaan infak jamaah.'
    ],
    quizQuestion: 'Apa kunci utama keberhasilan fasilitator saat memperkenalkan aplikasi ABDICity ke pengurus DKM senior?',
    quizOptions: [
      'Mengkritik keras sistem pembukuan kertas lama yang tidak efisien',
      'Mengedepankan adab silaturahmi, bukti transparansi, dan pendampingan bertahap',
      'Langsung mengambil alih seluruh rekening dan password DKM',
      'Menuntut DKM membayar biaya langganan software di muka'
    ],
    correctOptionIndex: 1,
    explanation: 'Adab mendahului ilmu: pendekatan persuasif yang santun dan mengedepankan maslahat ukhuwah menjamin adopsi teknologi jangka panjang.'
  },
  {
    id: 'micro-3',
    title: 'Menyusun Konten Dakwah Digital Tematik & Aplikatif',
    pillar: 'Berdakwah',
    estimatedMinutes: 3,
    summary: 'Metode 3-Step Dakwah Digital: Dalil Shahih - Relevansi Realitas Hari Ini - 1 Langkah Nyata yang Bisa Dilakukan Sekarang.',
    practicalSteps: [
      'Pilih 1 topik spesifik yang sering dialami jamaah (misal: adab menagih hutang / etika medsos).',
      'Sertakan dalil Al-Qur\'an atau Hadits Shahih yang ringkas dan shahih.',
      'Berikan panduan 1 menit: apa yang harus dilakukan pembaca hari ini.'
    ],
    quizQuestion: 'Mengapa dakwah digital di ekosistem ABDICity harus memuat "Practical Action Guide"?',
    quizOptions: [
      'Agar durasi tulisan menjadi lebih panjang',
      'Agar dakwah tidak berhenti sebagai teori namun menjadi amal shalih konkret harian',
      'Sebagai syarat formalitas algoritma media sosial',
      'Untuk menggantikan peran shalat berjamaah di masjid'
    ],
    correctOptionIndex: 1,
    explanation: 'Esensi dakwah kaffah adalah mewujudkan perubahan perilaku (amal shalih) dalam kehidupan pribadi, keluarga, dan muamalah sosial.'
  }
];

export const INITIAL_PARTNERSHIP_STRATEGIES: LocalPartnerStrategy[] = [
  {
    id: 'strat-1',
    stakeholderType: 'Pengurus DKM',
    stakeholderName: 'Forum Silaturahmi DKM Se-Kecamatan Coblong',
    masjidOrArea: '12 Masjid di Wilayah Coblong Bandung',
    collaborationFocus: 'Standardisasi Sistem Laporan Keuangan Masjid Kaffah & Integrasi Jadwal Kajian Bersama',
    actionStatus: 'Program Berjalan',
    nextMilestone: 'Pelatihan serentak 24 amil dan bendahara DKM di aula Masjid Raya Mujahidin.'
  },
  {
    id: 'strat-2',
    stakeholderType: 'Tokoh Ulama & Asatidz',
    stakeholderName: 'Majelis Ulama & Asatidz Muda Berdaya',
    masjidOrArea: 'Wilayah Kota Bandung & DIY',
    collaborationFocus: 'Kurasi Silabus Kajian Tematik 4B & Verifikasi Fatwa Fiqih Muamalah Lapangan',
    actionStatus: 'MoU Terjalin',
    nextMilestone: 'Penerbitan 30 Bank Materi Khutbah Jumat & Kultum Tematik ABDICity.'
  },
  {
    id: 'strat-3',
    stakeholderType: 'Asosiasi UMKM Syariah',
    stakeholderName: 'Himpunan Pengusaha Muslim Jamaah (HPMJ)',
    masjidOrArea: 'Wilayah Pasar Tradisional & Sentra Kuliner',
    collaborationFocus: 'Fasilitasi Sertifikasi Halal Gratis (SEHATI) & Penyaluran Qardhul Hasan Modal Tanpa Riba',
    actionStatus: 'Rencana Kunjungan',
    nextMilestone: 'Sosialisasi skema etalase halal digital ABDICity untuk 50 pedagang kuliner.'
  }
];

export const INITIAL_DIGITAL_WORKFLOWS: DigitalWorkflow[] = [
  {
    id: 'wf-1',
    workflowName: 'Otomasi Broadcast Undangan Kajian & Kultum Subuh',
    pillar: 'Berdakwah',
    triggerEvent: 'H-1 Sebelum Jadwal Kajian / Setiap Pukul 20.00 WIB',
    automatedAction: 'Mengirimkan notifikasi & ringkasan tema kultum ke grup WhatsApp jamaah masjid terdaftar',
    targetRecipients: '3.450 Jamaah Aktif',
    isActive: true,
    executedCount: 84
  },
  {
    id: 'wf-2',
    workflowName: 'Laporan Transparansi Kas & Infaq Mingguan Masjid',
    pillar: 'Bersyariah',
    triggerEvent: 'Setiap Hari Jumat Pukul 10.30 WIB (Pra Shalat Jumat)',
    automatedAction: 'Menghasilkan e-Flyer Laporan Kas Pemasukan & Penyaluran Beras/Mustahik transparan otomatis',
    targetRecipients: '4 DKM Masjid & Dashboard Publik',
    isActive: true,
    executedCount: 36
  },
  {
    id: 'wf-3',
    workflowName: 'Notifikasi Penyaluran Modal Qardhul Hasan UMKM',
    pillar: 'Bermuamalah',
    triggerEvent: 'Persetujuan Audit Syariah UMKM Baru',
    automatedAction: 'Menerbitkan Surat Akad Ijab Qabul Digital & Notifikasi Pencairan Kas Infaq Produktif',
    targetRecipients: 'Pengurus Koperasi, UMKM Binaan & Fasilitator',
    isActive: true,
    executedCount: 19
  }
];

export const INITIAL_COMMUNITY_FEEDBACKS: CommunityFeedbackItem[] = [
  {
    id: 'fb-1',
    masjidOrRegion: 'Masjid Raya Mujahidin, Bandung',
    jamaahName: 'Bpk. Hendra Gunawan (Jamaah Subuh)',
    category: 'Aspirasi Kajian',
    sentiment: 'Sangat Positif',
    feedbackText: 'Alhamdulillah, ringkasan kultum di WhatsApp sangat membantu kami yang sering buru-buru berangkat kerja setelah subuh. Kalau bisa ditambah tema fiqih waris praktis.',
    facilitatorResponse: 'Jazakallahu khair Pak Hendra. InsyaAllah tema fiqih waris dan pembagian harta sesuai syariat kami jadwalkan di kajian pekan ketiga.',
    status: 'Ditindaklanjuti',
    date: '2026-08-19'
  },
  {
    id: 'fb-2',
    masjidOrRegion: 'Masjid Al-Lathiif, Bandung',
    jamaahName: 'Dimas Setiawan (Pelaku UMKM Kaos Dakwah)',
    category: 'Usulan UMKM',
    sentiment: 'Konstruktif',
    feedbackText: 'Mohon dibantu kurasi akad syariah untuk usaha sablon kaos dakwah kami, agar bisa buka peluang bagi hasil bagi pemuda masjid yang menganggur.',
    facilitatorResponse: 'Siap Mas Dimas! Fasilitator Ahmad Faiz akan berkunjung besok sore untuk pendampingan skema Mudharabah.',
    status: 'Ditindaklanjuti',
    date: '2026-08-20'
  },
  {
    id: 'fb-3',
    masjidOrRegion: 'Masjid Jami Nurul Huda, Sleman',
    jamaahName: 'Ibu Hj. Siti Aminah',
    category: 'Umpan Balik Aplikasi',
    sentiment: 'Sangat Positif',
    feedbackText: 'Tampilan aplikasi sangat bersih dan mudah dibaca orang tua seperti saya. Huruf arab dan terjemahannya jelas sekali.',
    facilitatorResponse: 'Alhamdulillah, terima kasih Bu Hj. Siti. Kami terus berkomitmen menjaga kemudahan akses bagi seluruh jamaah.',
    status: 'Selesai',
    date: '2026-08-18'
  }
];

export const INITIAL_FACILITATOR_INITIATIVES: FacilitatorInitiative[] = [
  // cand-001: Ahmad Faiz Robbani, S.E.I
  {
    id: 'init-001',
    facilitatorId: 'cand-001',
    facilitatorName: 'Ahmad Faiz Robbani, S.E.I',
    title: 'Digitalisasi Kas & POS Muamalah Syariah Masjid Raya Mujahidin',
    pillar: 'Bermuamalah',
    targetEntity: 'Masjid Raya Mujahidin & 14 UMKM Coblong',
    description: 'Implementasi sistem kas transparan DKM dan Point of Sales (POS) syariah terintegrasi untuk pedagang jamaah tanpa bunga pinjaman ribawi.',
    status: 'Sedang Berjalan',
    progressPercentage: 75,
    startDate: '2026-08-01',
    targetCompletionDate: '2026-09-15',
    priority: 'Tinggi',
    notes: '5 UMKM makanan/minuman sudah aktif menggunakan etalase digital. Sosialisasi tahap kedua ke pengurus DKM terjadwal pekan ini.',
    lastUpdated: '2026-08-20',
    impactMetric: {
      label: 'Jamaah & Pengguna Terlayani',
      value: '1.850 Jamaah'
    },
    milestones: [
      { id: 'm-1', label: 'Sosialisasi awal & persetujuan Dewan Pembina DKM', completed: true, dueDate: '2026-08-05' },
      { id: 'm-2', label: 'Setup perangkat & integrasi sistem kas masjid', completed: true, dueDate: '2026-08-12' },
      { id: 'm-3', label: 'Onboarding 5 UMKM kuliner jamaah ke POS Muamalah', completed: true, dueDate: '2026-08-18' },
      { id: 'm-4', label: 'Uji coba penerbitan laporan kas mingguan otomatis', completed: false, dueDate: '2026-08-28' },
      { id: 'm-5', label: 'Audit evaluasi bagi hasil Mudharabah berkala', completed: false, dueDate: '2026-09-10' }
    ],
    comments: [
      {
        id: 'c-001',
        authorId: 'mgr-01',
        authorName: 'Ustadz H. Lukman Hakim',
        authorRole: 'Manager / Dewan Pembina',
        content: 'Pastikan integrasi POS langsung terhubung ke kas Wadiah syariah DKM tanpa rekening perantara konvensional.',
        timestamp: '2026-08-14 09:30',
        pinned: true,
        category: 'Arahan Manajerial'
      },
      {
        id: 'c-002',
        authorId: 'cand-001',
        authorName: 'Ahmad Faiz Robbani',
        authorRole: 'Fasilitator',
        content: 'Siap Ustadz, sudah dikonfigurasi langsung ke Bank Syariah Indonesia giro Wadiah DKM. 5 pedagang awal sudah mulai transaksi qris hari ini.',
        timestamp: '2026-08-18 14:15',
        pinned: false,
        category: 'Catatan Lapangan'
      },
      {
        id: 'c-003',
        authorId: 'aud-01',
        authorName: 'Dewan Pakar Muamalah',
        authorRole: 'Auditor Syariah',
        content: 'Akad titipan dan bagi hasil mudharabah etalase digital telah diverifikasi sah dan sesuai fatwa DSN-MUI.',
        timestamp: '2026-08-19 11:00',
        pinned: false,
        category: 'Review Syariah'
      }
    ]
  },
  {
    id: 'init-002',
    facilitatorId: 'cand-001',
    facilitatorName: 'Ahmad Faiz Robbani, S.E.I',
    title: 'Pendampingan Sertifikasi Halal Gratis (SEHATI) UMKM Kuliner',
    pillar: 'Bersyariah',
    targetEntity: 'Klaster Sentra Kuliner Barokah Coblong',
    description: 'Fasilitasi kurasi bahan baku, audit skema rantai pasok halal, dan pendaftaran sertifikasi halal resmi BPJPH untuk merchant binaan masjid.',
    status: 'Sedang Berjalan',
    progressPercentage: 85,
    startDate: '2026-08-05',
    targetCompletionDate: '2026-09-01',
    priority: 'Tinggi',
    notes: '8 dari 10 warung telah diverifikasi bebas dari kontaminasi non-halal. Menunggu verifikasi berkas tahap akhir.',
    lastUpdated: '2026-08-19',
    impactMetric: {
      label: 'Merchant Terverifikasi Halal',
      value: '8 / 10 UMKM'
    },
    milestones: [
      { id: 'm-6', label: 'Identifikasi daftar bahan baku dan titik kritis kehalalan', completed: true, dueDate: '2026-08-08' },
      { id: 'm-7', label: 'Pengisian data Sistem Informasi Halal (SIHALAL)', completed: true, dueDate: '2026-08-14' },
      { id: 'm-8', label: 'Verifikasi lapangan pendamping PPH', completed: true, dueDate: '2026-08-17' },
      { id: 'm-9', label: 'Penerbitan Surat Ketetapan Halal MUI & Sertifikat BPJPH', completed: false, dueDate: '2026-08-30' }
    ],
    comments: [
      {
        id: 'c-004',
        authorId: 'mgr-01',
        authorName: 'Ustadz H. Lukman Hakim',
        authorRole: 'Manager / Dewan Pembina',
        content: 'Mohon 2 UMKM yang tersisa dibantu verifikasi bumbu racik kemasannya agar bisa terbit bersamaan sebelum akhir bulan.',
        timestamp: '2026-08-16 16:20',
        pinned: true,
        category: 'Arahan Manajerial'
      },
      {
        id: 'c-005',
        authorId: 'cand-001',
        authorName: 'Ahmad Faiz Robbani',
        authorRole: 'Fasilitator',
        content: 'Berkas audit bahan bumbu 2 warung sate dan bakso sudah diserahkan ke auditor halal pagi ini. Target tuntas minggu ini.',
        timestamp: '2026-08-19 13:40',
        pinned: false,
        category: 'Catatan Lapangan'
      }
    ]
  },
  {
    id: 'init-003',
    facilitatorId: 'cand-001',
    facilitatorName: 'Ahmad Faiz Robbani, S.E.I',
    title: 'Penerbitan Bank Materi Kultum Digital 7 Menit Kaffah',
    pillar: 'Berdakwah',
    targetEntity: 'Grup WhatsApp Jamaah Mujahidin & Al-Lathiif',
    description: 'Penyusunan dan distribusi 12 modul kultum tematik fiqih muamalah kontemporer yang aplikatif dan mudah dibagikan antar-jamaah.',
    status: 'Selesai Kaffah',
    progressPercentage: 100,
    startDate: '2026-08-02',
    targetCompletionDate: '2026-08-18',
    priority: 'Sedang',
    notes: 'Seluruh materi telah diunggah ke pustaka dakwah dan di-broadcast ke lebih dari 3.400 jamaah dengan respon sangat positif.',
    lastUpdated: '2026-08-18',
    impactMetric: {
      label: 'Total Pembaca & Bagikan',
      value: '3.450 Jamaah'
    },
    milestones: [
      { id: 'm-10', label: 'Kurasi dalil Al-Qur\'an dan As-Sunnah shahih seputar muamalah', completed: true, dueDate: '2026-08-04' },
      { id: 'm-11', label: 'Penulisan 12 draf kultum 7 menit & panduan aksi harian', completed: true, dueDate: '2026-08-10' },
      { id: 'm-12', label: 'Uji keterbacaan & format WhatsApp broadcast template', completed: true, dueDate: '2026-08-15' },
      { id: 'm-13', label: 'Peluncuran serentak di 2 masjid mitra', completed: true, dueDate: '2026-08-18' }
    ]
  },
  {
    id: 'init-004',
    facilitatorId: 'cand-001',
    facilitatorName: 'Ahmad Faiz Robbani, S.E.I',
    title: 'Inkubator Wirausaha Muda & Penyaluran Qardhul Hasan',
    pillar: 'Berjamaah',
    targetEntity: 'Remaja Masjid Al-Lathiif Komunitas Pemuda',
    description: 'Pengkaderan pemuda masjid menjadi wirausahawan syariah tangguh melalui pembinaan intensif dan penyaluran dana infak produktif bergulir.',
    status: 'Menunggu Verifikasi',
    progressPercentage: 60,
    startDate: '2026-08-10',
    targetCompletionDate: '2026-09-30',
    priority: 'Sedang',
    notes: '24 proposal usaha pemuda telah dikurasi. Menunggu persetujuan komite pendanaan DKM.',
    lastUpdated: '2026-08-19',
    impactMetric: {
      label: 'Pemuda Terbina',
      value: '24 Wirausaha Muda'
    },
    milestones: [
      { id: 'm-14', label: 'Workshop pembekalan dasar Fiqih Wirausaha & Model Bisnis', completed: true, dueDate: '2026-08-12' },
      { id: 'm-15', label: 'Kurasi dan review 24 proposal bisnis pemuda', completed: true, dueDate: '2026-08-17' },
      { id: 'm-16', label: 'Persetujuan akad Qardhul Hasan oleh komite DKM', completed: false, dueDate: '2026-08-25' },
      { id: 'm-17', label: 'Penyaluran modal bergulir tahap 1 & pendampingan omzet', completed: false, dueDate: '2026-09-15' }
    ]
  },

  // cand-002: Ustazah Nurul Azizah, M.Pd.I
  {
    id: 'init-005',
    facilitatorId: 'cand-002',
    facilitatorName: 'Ustazah Nurul Azizah, M.Pd.I',
    title: 'Kurikulum Majelis Taklim Fiqih Ibadah & Keluarga Sakinah',
    pillar: 'Berdakwah',
    targetEntity: 'Masjid Jami Nurul Huda & Masjid Kampus Mardliyyah',
    description: 'Penyusunan kurikulum tematik 16 pekan untuk pembinaan keluarga sakinah, fiqih wanita, dan literasi muamalah rumah tangga.',
    status: 'Sedang Berjalan',
    progressPercentage: 80,
    startDate: '2026-08-08',
    targetCompletionDate: '2026-09-20',
    priority: 'Tinggi',
    notes: 'Modul pekan 1-8 telah berjalan dengan kehadiran rutin rata-rata 180 ibu-ibu jamaah per pertemuan.',
    lastUpdated: '2026-08-19',
    impactMetric: {
      label: 'Jamaah Muslimah Terbina',
      value: '920 Jamaah'
    },
    milestones: [
      { id: 'm-18', label: 'Penyusunan draf kurikulum 16 pertemuan tematik', completed: true, dueDate: '2026-08-10' },
      { id: 'm-19', label: 'Distribusi booklet panduan dan infografis digital', completed: true, dueDate: '2026-08-14' },
      { id: 'm-20', label: 'Pelaksanaan kajian tatap muka pekan 1 s.d 4', completed: true, dueDate: '2026-08-18' },
      { id: 'm-21', label: 'Penyelenggaraan Tabligh Akbar & Wisuda Literasi Fiqih', completed: false, dueDate: '2026-09-20' }
    ]
  },
  {
    id: 'init-006',
    facilitatorId: 'cand-002',
    facilitatorName: 'Ustazah Nurul Azizah, M.Pd.I',
    title: 'Audit & Penyesuaian Syariah Arisan Berdaya Majelis Taklim',
    pillar: 'Bersyariah',
    targetEntity: 'Komunitas Majelis Taklim Nurul Huda',
    description: 'Restrukturisasi skema simpanan arisan ibu-ibu jamaah agar 100% bebas dari unsur riba qardh dan gharar dengan mengganti persentase admin ke infak sukarela.',
    status: 'Selesai Kaffah',
    progressPercentage: 100,
    startDate: '2026-08-10',
    targetCompletionDate: '2026-08-17',
    priority: 'Tinggi',
    notes: 'Format akad baru telah disepakati oleh 65 anggota arisan dan disahkan oleh Ketua DKM.',
    lastUpdated: '2026-08-17',
    impactMetric: {
      label: 'Dana Dikelola Syar\'i',
      value: 'Rp 35 Jt / bln'
    },
    milestones: [
      { id: 'm-22', label: 'Audit skema penarikan dan potongan biaya admin lama', completed: true, dueDate: '2026-08-11' },
      { id: 'm-23', label: 'Sosialisasi kaidah syariat akad Qardh dan Tabarru\'', completed: true, dueDate: '2026-08-13' },
      { id: 'm-24', label: 'Penandatanganan lembar kesepakatan akad baru', completed: true, dueDate: '2026-08-15' },
      { id: 'm-25', label: 'Penerbitan surat kepatuhan syariah majelis', completed: true, dueDate: '2026-08-17' }
    ],
    comments: [
      {
        id: 'c-006',
        authorId: 'mgr-01',
        authorName: 'Ustadz H. Lukman Hakim',
        authorRole: 'Manager / Dewan Pembina',
        content: 'Bagus sekali ustadzah, ini bisa menjadi percontohan nasional untuk majelis taklim di daerah lain.',
        timestamp: '2026-08-17 17:00',
        pinned: true,
        category: 'Feedback Positif'
      },
      {
        id: 'c-007',
        authorId: 'cand-002',
        authorName: 'Ustazah Nurul Azizah',
        authorRole: 'Fasilitator',
        content: 'Alhamdulillah 65 ibu-ibu sangat antusias karena merasa lebih tenang simpanannya berkah tanpa riba.',
        timestamp: '2026-08-17 19:20',
        pinned: false,
        category: 'Catatan Lapangan'
      }
    ]
  },
  {
    id: 'init-007',
    facilitatorId: 'cand-002',
    facilitatorName: 'Ustazah Nurul Azizah, M.Pd.I',
    title: 'Konsolidasi Kader Relawan Muslimah & Posko Sembako Berkah',
    pillar: 'Berjamaah',
    targetEntity: 'Majelis Taklim Sleman & Wilayah Kampus DIY',
    description: 'Membangun jaringan kader relawan muslimah untuk mendampingi keluarga dhuafa dan menyalurkan beras santunan secara berkala.',
    status: 'Sedang Berjalan',
    progressPercentage: 50,
    startDate: '2026-08-12',
    targetCompletionDate: '2026-09-30',
    priority: 'Sedang',
    notes: '18 kader relawan telah terdata di aplikasi ABDICity. Tahap persiapan peresmian posko logistik santunan beras.',
    lastUpdated: '2026-08-18',
    impactMetric: {
      label: 'Kader Relawan Terkoordinasi',
      value: '18 Relawan'
    },
    milestones: [
      { id: 'm-26', label: 'Pemetaan data keluarga mustahik di 5 RW binaan', completed: true, dueDate: '2026-08-14' },
      { id: 'm-27', label: 'Pembekalan kader relawan tentang adab mendampingi dhuafa', completed: true, dueDate: '2026-08-17' },
      { id: 'm-28', label: 'Integrasi data penyaluran ke sistem otomasi kas DKM', completed: false, dueDate: '2026-08-28' },
      { id: 'm-29', label: 'Penyaluran beras santunan perdana 1,5 ton', completed: false, dueDate: '2026-09-10' }
    ]
  },

  // cand-003: Rian Hidayatullah, S.T
  {
    id: 'init-008',
    facilitatorId: 'cand-003',
    facilitatorName: 'Rian Hidayatullah, S.T',
    title: 'Standardisasi Digitalisasi Database 2.500 Jamaah & Kas DKM',
    pillar: 'Berjamaah',
    targetEntity: 'Masjid Baitul Muttaqin & Al-Akbar Cluster Selatan',
    description: 'Modernisasi sistem pendataan kartu keluarga jamaah dan tata kelola kas masjid dengan sistem otomasi cloud ABDICity.',
    status: 'Sedang Berjalan',
    progressPercentage: 40,
    startDate: '2026-08-15',
    targetCompletionDate: '2026-09-25',
    priority: 'Tinggi',
    notes: 'Infrastruktur cloud telah terkonfigurasi. 1.200 KK telah masuk tahap verifikasi data.',
    lastUpdated: '2026-08-19',
    impactMetric: {
      label: 'Data Jamaah Terintegrasi',
      value: '1.200 / 2.500 KK'
    },
    milestones: [
      { id: 'm-30', label: 'Audit sistem pembukuan manual & inventarisasi data lama', completed: true, dueDate: '2026-08-16' },
      { id: 'm-31', label: 'Setup database terenkripsi & pelatihan operator DKM', completed: true, dueDate: '2026-08-18' },
      { id: 'm-32', label: 'Sosialisasi input data mandiri via formulir digital', completed: false, dueDate: '2026-08-27' },
      { id: 'm-33', label: 'Uji coba siaran info masjid via WhatsApp Gateway', completed: false, dueDate: '2026-09-10' }
    ]
  },
  {
    id: 'init-009',
    facilitatorId: 'cand-003',
    facilitatorName: 'Rian Hidayatullah, S.T',
    title: 'Verifikasi Syariah & Restrukturisasi Koperasi Simpan Usaha',
    pillar: 'Bersyariah',
    targetEntity: 'Koperasi DKM Al-Muhajirin Wonokromo',
    description: 'Audit kepatuhan akad Mudharabah dan Ijarah untuk menghapuskan sistem denda keterlambatan dan mengganti dengan skema ta\'zir dana sosial.',
    status: 'Menunggu Verifikasi',
    progressPercentage: 65,
    startDate: '2026-08-12',
    targetCompletionDate: '2026-09-10',
    priority: 'Tinggi',
    notes: 'Draf akad revisi telah selesai disusun dan diserahkan kepada dewan pengawas syariah DSN-MUI perwakilan wilayah.',
    lastUpdated: '2026-08-20',
    impactMetric: {
      label: 'Nilai Portofolio Koperasi',
      value: 'Rp 120 Juta'
    },
    milestones: [
      { id: 'm-34', label: 'Audit portofolio pembiayaan & klausul denda keterlambatan', completed: true, dueDate: '2026-08-14' },
      { id: 'm-35', label: 'Penyusunan draft klausul akad Mudharabah sesuai Fatwa DSN-MUI', completed: true, dueDate: '2026-08-18' },
      { id: 'm-36', label: 'Rapat pleno pengurus koperasi & dewan syariah', completed: false, dueDate: '2026-08-26' },
      { id: 'm-37', label: 'Penandatanganan addendum akad seluruh anggota koperasi', completed: false, dueDate: '2026-09-05' }
    ]
  },

  // cand-004: Dr. H. Faisal Basri, Lc., M.A.
  {
    id: 'init-010',
    facilitatorId: 'cand-004',
    facilitatorName: 'Dr. H. Faisal Basri, Lc., M.A.',
    title: 'Standardisasi Khutbah & Silabus Fiqih Muamalah Se-Solo Raya',
    pillar: 'Berdakwah',
    targetEntity: 'Masjid Raya Sheikh Zayed & Jaringan DKM Solo Raya',
    description: 'Penyusunan dan distribusi buku panduan khutbah tematik anti-riba serta fiqih perdagangan digital bagi 30 masjid rujukan.',
    status: 'Selesai Kaffah',
    progressPercentage: 100,
    startDate: '2026-08-01',
    targetCompletionDate: '2026-08-15',
    priority: 'Tinggi',
    notes: 'Buku panduan telah dibagikan ke 45 khatib dan DKM percontohan di Solo Raya.',
    lastUpdated: '2026-08-16',
    impactMetric: {
      label: 'Khatib & DKM Terbina',
      value: '45 Masjid'
    },
    milestones: [
      { id: 'm-38', label: 'Penyusunan modul khutbah 12 tema fiqih muamalah', completed: true, dueDate: '2026-08-05' },
      { id: 'm-39', label: 'Review dewan syariah & DSN-MUI', completed: true, dueDate: '2026-08-08' },
      { id: 'm-40', label: 'Halaqah briefing 45 khatib masjid rujukan', completed: true, dueDate: '2026-08-12' },
      { id: 'm-41', label: 'Penerbitan silabus khutbah digital ABDICity', completed: true, dueDate: '2026-08-15' }
    ]
  },
  {
    id: 'init-011',
    facilitatorId: 'cand-004',
    facilitatorName: 'Dr. H. Faisal Basri, Lc., M.A.',
    title: 'Klinik Konsultasi Syariah & Audit Akad Usaha Jamaah',
    pillar: 'Bersyariah',
    targetEntity: 'Masjid Al-Wustho Mangkunegaran',
    description: 'Penyediaan posko konsultasi fiqih muamalah mingguan dan pendampingan verifikasi bebas riba bagi pengusaha muslim.',
    status: 'Selesai Kaffah',
    progressPercentage: 100,
    startDate: '2026-08-05',
    targetCompletionDate: '2026-08-18',
    priority: 'Tinggi',
    notes: '28 pelaku usaha telah menyelesaikan sesi audit akad dan memperoleh rekomendasi syariah.',
    lastUpdated: '2026-08-18',
    impactMetric: {
      label: 'Konsultasi Akad Tuntas',
      value: '28 UMKM'
    },
    milestones: [
      { id: 'm-42', label: 'Pembukaan registrasi online konsultasi syariah', completed: true, dueDate: '2026-08-07' },
      { id: 'm-43', label: 'Pelaksanaan sidang telaah akad mudharabah & ijarah', completed: true, dueDate: '2026-08-14' },
      { id: 'm-44', label: 'Penerbitan surat kelayakan syariah', completed: true, dueDate: '2026-08-18' }
    ]
  },
  {
    id: 'init-012',
    facilitatorId: 'cand-004',
    facilitatorName: 'Dr. H. Faisal Basri, Lc., M.A.',
    title: 'Halaqah Kaderisasi 50 Fasilitator Muda Islamicity Jateng',
    pillar: 'Berjamaah',
    targetEntity: 'Kampus & Lembaga Dakwah Kampus Surakarta',
    description: 'Program akselerasi kompetensi fiqih lapangan dan teknik fasilitasi masjid bagi generasi muda.',
    status: 'Sedang Berjalan',
    progressPercentage: 75,
    startDate: '2026-08-10',
    targetCompletionDate: '2026-09-15',
    priority: 'Sedang',
    notes: '38 calon kader aktif mengikuti rangkaian modul pembelajaran pekanan.',
    lastUpdated: '2026-08-20',
    impactMetric: {
      label: 'Kader Muda Terlatih',
      value: '38 Kader'
    },
    milestones: [
      { id: 'm-45', label: 'Seleksi berkas & wawancara komitmen calon kader', completed: true, dueDate: '2026-08-12' },
      { id: 'm-46', label: 'Intensive workshop Fiqih Muamalah Lapangan', completed: true, dueDate: '2026-08-17' },
      { id: 'm-47', label: 'Penugasan magang di 10 masjid binaan', completed: false, dueDate: '2026-09-05' }
    ]
  },

  // cand-005: Hendra Kurniawan, S.E.
  {
    id: 'init-013',
    facilitatorId: 'cand-005',
    facilitatorName: 'Hendra Kurniawan, S.E.',
    title: 'Sentra Halal & Inkubasi 15 UMKM Kuliner Tebet',
    pillar: 'Bermuamalah',
    targetEntity: 'Kantin Masjid Agung Al-Azhar & Pujasera Sekitar',
    description: 'Pendampingan sertifikasi halal 100%, kurasi menu sehat thoyyib, dan digitalisasi kasir QRIS Syariah.',
    status: 'Selesai Kaffah',
    progressPercentage: 100,
    startDate: '2026-08-02',
    targetCompletionDate: '2026-08-16',
    priority: 'Tinggi',
    notes: '15 UMKM telah tersertifikasi halal dan terpasang QRIS Syariah masjid.',
    lastUpdated: '2026-08-16',
    impactMetric: {
      label: 'Omzet Sentra Halal',
      value: 'Rp 85 Jt / bln'
    },
    milestones: [
      { id: 'm-48', label: 'Sosialisasi halal self-declare & kurasi bahan baku', completed: true, dueDate: '2026-08-04' },
      { id: 'm-49', label: 'Uji klinis & input data BPJPH', completed: true, dueDate: '2026-08-10' },
      { id: 'm-50', label: 'Pemasangan signage Sentra Halal & QRIS', completed: true, dueDate: '2026-08-16' }
    ]
  },
  {
    id: 'init-014',
    facilitatorId: 'cand-005',
    facilitatorName: 'Hendra Kurniawan, S.E.',
    title: 'Penyaluran Qardhul Hasan Bergulir Rp 150 Juta Tanpa Riba',
    pillar: 'Bermuamalah',
    targetEntity: 'Masjid Baitul Mughni Setiabudi',
    description: 'Penyaluran dana infaq produktif pinjaman modal usaha tanpa bunga dengan pengembalian cicilan fleksibel.',
    status: 'Selesai Kaffah',
    progressPercentage: 100,
    startDate: '2026-08-05',
    targetCompletionDate: '2026-08-19',
    priority: 'Tinggi',
    notes: '20 pedagang kecil telah menerima dana bergulir dengan tingkat pengembalian tepat waktu 100%.',
    lastUpdated: '2026-08-19',
    impactMetric: {
      label: 'Dana Bergulir Tersalur',
      value: 'Rp 150 Juta'
    },
    milestones: [
      { id: 'm-51', label: 'Verifikasi lapangan profil usaha & kelayakan mustahik', completed: true, dueDate: '2026-08-08' },
      { id: 'm-52', label: 'Akad Qardhul Hasan di hadapan DKM', completed: true, dueDate: '2026-08-12' },
      { id: 'm-53', label: 'Pencairan modal & pembagian buku tabungan infaq', completed: true, dueDate: '2026-08-19' }
    ]
  },
  {
    id: 'init-015',
    facilitatorId: 'cand-005',
    facilitatorName: 'Hendra Kurniawan, S.E.',
    title: 'Audit & Migrasi Rekening Kas Masjid ke Giro Syariah Bebas Riba',
    pillar: 'Bersyariah',
    targetEntity: '3 Masjid Perumahan Tebet Barat',
    description: 'Pembersihan bunga simpanan giro konvensional dan relokasi kas operasional ke perbankan syariah murni.',
    status: 'Selesai Kaffah',
    progressPercentage: 100,
    startDate: '2026-08-08',
    targetCompletionDate: '2026-08-17',
    priority: 'Sedang',
    notes: 'Total saldo kas Rp 420 Juta telah resmi dipindahkan ke rekening Wadiah syariah.',
    lastUpdated: '2026-08-17',
    impactMetric: {
      label: 'Kas Masjid Dimigrasikan',
      value: 'Rp 420 Juta'
    },
    milestones: [
      { id: 'm-54', label: 'Audit rekening bank dan pemisahan dana riba terdahulu', completed: true, dueDate: '2026-08-10' },
      { id: 'm-55', label: 'Pembukaan rekening Giro Wadiah Syariah DKM', completed: true, dueDate: '2026-08-14' },
      { id: 'm-56', label: 'Penyaluran dana non-halal ke fasilitas umum MCK', completed: true, dueDate: '2026-08-17' }
    ]
  },

  // cand-006: Siti Maryam, S.Sos.
  {
    id: 'init-016',
    facilitatorId: 'cand-006',
    facilitatorName: 'Siti Maryam, S.Sos.',
    title: 'Sensus Ukhuwah & Pemetaan 1.500 KK Jamaah Dhuafa Medan',
    pillar: 'Berjamaah',
    targetEntity: 'Masjid Raya Al-Mashun Medan',
    description: 'Digitalisasi profil sosial ekonomi keluarga jamaah untuk penyaluran ZISWAF tepat sasaran berbasis sistem GIS ABDICity.',
    status: 'Selesai Kaffah',
    progressPercentage: 100,
    startDate: '2026-08-03',
    targetCompletionDate: '2026-08-16',
    priority: 'Tinggi',
    notes: 'Sensus 1.500 KK tuntas dengan klasifikasi 320 keluarga mustahik prioritas.',
    lastUpdated: '2026-08-16',
    impactMetric: {
      label: 'KK Jamaah Terdata',
      value: '1.500 KK'
    },
    milestones: [
      { id: 'm-57', label: 'Pelatihan 15 relawan pemuda pencatat sensus lapangan', completed: true, dueDate: '2026-08-05' },
      { id: 'm-58', label: 'Survei door-to-door dan input data geografis', completed: true, dueDate: '2026-08-11' },
      { id: 'm-59', label: 'Penerbitan dashboard klaster mustahik DKM', completed: true, dueDate: '2026-08-16' }
    ]
  },
  {
    id: 'init-017',
    facilitatorId: 'cand-006',
    facilitatorName: 'Siti Maryam, S.Sos.',
    title: 'Program Dapur Berkah Jumat & Distribusi 600 Porsi Bergizi',
    pillar: 'Berjamaah',
    targetEntity: 'Masjid Al-Jihad Medan',
    description: 'Inisiasi dapur umum sedekah Jumat yang memberdayakan ibu-ibu pedagang sayur sekitar masjid.',
    status: 'Selesai Kaffah',
    progressPercentage: 100,
    startDate: '2026-08-06',
    targetCompletionDate: '2026-08-18',
    priority: 'Sedang',
    notes: 'Telah berlangsung 2 putaran Jumat berkah dengan kepuasan penerima 100%.',
    lastUpdated: '2026-08-18',
    impactMetric: {
      label: 'Porsi Sedekah Tersalur',
      value: '600 Porsi'
    },
    milestones: [
      { id: 'm-60', label: 'Kerjasama pengadaan bahan dengan 8 pedagang pasar dhuafa', completed: true, dueDate: '2026-08-08' },
      { id: 'm-61', label: 'Penyusunan SOP sanitasi dan higienitas halal', completed: true, dueDate: '2026-08-12' },
      { id: 'm-62', label: 'Distribusi perdana 600 box makanan usai Shalat Jumat', completed: true, dueDate: '2026-08-18' }
    ]
  },
  {
    id: 'init-018',
    facilitatorId: 'cand-006',
    facilitatorName: 'Siti Maryam, S.Sos.',
    title: 'Kajian Rutin Parenting Islami & Fiqih Wanita Berdaya',
    pillar: 'Berdakwah',
    targetEntity: 'Majelis Taklim Khadijah Medan Amplas',
    description: 'Program edukasi bulanan fiqih keluarga sakinah dan ketahanan finansial rumah tangga muslimah.',
    status: 'Sedang Berjalan',
    progressPercentage: 60,
    startDate: '2026-08-10',
    targetCompletionDate: '2026-09-20',
    priority: 'Sedang',
    notes: '220 ibu-ibu jamaah aktif menghadiri sesi kajian pekanan.',
    lastUpdated: '2026-08-19',
    impactMetric: {
      label: 'Muslimah Terbina',
      value: '220 Ibu Jamaah'
    },
    milestones: [
      { id: 'm-63', label: 'Penyusunan kurikulum fiqih rumah tangga & panduan mendidik anak', completed: true, dueDate: '2026-08-12' },
      { id: 'm-64', label: 'Pelaksanaan sesi 1 & 2 bersama narasumber psikolog muslim', completed: true, dueDate: '2026-08-18' },
      { id: 'm-65', label: 'Evaluasi angket pemahaman syariah peserta', completed: false, dueDate: '2026-09-08' }
    ]
  }
];

