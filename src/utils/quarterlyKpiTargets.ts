import { Pillar4B } from '../types';

export type QuarterId = 'Q3-2026' | 'Q4-2026' | 'Q1-2027' | 'Q2-2027';

export interface QuarterMeta {
  id: QuarterId;
  label: string;
  period: string;
}

export const QUARTER_OPTIONS: QuarterMeta[] = [
  { id: 'Q3-2026', label: 'Q3 2026', period: 'Jul – Sep 2026' },
  { id: 'Q4-2026', label: 'Q4 2026', period: 'Okt – Des 2026' },
  { id: 'Q1-2027', label: 'Q1 2027', period: 'Jan – Mar 2027' },
  { id: 'Q2-2027', label: 'Q2 2027', period: 'Apr – Jun 2027' }
];

export interface QuarterlyKpiValues {
  'kpi-dakwah-init': number;
  'kpi-dakwah-modul': number;
  'kpi-dakwah-jamaah': number;
  'kpi-dakwah-khutbah': number;
  'kpi-syariah-init': number;
  'kpi-syariah-audit': number;
  'kpi-syariah-certified': number;
  'kpi-syariah-index': number;
  'kpi-berjamaah-init': number;
  'kpi-berjamaah-masjid': number;
  'kpi-berjamaah-jamaah': number;
  'kpi-berjamaah-digital': number;
  'kpi-muamalah-init': number;
  'kpi-muamalah-umkm': number;
  'kpi-muamalah-omzet': number;
  'kpi-muamalah-qardh': number;
}

export type QuarterlyTargetKey = keyof QuarterlyKpiValues;

export interface QuarterlyKpiFieldDefinition {
  id: QuarterlyTargetKey;
  pillar: Pillar4B;
  label: string;
  unit: string;
  step: number;
  min: number;
  max?: number;
  isDecimal?: boolean;
}

export const QUARTERLY_KPI_FIELDS: QuarterlyKpiFieldDefinition[] = [
  {
    id: 'kpi-dakwah-init',
    pillar: 'Berdakwah',
    label: 'Target Inisiatif Lapangan',
    unit: 'Inisiatif',
    step: 1,
    min: 1,
    max: 100
  },
  {
    id: 'kpi-dakwah-modul',
    pillar: 'Berdakwah',
    label: 'Kurikulum & Materi Tersertifikasi',
    unit: 'Modul',
    step: 1,
    min: 1,
    max: 100
  },
  {
    id: 'kpi-dakwah-jamaah',
    pillar: 'Berdakwah',
    label: 'Jangkauan Jamaah Binaan Dakwah',
    unit: 'Jamaah',
    step: 250,
    min: 100,
    max: 1000000
  },
  {
    id: 'kpi-dakwah-khutbah',
    pillar: 'Berdakwah',
    label: 'Khutbah & Tabligh Terjadwal',
    unit: 'Jadwal',
    step: 1,
    min: 1,
    max: 200
  },
  {
    id: 'kpi-syariah-init',
    pillar: 'Bersyariah',
    label: 'Target Inisiatif Kepatuhan Syariah',
    unit: 'Inisiatif',
    step: 1,
    min: 1,
    max: 100
  },
  {
    id: 'kpi-syariah-audit',
    pillar: 'Bersyariah',
    label: 'Skema Transaksi Terverifikasi DSN',
    unit: 'Skema Akad',
    step: 1,
    min: 1,
    max: 100
  },
  {
    id: 'kpi-syariah-certified',
    pillar: 'Bersyariah',
    label: 'Fasilitator Lulus Sertifikasi Syariah',
    unit: 'Fasilitator',
    step: 1,
    min: 1,
    max: 100
  },
  {
    id: 'kpi-syariah-index',
    pillar: 'Bersyariah',
    label: 'Indeks Kepatuhan Bebas Riba & Gharar',
    unit: '% Kepatuhan',
    step: 0.5,
    min: 50,
    max: 100,
    isDecimal: true
  },
  {
    id: 'kpi-berjamaah-init',
    pillar: 'Berjamaah',
    label: 'Target Inisiatif Berjamaah',
    unit: 'Inisiatif',
    step: 1,
    min: 1,
    max: 100
  },
  {
    id: 'kpi-berjamaah-masjid',
    pillar: 'Berjamaah',
    label: 'Kemitraan Masjid Binaan',
    unit: 'Masjid',
    step: 1,
    min: 1,
    max: 200
  },
  {
    id: 'kpi-berjamaah-jamaah',
    pillar: 'Berjamaah',
    label: 'Total Jamaah Terintegrasi Platform',
    unit: 'Jamaah',
    step: 500,
    min: 100,
    max: 1000000
  },
  {
    id: 'kpi-berjamaah-digital',
    pillar: 'Berjamaah',
    label: 'Digitalisasi Kas & Broadcast Jadwal',
    unit: 'Masjid Otomasi',
    step: 1,
    min: 1,
    max: 200
  },
  {
    id: 'kpi-muamalah-init',
    pillar: 'Bermuamalah',
    label: 'Target Inisiatif Pemberdayaan UMKM',
    unit: 'Inisiatif',
    step: 1,
    min: 1,
    max: 100
  },
  {
    id: 'kpi-muamalah-umkm',
    pillar: 'Bermuamalah',
    label: 'UMKM Halal Binaan',
    unit: 'UMKM',
    step: 1,
    min: 1,
    max: 500
  },
  {
    id: 'kpi-muamalah-omzet',
    pillar: 'Bermuamalah',
    label: 'Target Omzet Agregat UMKM Binaan',
    unit: 'Juta/bln',
    step: 10,
    min: 1,
    max: 10000,
    isDecimal: true
  },
  {
    id: 'kpi-muamalah-qardh',
    pillar: 'Bermuamalah',
    label: 'Penyaluran Qardhul Hasan Bebas Bunga',
    unit: 'Juta',
    step: 5,
    min: 1,
    max: 10000,
    isDecimal: true
  }
];

export const DEFAULT_QUARTERLY_TARGETS: Record<QuarterId, QuarterlyKpiValues> = {
  'Q3-2026': {
    'kpi-dakwah-init': 5,
    'kpi-dakwah-modul': 6,
    'kpi-dakwah-jamaah': 5000,
    'kpi-dakwah-khutbah': 12,
    'kpi-syariah-init': 5,
    'kpi-syariah-audit': 6,
    'kpi-syariah-certified': 5,
    'kpi-syariah-index': 95.0,
    'kpi-berjamaah-init': 5,
    'kpi-berjamaah-masjid': 6,
    'kpi-berjamaah-jamaah': 10000,
    'kpi-berjamaah-digital': 6,
    'kpi-muamalah-init': 5,
    'kpi-muamalah-umkm': 8,
    'kpi-muamalah-omzet': 150.0,
    'kpi-muamalah-qardh': 50.0
  },
  'Q4-2026': {
    'kpi-dakwah-init': 6,
    'kpi-dakwah-modul': 8,
    'kpi-dakwah-jamaah': 6500,
    'kpi-dakwah-khutbah': 16,
    'kpi-syariah-init': 6,
    'kpi-syariah-audit': 8,
    'kpi-syariah-certified': 6,
    'kpi-syariah-index': 96.0,
    'kpi-berjamaah-init': 6,
    'kpi-berjamaah-masjid': 8,
    'kpi-berjamaah-jamaah': 12500,
    'kpi-berjamaah-digital': 8,
    'kpi-muamalah-init': 6,
    'kpi-muamalah-umkm': 10,
    'kpi-muamalah-omzet': 200.0,
    'kpi-muamalah-qardh': 75.0
  },
  'Q1-2027': {
    'kpi-dakwah-init': 7,
    'kpi-dakwah-modul': 10,
    'kpi-dakwah-jamaah': 8000,
    'kpi-dakwah-khutbah': 20,
    'kpi-syariah-init': 7,
    'kpi-syariah-audit': 10,
    'kpi-syariah-certified': 8,
    'kpi-syariah-index': 97.0,
    'kpi-berjamaah-init': 7,
    'kpi-berjamaah-masjid': 10,
    'kpi-berjamaah-jamaah': 15000,
    'kpi-berjamaah-digital': 10,
    'kpi-muamalah-init': 7,
    'kpi-muamalah-umkm': 12,
    'kpi-muamalah-omzet': 250.0,
    'kpi-muamalah-qardh': 100.0
  },
  'Q2-2027': {
    'kpi-dakwah-init': 8,
    'kpi-dakwah-modul': 12,
    'kpi-dakwah-jamaah': 10000,
    'kpi-dakwah-khutbah': 24,
    'kpi-syariah-init': 8,
    'kpi-syariah-audit': 12,
    'kpi-syariah-certified': 10,
    'kpi-syariah-index': 98.0,
    'kpi-berjamaah-init': 8,
    'kpi-berjamaah-masjid': 12,
    'kpi-berjamaah-jamaah': 18000,
    'kpi-berjamaah-digital': 12,
    'kpi-muamalah-init': 8,
    'kpi-muamalah-umkm': 15,
    'kpi-muamalah-omzet': 300.0,
    'kpi-muamalah-qardh': 125.0
  }
};

export type StoredQuarterlyTargetsMap = Partial<
  Record<QuarterId, Partial<QuarterlyKpiValues>>
>;

const STORAGE_KEY = 'abdicity_quarterly_kpi_targets_v1';

export function loadQuarterlyTargetOverrides(): StoredQuarterlyTargetsMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveQuarterlyTargetOverrides(map: StoredQuarterlyTargetsMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage write errors
  }
}

export function resolveQuarterTargets(
  quarterId: QuarterId,
  overrides: StoredQuarterlyTargetsMap
): QuarterlyKpiValues {
  const defaults = DEFAULT_QUARTERLY_TARGETS[quarterId];
  const custom = overrides[quarterId] || {};
  const merged = { ...defaults };
  for (const field of QUARTERLY_KPI_FIELDS) {
    const val = custom[field.id];
    if (typeof val === 'number' && Number.isFinite(val) && val >= field.min) {
      merged[field.id] = field.max !== undefined ? Math.min(field.max, val) : val;
    }
  }
  return merged;
}

export function isQuarterCustomized(
  quarterId: QuarterId,
  overrides: StoredQuarterlyTargetsMap
): boolean {
  const defaults = DEFAULT_QUARTERLY_TARGETS[quarterId];
  const custom = overrides[quarterId];
  if (!custom) return false;
  return QUARTERLY_KPI_FIELDS.some(
    (f) => typeof custom[f.id] === 'number' && custom[f.id] !== defaults[f.id]
  );
}
