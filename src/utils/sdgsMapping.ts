import {
  FacilitatorInitiative,
  MasjidPartner,
  Pillar4B,
  ShariaAuditItem,
  UmkmBinaan
} from '../types';

export type SdgDimension =
  | 'Masyarakat'
  | 'Ekonomi Berdaya'
  | 'Tata Kelola Syariah'
  | 'Kemitraan Umat';

export interface SdgGoalDefinition {
  number: number;
  code: string;
  title: string;
  englishTitle: string;
  dimension: SdgDimension;
  color: string;
  tintBg: string;
  textOnTint: string;
  description: string;
  maqashid: string;
  alignedPillars: Pillar4B[];
  keyIndicator: string;
  keywords: string[];
}

export interface SdgComputedMetric {
  goal: SdgGoalDefinition;
  initiatives: FacilitatorInitiative[];
  initiativeCount: number;
  completedCount: number;
  inProgressCount: number;
  delayedCount: number;
  avgProgress: number;
  completionRate: number;
  pillarBreakdown: Record<Pillar4B, number>;
  relatedMasjidCount: number;
  relatedUmkmCount: number;
  relatedAuditCount: number;
  status: 'Tercapai Baik' | 'Berkembang' | 'Perlu Penguatan';
}

export type SdgTagOverrides = Record<string, number[]>;

const SDG_OVERRIDES_STORAGE_KEY = 'abdicity_sdg_initiative_overrides_v1';

export const SDG_GOALS: SdgGoalDefinition[] = [
  {
    number: 1,
    code: 'SDG 01',
    title: 'Tanpa Kemiskinan',
    englishTitle: 'No Poverty',
    dimension: 'Masyarakat',
    color: '#B8333A',
    tintBg: '#FBECEE',
    textOnTint: '#8C2328',
    description:
      'Pengentasan kemiskinan melalui ZISWAF tepat sasaran, modal bergulir tanpa riba, dan pendampingan keluarga mustahik.',
    maqashid: 'Hifdz al-Mal & Hifdz an-Nafs',
    alignedPillars: ['Berjamaah', 'Bermuamalah'],
    keyIndicator: 'Keluarga mustahik & penerima modal produktif bebas bunga',
    keywords: ['dhuafa', 'mustahik', 'ziswaf', 'qardhul hasan', 'modal bergulir', 'sembako', 'pedagang kecil', 'sensus']
  },
  {
    number: 2,
    code: 'SDG 02',
    title: 'Tanpa Kelaparan',
    englishTitle: 'Zero Hunger',
    dimension: 'Masyarakat',
    color: '#B58927',
    tintBg: '#FAF4E3',
    textOnTint: '#7C5D16',
    description:
      'Ketahanan pangan jamaah melalui dapur berkah Jumat, santunan beras rutin, dan penguatan pasar pangan lokal.',
    maqashid: 'Hifdz an-Nafs',
    alignedPillars: ['Berjamaah', 'Bermuamalah'],
    keyIndicator: 'Porsi makanan bergizi & tonase beras santunan tersalur',
    keywords: ['dapur berkah', 'porsi', 'bergizi', 'beras', 'sembako', 'pangan', 'sayur', 'makanan']
  },
  {
    number: 4,
    code: 'SDG 04',
    title: 'Pendidikan Berkualitas',
    englishTitle: 'Quality Education',
    dimension: 'Masyarakat',
    color: '#A62C37',
    tintBg: '#FAEBED',
    textOnTint: '#7D1E27',
    description:
      'Peningkatan literasi Islam kaffah, fiqih muamalah, dan kapasitas kader fasilitator muda secara berkelanjutan.',
    maqashid: "Hifdz al-'Aql & Hifdz ad-Din",
    alignedPillars: ['Berdakwah', 'Berjamaah'],
    keyIndicator: 'Modul kurikulum, kultum digital, dan kader terlatih',
    keywords: ['kurikulum', 'kultum', 'khutbah', 'silabus', 'kaderisasi', 'pelatihan', 'halaqah', 'literasi', 'kajian', 'parenting', 'edukasi']
  },
  {
    number: 5,
    code: 'SDG 05',
    title: 'Kesetaraan Gender',
    englishTitle: 'Gender Equality',
    dimension: 'Masyarakat',
    color: '#C24D30',
    tintBg: '#FBEee9',
    textOnTint: '#8F3620',
    description:
      'Pemberdayaan muslimah, majelis taklim ibu-ibu, serta kepemimpinan relawan perempuan dalam program sosial masjid.',
    maqashid: 'Hifdz an-Nasl & Keadilan',
    alignedPillars: ['Berdakwah', 'Berjamaah'],
    keyIndicator: 'Jamaah muslimah terbina & kader relawan aktif',
    keywords: ['muslimah', 'wanita', 'ibu-ibu', 'keluarga sakinah', 'parenting', 'perempuan', 'khadijah']
  },
  {
    number: 8,
    code: 'SDG 08',
    title: 'Pekerjaan Layak & Pertumbuhan Ekonomi',
    englishTitle: 'Decent Work & Economic Growth',
    dimension: 'Ekonomi Berdaya',
    color: '#8C2140',
    tintBg: '#F7EAEE',
    textOnTint: '#6B172F',
    description:
      'Pengembangan UMKM halal, kewirausahaan pemuda masjid, dan pembiayaan usaha yang adil serta bebas bunga.',
    maqashid: 'Hifdz al-Mal',
    alignedPillars: ['Bermuamalah', 'Bersyariah'],
    keyIndicator: 'UMKM binaan aktif, omzet bulanan, & wirausaha muda',
    keywords: ['umkm', 'wirausaha', 'sentra halal', 'inkubator', 'omzet', 'qardhul hasan', 'mudharabah', 'pos muamalah', 'pedagang', 'bisnis']
  },
  {
    number: 9,
    code: 'SDG 09',
    title: 'Industri, Inovasi & Infrastruktur',
    englishTitle: 'Industry, Innovation & Infrastructure',
    dimension: 'Ekonomi Berdaya',
    color: '#C45B2A',
    tintBg: '#FBF0EA',
    textOnTint: '#8E3E1A',
    description:
      'Modernisasi tata kelola masjid melalui digitalisasi database jamaah, POS syariah, QRIS, dan alur otomasi cloud.',
    maqashid: 'Maslahat & Efisiensi Umat',
    alignedPillars: ['Berjamaah', 'Bermuamalah'],
    keyIndicator: 'Masjid terdigitalisasi & sistem POS/database cloud aktif',
    keywords: ['digitalisasi', 'cloud', 'database', 'pos', 'qris', 'sistem', 'otomasi', 'gis', 'whatsapp gateway', 'kurir']
  },
  {
    number: 10,
    code: 'SDG 10',
    title: 'Berkurangnya Kesenjangan',
    englishTitle: 'Reduced Inequalities',
    dimension: 'Masyarakat',
    color: '#A12661',
    tintBg: '#F8EAF1',
    textOnTint: '#7A1B48',
    description:
      'Memperluas akses keuangan berkeadilan bebas riba serta pemerataan bantuan sosial bagi warga rentan di sekitar masjid.',
    maqashid: 'Keadilan Sosial (Al-Adl)',
    alignedPillars: ['Berjamaah', 'Bersyariah'],
    keyIndicator: 'Pemerataan dana sosial & akses simpan pinjam syar’i',
    keywords: ['dhuafa', 'mustahik', 'arisan', 'tanpa bunga', 'bebas riba', 'fleksibel', 'sensus', 'pemetaan', 'koperasi']
  },
  {
    number: 12,
    code: 'SDG 12',
    title: 'Konsumsi & Produksi Bertanggung Jawab',
    englishTitle: 'Responsible Consumption & Production',
    dimension: 'Ekonomi Berdaya',
    color: '#9C7323',
    tintBg: '#F8F2E4',
    textOnTint: '#705116',
    description:
      'Menjamin rantai pasok pangan dan produk UMKM berstandar halalan thoyyiban, higienis, dan transparan.',
    maqashid: 'Halalan Thoyyiban',
    alignedPillars: ['Bersyariah', 'Bermuamalah'],
    keyIndicator: 'Merchant & produk tersertifikasi halal BPJPH',
    keywords: ['halal', 'sehati', 'bpjph', 'thoyyib', 'bahan baku', 'sanitasi', 'higienitas', 'kuliner', 'sihalal', 'pph']
  },
  {
    number: 16,
    code: 'SDG 16',
    title: 'Kelembagaan Tangguh & Berkeadilan',
    englishTitle: 'Peace, Justice & Strong Institutions',
    dimension: 'Tata Kelola Syariah',
    color: '#245B82',
    tintBg: '#EBF2F7',
    textOnTint: '#19425F',
    description:
      'Transparansi kas masjid, audit kepatuhan akad DSN-MUI, dan tata kelola koperasi syariah yang amanah.',
    maqashid: 'Amanah & Kepastian Akad',
    alignedPillars: ['Bersyariah', 'Berjamaah'],
    keyIndicator: 'Audit syariah tuntas & kas masjid bermigrasi ke syariah',
    keywords: ['audit', 'akad', 'syariah', 'dsn-mui', 'wadiah', 'giro', 'transparan', 'rekening', 'kepatuhan', 'klinik konsultasi', 'verifikasi', 'denda']
  },
  {
    number: 17,
    code: 'SDG 17',
    title: 'Kemitraan untuk Mencapai Tujuan',
    englishTitle: 'Partnerships for the Goals',
    dimension: 'Kemitraan Umat',
    color: '#274463',
    tintBg: '#ECEFF4',
    textOnTint: '#1B3149',
    description:
      'Kolaborasi lintas DKM, ulama, kampus, asosiasi UMKM, dan relawan untuk memperluas dampak ekosistem ABDICity.',
    maqashid: "Ta'awun & Ukhuwah",
    alignedPillars: ['Berjamaah', 'Berdakwah', 'Bersyariah', 'Bermuamalah'],
    keyIndicator: 'Masjid mitra, jaringan DKM, dan kolaborasi strategis aktif',
    keywords: ['jaringan', 'dkm', 'mitra', 'solo raya', 'kampus', 'lembaga', 'komunitas', 'kerjasama', 'relawan', 'serentak', 'masjid raya']
  }
];

export function loadSdgOverrides(): SdgTagOverrides {
  try {
    const raw = localStorage.getItem(SDG_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSdgOverrides(overrides: SdgTagOverrides): void {
  try {
    localStorage.setItem(SDG_OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage write errors
  }
}

/**
 * Deterministic SDG mapping for an initiative based on its title, description,
 * target entity, notes, and 4B pillar. Respects user overrides if present.
 */
export function getInitiativeSdgNumbers(
  initiative: FacilitatorInitiative,
  overrides: SdgTagOverrides = {}
): number[] {
  const custom = overrides[initiative.id];
  if (Array.isArray(custom)) {
    return custom.filter((n) => SDG_GOALS.some((g) => g.number === n)).sort((a, b) => a - b);
  }

  const haystack = [
    initiative.title,
    initiative.description,
    initiative.targetEntity,
    initiative.notes || '',
    initiative.impactMetric.label
  ]
    .join(' ')
    .toLowerCase();

  const matched = new Set<number>();

  for (const goal of SDG_GOALS) {
    if (goal.keywords.some((kw) => haystack.includes(kw))) {
      matched.add(goal.number);
    }
  }

  // Fallback by 4B pillar so every initiative contributes meaningfully
  if (matched.size === 0) {
    if (initiative.pillar === 'Berdakwah') matched.add(4);
    else if (initiative.pillar === 'Bersyariah') matched.add(16);
    else if (initiative.pillar === 'Berjamaah') matched.add(17);
    else if (initiative.pillar === 'Bermuamalah') matched.add(8);
  }

  return Array.from(matched).sort((a, b) => a - b);
}

export function computeSdgMetrics(
  initiatives: FacilitatorInitiative[],
  masjidList: MasjidPartner[],
  umkmList: UmkmBinaan[],
  auditList: ShariaAuditItem[],
  overrides: SdgTagOverrides = {}
): SdgComputedMetric[] {
  return SDG_GOALS.map((goal) => {
    const linked = initiatives.filter((init) =>
      getInitiativeSdgNumbers(init, overrides).includes(goal.number)
    );

    const completedCount = linked.filter((i) => i.status === 'Selesai Kaffah').length;
    const inProgressCount = linked.filter(
      (i) => i.status === 'Sedang Berjalan' || i.status === 'Menunggu Verifikasi'
    ).length;
    const delayedCount = linked.filter((i) => i.status === 'Tertunda').length;

    const avgProgress =
      linked.length > 0
        ? Math.round(linked.reduce((acc, i) => acc + i.progressPercentage, 0) / linked.length)
        : 0;

    const completionRate =
      linked.length > 0 ? Math.round((completedCount / linked.length) * 100) : 0;

    const pillarBreakdown: Record<Pillar4B, number> = {
      Berdakwah: 0,
      Bersyariah: 0,
      Berjamaah: 0,
      Bermuamalah: 0
    };
    linked.forEach((init) => {
      pillarBreakdown[init.pillar] += 1;
    });

    const relatedMasjidCount =
      goal.alignedPillars.includes('Berjamaah') || goal.number === 17
        ? masjidList.length
        : masjidList.filter((m) =>
            m.activePrograms.some((prog) =>
              goal.keywords.some((kw) => prog.toLowerCase().includes(kw))
            )
          ).length;

    const relatedUmkmCount =
      goal.alignedPillars.includes('Bermuamalah') || goal.number === 12
        ? umkmList.length
        : umkmList.filter((u) =>
            goal.keywords.some((kw) =>
              `${u.productType} ${u.fundingScheme} ${u.halalStatus}`.toLowerCase().includes(kw)
            )
          ).length;

    const relatedAuditCount =
      goal.number === 16 || goal.number === 12 || goal.alignedPillars.includes('Bersyariah')
        ? auditList.length
        : auditList.filter((a) =>
            goal.keywords.some((kw) =>
              `${a.businessOrEventName} ${a.akadType} ${a.category}`.toLowerCase().includes(kw)
            )
          ).length;

    let status: SdgComputedMetric['status'] = 'Perlu Penguatan';
    if (linked.length >= 3 && avgProgress >= 80 && delayedCount === 0) {
      status = 'Tercapai Baik';
    } else if (linked.length >= 2 && avgProgress >= 60) {
      status = 'Berkembang';
    }

    return {
      goal,
      initiatives: linked,
      initiativeCount: linked.length,
      completedCount,
      inProgressCount,
      delayedCount,
      avgProgress,
      completionRate,
      pillarBreakdown,
      relatedMasjidCount,
      relatedUmkmCount,
      relatedAuditCount,
      status
    };
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSdgsToCSV(metrics: SdgComputedMetric[]): void {
  const headers = [
    'Kode SDG',
    'Tujuan SDGs',
    'Dimensi',
    'Pilar 4B Terkait',
    'Maqashid Syariah',
    'Status Capaian',
    'Jumlah Inisiatif',
    'Selesai Kaffah',
    'Berjalan/Verifikasi',
    'Tertunda',
    'Rata-rata Progres (%)',
    'Masjid Terkait',
    'UMKM Terkait',
    'Audit Syariah Terkait',
    'Daftar Inisiatif'
  ];

  const rows = metrics.map((m) => [
    m.goal.code,
    m.goal.title,
    m.goal.dimension,
    m.goal.alignedPillars.join(' | '),
    m.goal.maqashid,
    m.status,
    m.initiativeCount,
    m.completedCount,
    m.inProgressCount,
    m.delayedCount,
    m.avgProgress,
    m.relatedMasjidCount,
    m.relatedUmkmCount,
    m.relatedAuditCount,
    m.initiatives.map((i) => `${i.title} (${i.progressPercentage}%)`).join(' | ')
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `Laporan-SDGs-Islamicity-Hub-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
