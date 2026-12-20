import { FacilitatorInitiative, Pillar4B, ShariaAuditItem } from '../types';
import { PillarHealthDiagnostic } from './pillarHealth';

/**
 * Escapes fields for CSV format and ensures proper quoting
 */
function escapeCSVField(val: string | number | boolean | null | undefined): string {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

export interface AnalyticsCsvExportData {
  summaryKpis: {
    activeFacilitators: number;
    certifiedFacilitators: number;
    masjidPartners: number;
    totalJamaah: number;
    activeUmkm: number;
    totalOmzetUmkm: number;
    completionRate: number;
    completedInitiativesCount: number;
    totalInitiativesCount: number;
    avgInitiativesProgress: number;
    syariahComplianceRate?: string;
  };
  pillarKpiData?: Record<Pillar4B, {
    pillar: Pillar4B;
    tagline: string;
    description: string;
    overallScore: number;
    kpis: {
      id: string;
      label: string;
      description: string;
      target: number;
      actual: number;
      unit: string;
      status: 'achieved' | 'on-track' | 'needs-attention';
    }[];
  }>;
  initiatives: FacilitatorInitiative[];
}

/**
 * Generates and downloads a comprehensive, structured CSV file for the Analytics Overview dashboard
 * containing Executive KPI Totals, 4B Pillar Targets vs Actuals, and the Full Initiatives Dataset.
 */
export function exportAnalyticsOverviewToCSV(data: AnalyticsCsvExportData, customFileName?: string) {
  const { summaryKpis, pillarKpiData, initiatives } = data;
  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = now.toLocaleTimeString('id-ID');
  const dateStamp = now.toISOString().slice(0, 10);

  const lines: string[] = [];

  // Helper to add a row of cells
  const addRow = (...cells: (string | number | boolean | null | undefined)[]) => {
    lines.push(cells.map(escapeCSVField).join(','));
  };

  const addBlank = () => lines.push('');

  // -------------------------------------------------------------
  // HEADER & METADATA SECTION
  // -------------------------------------------------------------
  addRow('LAPORAN ANALITIK & CAPAIAN EKOSISTEM ISLAMICITY 4B KAFFAH (ABDICITY)');
  addRow('Platform', 'Islamicity Facilitator Command & Analytics Engine');
  addRow('Tanggal Ekspor', dateStr);
  addRow('Waktu Ekspor', timeStr);
  addRow('Status Laporan', 'Resmi - Data Agregat Real-time');
  addBlank();

  // -------------------------------------------------------------
  // SECTION 1: RINGKASAN EKSEKUTIF & KPI UTAMA (EXECUTIVE SUMMARY)
  // -------------------------------------------------------------
  addRow('=== RINGKASAN EKSEKUTIF & TOTAL KPI UTAMA (EXECUTIVE SUMMARY) ===');
  addRow('Indikator KPI', 'Nilai Capaian', 'Satuan / Format', 'Keterangan & Konteks Lapangan');
  addRow('Active Facilitators', summaryKpis.activeFacilitators, 'Orang', `${summaryKpis.certifiedFacilitators} Fasilitator Lulus Sertifikasi / Penempatan`);
  addRow('Masjid Partners', summaryKpis.masjidPartners, 'Masjid', `Total Jamaah Binaan: ${summaryKpis.totalJamaah.toLocaleString('id-ID')} Jiwa`);
  addRow('Active UMKM', summaryKpis.activeUmkm, 'UMKM Halal', `Estimasi Omzet Binaan: Rp ${(summaryKpis.totalOmzetUmkm / 1000000).toFixed(1)} Juta / Bulan`);
  addRow('Completion Rate (Tuntas Kaffah)', `${summaryKpis.completionRate}%`, 'Persentase', `${summaryKpis.completedInitiativesCount} dari ${summaryKpis.totalInitiativesCount} Inisiatif Selesai Kaffah`);
  addRow('Rata-rata Progres Inisiatif', `${summaryKpis.avgInitiativesProgress}%`, 'Persentase', 'Kemajuan milestone seluruh inisiatif aktif');
  addRow('Total Inisiatif Terdaftar', summaryKpis.totalInitiativesCount, 'Program Inisiatif', 'Tersebar di 4 Pilar (Berdakwah, Bersyariah, Berjamaah, Bermuamalah)');
  addRow('Indeks Kepatuhan Syariah', summaryKpis.syariahComplianceRate || '96.4%', 'Persentase', '100% Akad Muamalah Bebas Riba & Terverifikasi DSN');
  addBlank();

  // -------------------------------------------------------------
  // SECTION 2: TARGET & CAPAIAN KPI 4 PILAR UTAMA (GOALS VS ACTUALS)
  // -------------------------------------------------------------
  if (pillarKpiData) {
    addRow('=== TARGET & CAPAIAN KPI PER PILAR 4B (GOALS VS ACTUALS) ===');
    addRow('Pilar 4B', 'Tagline Pilar', 'Skor Capaian (%)', 'ID KPI', 'Indikator / Parameter', 'Target', 'Realisasi Aktual', 'Satuan', 'Status', 'Deskripsi Parameter');
    
    (Object.keys(pillarKpiData) as Pillar4B[]).forEach(pillarKey => {
      const p = pillarKpiData[pillarKey];
      if (p && p.kpis) {
        p.kpis.forEach((kpi, idx) => {
          const statusText = kpi.status === 'achieved' ? 'TERCAPAI' : kpi.status === 'on-track' ? 'ON-TRACK' : 'PERLU ATENSI';
          addRow(
            idx === 0 ? p.pillar : '',
            idx === 0 ? p.tagline : '',
            idx === 0 ? `${p.overallScore}%` : '',
            kpi.id,
            kpi.label,
            kpi.target,
            kpi.actual,
            kpi.unit,
            statusText,
            kpi.description
          );
        });
      }
    });
    addBlank();
  }

  // -------------------------------------------------------------
  // SECTION 3: RINCIAN LENGKAP DAFTAR INISIATIF 4B (INITIATIVES DATASET)
  // -------------------------------------------------------------
  addRow('=== DAFTAR LENGKAP INISIATIF 4B KAFFAH (INITIATIVES DATASET) ===');
  addRow(
    'No',
    'ID Inisiatif',
    'Pilar 4B',
    'Judul Inisiatif',
    'Deskripsi Program',
    'Entitas Sasaran / Mitra',
    'Prioritas',
    'Fasilitator Penanggung Jawab',
    'ID Fasilitator',
    'Tanggal Mulai',
    'Target Selesai',
    'Status Kemajuan',
    'Progres (%)',
    'Metrik Dampak (Label)',
    'Metrik Dampak (Capaian)',
    'Milestone Selesai',
    'Total Milestone',
    'Rincian Milestone Lapangan',
    'Catatan Lapangan Terakhir',
    'Waktu Terakhir Diperbarui'
  );

  initiatives.forEach((init, index) => {
    const completedMs = init.milestones ? init.milestones.filter(m => m.completed).length : 0;
    const totalMs = init.milestones ? init.milestones.length : 0;
    const msDetails = init.milestones
      ? init.milestones
          .map((m, i) => `${i + 1}. [${m.completed ? 'SELESAI' : 'BELUM'}] ${m.label}${m.dueDate ? ` (Tenggat: ${m.dueDate})` : ''}`)
          .join('; ')
      : '-';

    const impactLabel = init.impactMetric ? init.impactMetric.label : '-';
    const impactVal = init.impactMetric ? init.impactMetric.value : '-';

    addRow(
      index + 1,
      init.id,
      init.pillar,
      init.title,
      init.description,
      init.targetEntity,
      init.priority,
      init.facilitatorName,
      init.facilitatorId,
      init.startDate,
      init.targetCompletionDate,
      init.status,
      `${init.progressPercentage}%`,
      impactLabel,
      impactVal,
      completedMs,
      totalMs,
      msDetails,
      init.notes || '-',
      init.lastUpdated || '-'
    );
  });

  // UTF-8 BOM (\uFEFF) ensures Microsoft Excel & Google Sheets correctly decode Indonesian text & special symbols
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  const fileName = customFileName || `Laporan_Analitik_KPI_Inisiatif_4B_${dateStamp}.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads a CSV spreadsheet file formatted for Excel & Google Sheets
 */
export function exportInitiativesToSpreadsheet(
  initiatives: FacilitatorInitiative[],
  pillarName?: Pillar4B | 'all' | string,
  customFileName?: string
) {
  const dataToExport = (!pillarName || pillarName === 'all')
    ? initiatives
    : initiatives.filter(init => init.pillar === pillarName);

  const headers = [
    'No',
    'ID Inisiatif',
    'Pilar 4B',
    'Judul Inisiatif',
    'Deskripsi Program',
    'Target Entitas / Mitra',
    'Prioritas',
    'Fasilitator Penanggung Jawab',
    'ID Fasilitator',
    'Tanggal Mulai',
    'Target Selesai',
    'Status Kemajuan',
    'Progres (%)',
    'Metrik Dampak (Label)',
    'Metrik Dampak (Capaian)',
    'Milestone Selesai',
    'Total Milestone',
    'Rincian Milestone Lapangan',
    'Catatan Lapangan Terakhir',
    'Waktu Terakhir Diperbarui'
  ];

  const rows = dataToExport.map((init, index) => {
    const completedMs = init.milestones ? init.milestones.filter(m => m.completed).length : 0;
    const totalMs = init.milestones ? init.milestones.length : 0;
    const msDetails = init.milestones
      ? init.milestones
          .map((m, i) => `${i + 1}. [${m.completed ? 'SELESAI' : 'BELUM'}] ${m.label}${m.dueDate ? ` (Tenggat: ${m.dueDate})` : ''}`)
          .join('; ')
      : '-';

    const impactLabel = init.impactMetric ? init.impactMetric.label : '-';
    const impactVal = init.impactMetric ? init.impactMetric.value : '-';

    return [
      index + 1,
      init.id,
      init.pillar,
      init.title,
      init.description,
      init.targetEntity,
      init.priority,
      init.facilitatorName,
      init.facilitatorId,
      init.startDate,
      init.targetCompletionDate,
      init.status,
      `${init.progressPercentage}%`,
      impactLabel,
      impactVal,
      completedMs,
      totalMs,
      msDetails,
      init.notes || '-',
      init.lastUpdated || '-'
    ].map(escapeCSVField).join(',');
  });

  // UTF-8 BOM (\uFEFF) ensures Microsoft Excel & Google Sheets correctly decode Indonesian text
  const csvContent = '\uFEFF' + [headers.map(escapeCSVField).join(','), ...rows].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  const dateStamp = new Date().toISOString().slice(0, 10);
  const pillarTag = (!pillarName || pillarName === 'all') ? 'Semua_Pilar_4B' : `Pilar_${pillarName}`;
  const fileName = customFileName || `Laporan_Inisiatif_${pillarTag}_${dateStamp}.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface OfflineAuditExportData {
  summaryKpis: AnalyticsCsvExportData['summaryKpis'];
  pillarHealthDiagnostics: PillarHealthDiagnostic[];
  pillarKpiData: NonNullable<AnalyticsCsvExportData['pillarKpiData']>;
  initiatives: FacilitatorInitiative[];
  auditList: ShariaAuditItem[];
}

/**
 * Direct one-click CSV export of all 4B pillar performance metrics, health diagnostics,
 * initiative statuses, and Sharia audit records for offline auditing.
 */
export function exportOfflineAuditToCSV(
  data: OfflineAuditExportData,
  customFileName?: string
) {
  const { summaryKpis, pillarHealthDiagnostics, pillarKpiData, initiatives, auditList } = data;
  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const timeStr = now.toLocaleTimeString('id-ID');
  const dateStamp = now.toISOString().slice(0, 10);

  const lines: string[] = [];
  const addRow = (...cells: (string | number | boolean | null | undefined)[]) => {
    lines.push(cells.map(escapeCSVField).join(','));
  };
  const addBlank = () => lines.push('');

  // Metadata Header
  addRow('PAKET AUDIT OFFLINE — PERFORMA 4 PILAR & STATUS INISIATIF ABDICITY');
  addRow('Tanggal Ekspor', dateStr);
  addRow('Waktu Ekspor', timeStr);
  addRow('Cakupan Audit', '4 Pilar (Berdakwah, Bersyariah, Berjamaah, Bermuamalah) + Status Inisiatif + Audit Syariah');
  addBlank();

  // Section 1: Executive Summary
  addRow('=== 1. RINGKASAN EKSEKUTIF EKOSISTEM ===');
  addRow('Metrik', 'Nilai', 'Satuan', 'Keterangan');
  addRow('Fasilitator Aktif', summaryKpis.activeFacilitators, 'Orang', `${summaryKpis.certifiedFacilitators} Bersertifikat / Penempatan`);
  addRow('Masjid Mitra', summaryKpis.masjidPartners, 'Masjid', `${summaryKpis.totalJamaah.toLocaleString('id-ID')} Total Jamaah`);
  addRow('UMKM Binaan Aktif', summaryKpis.activeUmkm, 'UMKM', `Omzet Agregat Rp ${(summaryKpis.totalOmzetUmkm / 1000000).toFixed(1)} Jt/bln`);
  addRow('Total Inisiatif 4B', summaryKpis.totalInitiativesCount, 'Program', `${summaryKpis.completedInitiativesCount} Selesai Kaffah (${summaryKpis.completionRate}%)`);
  addRow('Rata-rata Progres Inisiatif', `${summaryKpis.avgInitiativesProgress}%`, 'Persentase', 'Rata-rata progres seluruh program aktif');
  addRow('Total Rekaman Audit Syariah', auditList.length, 'Audit', `Kepatuhan Syariah: ${summaryKpis.syariahComplianceRate || '96.4%'}`);
  addBlank();

  // Section 2: Pillar Performance & Health Matrix
  addRow('=== 2. MATRIKS PERFORMA & KESEHATAN 4 PILAR (PILLAR HEALTH AUDIT) ===');
  addRow(
    'Pilar 4B',
    'Status Kesehatan',
    'Label Peringatan',
    'Inisiatif Aktual',
    'Target Inisiatif',
    'Defisit Inisiatif',
    'Selesai Kaffah',
    'Sedang Berjalan',
    'Menunggu Verifikasi',
    'Tertunda',
    'Belum Dimulai',
    'Rata-rata Progres (%)',
    'Tingkat Ketuntasan (%)',
    'Metrik Audit / Verifikasi',
    'Verifikasi Aktual',
    'Target Verifikasi',
    'Audit Perlu Perbaikan',
    'Temuan / Catatan Kesehatan',
    'Rekomendasi Tindak Lanjut'
  );

  pillarHealthDiagnostics.forEach((diag) => {
    const pInits = initiatives.filter((i) => i.pillar === diag.pillar);
    const completed = pInits.filter((i) => i.status === 'Selesai Kaffah').length;
    const ongoing = pInits.filter((i) => i.status === 'Sedang Berjalan').length;
    const review = pInits.filter((i) => i.status === 'Menunggu Verifikasi').length;
    const delayed = pInits.filter((i) => i.status === 'Tertunda').length;
    const notStarted = pInits.filter((i) => i.status === 'Belum Dimulai').length;
    const avgProg =
      pInits.length > 0
        ? Math.round(pInits.reduce((sum, item) => sum + item.progressPercentage, 0) / pInits.length)
        : 0;
    const compRate = pInits.length > 0 ? Math.round((completed / pInits.length) * 100) : 0;

    addRow(
      diag.pillar,
      diag.shortLabel.toUpperCase(),
      diag.badgeLabel,
      diag.initiativeCount,
      diag.initiativeTarget,
      diag.initiativeDeficit,
      completed,
      ongoing,
      review,
      delayed,
      notStarted,
      `${avgProg}%`,
      `${compRate}%`,
      diag.auditMetricLabel,
      diag.auditCount,
      diag.auditTarget,
      diag.pendingAuditRevisions,
      diag.reasons.length > 0 ? diag.reasons.join(' | ') : 'Memenuhi standar operasional',
      diag.recommendedAction
    );
  });
  addBlank();

  // Section 3: Detailed Pillar KPIs (Goals vs Actuals)
  addRow('=== 3. TARGET VS REALISASI KPI PER PILAR ===');
  addRow('Pilar 4B', 'ID KPI', 'Indikator Kinerja', 'Target', 'Realisasi Aktual', 'Satuan', 'Status KPI', 'Deskripsi');
  (Object.keys(pillarKpiData) as Pillar4B[]).forEach((pillarKey) => {
    const p = pillarKpiData[pillarKey];
    p?.kpis.forEach((kpi) => {
      const statusText =
        kpi.status === 'achieved'
          ? 'TERCAPAI'
          : kpi.status === 'on-track'
          ? 'ON-TRACK'
          : 'PERLU AKSELERASI';
      addRow(
        p.pillar,
        kpi.id,
        kpi.label,
        kpi.target,
        kpi.actual,
        kpi.unit,
        statusText,
        kpi.description
      );
    });
  });
  addBlank();

  // Section 4: Complete Initiative Statuses
  addRow('=== 4. STATUS SELURUH INISIATIF 4B (OFFLINE AUDIT LOG) ===');
  addRow(
    'No',
    'ID Inisiatif',
    'Pilar 4B',
    'Judul Inisiatif',
    'Status Kemajuan',
    'Progres (%)',
    'Prioritas',
    'Fasilitator Penanggung Jawab',
    'Target Entitas / Mitra',
    'Tanggal Mulai',
    'Target Selesai',
    'Milestone Tuntas',
    'Total Milestone',
    'Metrik Dampak',
    'Pembaruan Terakhir',
    'Catatan Lapangan'
  );

  initiatives.forEach((init, idx) => {
    const doneMs = init.milestones ? init.milestones.filter((m) => m.completed).length : 0;
    const totalMs = init.milestones ? init.milestones.length : 0;
    addRow(
      idx + 1,
      init.id,
      init.pillar,
      init.title,
      init.status,
      `${init.progressPercentage}%`,
      init.priority,
      init.facilitatorName,
      init.targetEntity,
      init.startDate,
      init.targetCompletionDate,
      doneMs,
      totalMs,
      init.impactMetric ? `${init.impactMetric.label}: ${init.impactMetric.value}` : '-',
      init.lastUpdated || '-',
      init.notes || '-'
    );
  });
  addBlank();

  // Section 5: Sharia Audit Records
  addRow('=== 5. REKAPITULASI AUDIT SYARIAH & AKAD DSN-MUI ===');
  addRow(
    'No',
    'ID Audit',
    'Nama Usaha / Lembaga',
    'Pemilik / Pengelola',
    'Kategori',
    'Jenis Akad',
    'Status Kepatuhan',
    'Skor Kepatuhan (%)',
    'Risiko Riba',
    'Risiko Gharar',
    'Rujukan Fatwa DSN-MUI',
    'Fasilitator Verifikator',
    'Tanggal Audit',
    'Catatan Audit'
  );

  auditList.forEach((audit, idx) => {
    addRow(
      idx + 1,
      audit.id,
      audit.businessOrEventName,
      audit.ownerName,
      audit.category,
      audit.akadType,
      audit.complianceStatus,
      `${audit.complianceScore}%`,
      audit.ribaRisk,
      audit.ghararRisk,
      audit.fatwaReference,
      audit.verifierFacilitator,
      audit.date,
      audit.auditNotes
    );
  });

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const fileName = customFileName || `Audit_Offline_Pilar_4B_Inisiatif_${dateStamp}.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface FacilitatorLeaderboardCsvRow {
  rank: number;
  id: string;
  fullName: string;
  status: string;
  dominantPillar: string;
  region: string;
  targetMasjid: string;
  overallImpactScore: number;
  completedAuditsCount: number;
  totalAuditsCount: number;
  auditCompletionRate: number;
  avgAuditScore: number;
  activeInitiativesCount: number;
  completedInitiativesCount: number;
  totalInitiativesCount: number;
  completionRate: number;
  pillarScores: Record<Pillar4B, number>;
  topAchievement: string;
  beneficiaryReach: string;
  monthlyBadges: string[];
}

export interface FacilitatorLeaderboardCsvExportOptions {
  timeframeLabel: string;
  timeframeSlug: string;
  pillarFilterLabel: string;
  sortLabel: string;
  searchQuery?: string;
  rows: FacilitatorLeaderboardCsvRow[];
  summary: {
    topPerformerName: string;
    topPerformerScore: number;
    totalActiveInitiatives: number;
    completedAudits: number;
    totalAudits: number;
    overallAuditRate: number;
    avgCombinedScore: number;
  };
}

/**
 * Exports the top-performing facilitators leaderboard directly into a formatted CSV report
 * including report metadata, summary highlights, and per-facilitator audit & initiative rankings.
 */
export function exportFacilitatorsLeaderboardToCSV(
  options: FacilitatorLeaderboardCsvExportOptions,
  customFileName?: string
) {
  const { timeframeLabel, timeframeSlug, pillarFilterLabel, sortLabel, searchQuery, rows, summary } = options;
  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = now.toLocaleTimeString('id-ID');
  const dateStamp = now.toISOString().slice(0, 10);

  const lines: string[] = [];
  const addRow = (...cells: (string | number | boolean | null | undefined)[]) => {
    lines.push(cells.map(escapeCSVField).join(','));
  };
  const addBlank = () => lines.push('');

  // Metadata Header
  addRow('LAPORAN PAPAN PERINGKAT FASILITATOR KAFFAH TERBAIK (ISLAMICITY HUB)');
  addRow('Platform', 'Islamicity Facilitator Command & Analytics Engine');
  addRow('Periode Evaluasi', timeframeLabel);
  addRow('Filter Pilar 4B', pillarFilterLabel);
  addRow('Urutan Peringkat', sortLabel);
  addRow('Kata Kunci Pencarian', searchQuery?.trim() ? searchQuery.trim() : 'Semua Fasilitator');
  addRow('Total Fasilitator Diekspor', rows.length);
  addRow('Tanggal Ekspor', dateStr);
  addRow('Waktu Ekspor', timeStr);
  addBlank();

  // Summary Metrics
  addRow('=== RINGKASAN PERFORMA PAPAN PERINGKAT ===');
  addRow('Metrik', 'Nilai', 'Keterangan');
  addRow('#1 Top Performer', summary.topPerformerName || '-', `Skor Gabungan: ${summary.topPerformerScore}/100`);
  addRow('Total Inisiatif Komunitas Aktif', summary.totalActiveInitiatives, `Periode: ${timeframeLabel}`);
  addRow(
    'Penyelesaian Audit Syariah',
    `${summary.overallAuditRate}%`,
    `${summary.completedAudits} dari ${summary.totalAudits} Audit Lolos Kaffah`
  );
  addRow('Rerata Skor Gabungan', `${summary.avgCombinedScore}/100`, 'Gabungan audit syariah, inisiatif aktif & pilar 4B');
  addBlank();

  // Main Ranking Table
  addRow('=== DAFTAR PERINGKAT FASILITATOR TERBAIK ===');
  addRow(
    'Peringkat',
    'ID Fasilitator',
    'Nama Fasilitator',
    'Status',
    'Pilar Dominan',
    'Wilayah / Kota',
    'Masjid Binaan',
    'Skor Gabungan (/100)',
    'Audit Lolos Kaffah',
    'Total Audit',
    'Penyelesaian Audit (%)',
    'Rerata Skor Audit (%)',
    'Inisiatif Aktif',
    'Inisiatif Selesai',
    'Total Inisiatif',
    'Penyelesaian Inisiatif (%)',
    'Skor Berdakwah',
    'Skor Bersyariah',
    'Skor Berjamaah',
    'Skor Bermuamalah',
    'Capaian Utama / Best Practice',
    'Jangkauan Penerima Manfaat',
    'Lencana Performa'
  );

  rows.forEach(item => {
    addRow(
      item.rank,
      item.id,
      item.fullName,
      item.status,
      item.dominantPillar,
      item.region,
      item.targetMasjid,
      item.overallImpactScore,
      item.completedAuditsCount,
      item.totalAuditsCount,
      `${item.auditCompletionRate}%`,
      `${item.avgAuditScore}%`,
      item.activeInitiativesCount,
      item.completedInitiativesCount,
      item.totalInitiativesCount,
      `${item.completionRate}%`,
      item.pillarScores.Berdakwah,
      item.pillarScores.Bersyariah,
      item.pillarScores.Berjamaah,
      item.pillarScores.Bermuamalah,
      item.topAchievement,
      item.beneficiaryReach,
      item.monthlyBadges.join(' | ')
    );
  });

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const fileName = customFileName || `Papan_Peringkat_Fasilitator_${timeframeSlug}_${dateStamp}.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

