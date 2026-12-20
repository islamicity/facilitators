import {
  DakwahItem,
  FacilitatorInitiative,
  MasjidPartner,
  Pillar4B,
  ShariaAuditItem,
  UmkmBinaan
} from '../types';

export type PillarHealthSeverity = 'critical' | 'warning' | 'healthy';

export interface PillarHealthDiagnostic {
  pillar: Pillar4B;
  route: string;
  severity: PillarHealthSeverity;
  shortLabel: 'Kritis' | 'Peringatan' | 'Sehat';
  badgeLabel: string;
  initiativeCount: number;
  initiativeTarget: number;
  initiativeDeficit: number;
  auditCount: number;
  auditTarget: number;
  auditDeficit: number;
  auditMetricLabel: string;
  pendingAuditRevisions: number;
  lacksInitiatives: boolean;
  lacksAudits: boolean;
  reasons: string[];
  recommendedAction: string;
}

interface PillarHealthTargetOverrides {
  initiativeTargets?: Partial<Record<Pillar4B, number>>;
  auditTargets?: Partial<Record<Pillar4B, number>>;
}

interface EvaluatePillarHealthInput {
  initiatives: FacilitatorInitiative[];
  auditList: ShariaAuditItem[];
  dakwahList: DakwahItem[];
  masjidList: MasjidPartner[];
  umkmList: UmkmBinaan[];
  targetOverrides?: PillarHealthTargetOverrides;
}

export const evaluatePillarHealth = ({
  initiatives = [],
  auditList = [],
  dakwahList = [],
  masjidList = [],
  umkmList = [],
  targetOverrides
}: EvaluatePillarHealthInput): PillarHealthDiagnostic[] => {
  const countByPillar = (pillar: Pillar4B) =>
    initiatives.filter((item) => item.pillar === pillar).length;

  const delayedByPillar = (pillar: Pillar4B) =>
    initiatives.filter((item) => item.pillar === pillar && item.status === 'Tertunda').length;

  const totalAudits = auditList.length;
  const revisionAudits = auditList.filter(
    (a) => a.complianceStatus !== 'Lolos Kaffah'
  ).length;

  const umkmRelatedAudits = auditList.filter(
    (a) =>
      a.category === 'UMKM Makanan/Minuman' ||
      a.category === 'Jasa & Kerajinan' ||
      a.category === 'Pembiayaan Modal Bergulir'
  ).length;

  const koperasiEventAudits = auditList.filter(
    (a) => a.category === 'Koperasi Masjid' || a.category === 'Event Komunitas'
  ).length;

  const definitions: {
    pillar: Pillar4B;
    route: string;
    initiativeTarget: number;
    auditCount: number;
    auditTarget: number;
    auditMetricLabel: string;
    pendingRevisions: number;
    extraShortageNotes: string[];
    actionLabel: string;
  }[] = [
    {
      pillar: 'Berdakwah',
      route: 'pillar-berdakwah',
      initiativeTarget: targetOverrides?.initiativeTargets?.Berdakwah ?? 5,
      auditCount: dakwahList.length,
      auditTarget: targetOverrides?.auditTargets?.Berdakwah ?? 6,
      auditMetricLabel: 'Materi Kurasi Kaffah',
      pendingRevisions: 0,
      extraShortageNotes: [],
      actionLabel: 'Tambah Program & Materi Dakwah'
    },
    {
      pillar: 'Bersyariah',
      route: 'pillar-bersyariah',
      initiativeTarget: targetOverrides?.initiativeTargets?.Bersyariah ?? 5,
      auditCount: totalAudits,
      auditTarget: targetOverrides?.auditTargets?.Bersyariah ?? 6,
      auditMetricLabel: 'Audit Akad DSN-MUI',
      pendingRevisions: revisionAudits,
      extraShortageNotes: [],
      actionLabel: 'Lakukan Audit Syariah Cepat'
    },
    {
      pillar: 'Berjamaah',
      route: 'pillar-berjamaah',
      initiativeTarget: targetOverrides?.initiativeTargets?.Berjamaah ?? 5,
      auditCount: masjidList.length,
      auditTarget: targetOverrides?.auditTargets?.Berjamaah ?? 4,
      auditMetricLabel: 'Masjid Mitra Terverifikasi',
      pendingRevisions: koperasiEventAudits > 0
        ? auditList.filter(
            (a) =>
              (a.category === 'Koperasi Masjid' || a.category === 'Event Komunitas') &&
              a.complianceStatus !== 'Lolos Kaffah'
          ).length
        : 0,
      extraShortageNotes: [],
      actionLabel: 'Perkuat Kemitraan Masjid'
    },
    {
      pillar: 'Bermuamalah',
      route: 'pillar-bermuamalah',
      initiativeTarget: targetOverrides?.initiativeTargets?.Bermuamalah ?? 5,
      auditCount: umkmRelatedAudits,
      auditTarget: targetOverrides?.auditTargets?.Bermuamalah ?? 4,
      auditMetricLabel: 'Audit UMKM & Permodalan',
      pendingRevisions: auditList.filter(
        (a) =>
          (a.category === 'UMKM Makanan/Minuman' ||
            a.category === 'Jasa & Kerajinan' ||
            a.category === 'Pembiayaan Modal Bergulir') &&
          a.complianceStatus !== 'Lolos Kaffah'
      ).length,
      extraShortageNotes:
        umkmList.length < 5
          ? [`UMKM binaan aktif baru ${umkmList.length}/8 mitra`]
          : [],
      actionLabel: 'Tambah Inisiatif & Audit UMKM'
    }
  ];

  return definitions.map((def) => {
    const initiativeCount = countByPillar(def.pillar);
    const initiativeDeficit = Math.max(0, def.initiativeTarget - initiativeCount);
    const auditDeficit = Math.max(0, def.auditTarget - def.auditCount);
    const delayedCount = delayedByPillar(def.pillar);

    const lacksInitiatives = initiativeCount < def.initiativeTarget;
    const lacksAudits = def.auditCount < def.auditTarget || def.pendingRevisions > 0;

    const reasons: string[] = [];
    if (initiativeDeficit > 0) {
      reasons.push(
        `Inisiatif baru ${initiativeCount}/${def.initiativeTarget} program (kurang ${initiativeDeficit})`
      );
    }
    if (def.auditCount < def.auditTarget) {
      reasons.push(
        `${def.auditMetricLabel} ${def.auditCount}/${def.auditTarget} (kurang ${auditDeficit})`
      );
    }
    if (def.pendingRevisions > 0) {
      reasons.push(`${def.pendingRevisions} audit masih berstatus perbaikan akad`);
    }
    if (delayedCount > 0) {
      reasons.push(`${delayedCount} inisiatif berstatus tertunda`);
    }
    reasons.push(...def.extraShortageNotes);

    // Determine severity:
    // Critical: initiativeCount <= 2 OR (initiativeDeficit >= 2 && auditDeficit >= 2) OR (auditDeficit >= 3 && lacksInitiatives)
    // Warning: lacksInitiatives OR lacksAudits OR delayedCount > 0 OR extraShortageNotes.length > 0
    // Healthy: meets both initiative and audit thresholds with no pending revisions
    let severity: PillarHealthSeverity = 'healthy';
    if (
      initiativeCount <= 2 ||
      (initiativeDeficit >= 2 && auditDeficit >= 2) ||
      (initiativeDeficit >= 2 && def.extraShortageNotes.length > 0) ||
      (def.auditCount <= 1 && def.auditTarget >= 4)
    ) {
      severity = 'critical';
    } else if (
      lacksInitiatives ||
      lacksAudits ||
      delayedCount > 0 ||
      def.extraShortageNotes.length > 0
    ) {
      severity = 'warning';
    }

    const shortLabel: PillarHealthDiagnostic['shortLabel'] =
      severity === 'critical'
        ? 'Kritis'
        : severity === 'warning'
        ? 'Peringatan'
        : 'Sehat';

    let badgeLabel = 'Sehat · Target Terpenuhi';
    if (severity === 'critical') {
      if (lacksInitiatives && lacksAudits) {
        badgeLabel = 'Kritis · Kurang Inisiatif & Audit';
      } else if (lacksInitiatives) {
        badgeLabel = 'Kritis · Kekurangan Inisiatif';
      } else {
        badgeLabel = 'Kritis · Kekurangan Audit';
      }
    } else if (severity === 'warning') {
      if (lacksInitiatives && lacksAudits) {
        badgeLabel = 'Peringatan · Kurang Inisiatif & Audit';
      } else if (lacksInitiatives) {
        badgeLabel = 'Peringatan · Kurang Inisiatif';
      } else if (lacksAudits) {
        badgeLabel = 'Peringatan · Kurang Audit';
      } else {
        badgeLabel = 'Peringatan · Perlu Penguatan';
      }
    }

    return {
      pillar: def.pillar,
      route: def.route,
      severity,
      shortLabel,
      badgeLabel,
      initiativeCount,
      initiativeTarget: def.initiativeTarget,
      initiativeDeficit,
      auditCount: def.auditCount,
      auditTarget: def.auditTarget,
      auditDeficit,
      auditMetricLabel: def.auditMetricLabel,
      pendingAuditRevisions: def.pendingRevisions,
      lacksInitiatives,
      lacksAudits,
      reasons,
      recommendedAction: def.actionLabel
    };
  });
};

export const getPillarHealthBadgeStyles = (severity: PillarHealthSeverity) => {
  switch (severity) {
    case 'critical':
      return {
        badge: 'bg-red-50 text-red-700 border-red-200',
        cardBorder: 'border-red-200 hover:border-red-300',
        subtleBg: 'bg-red-50/40',
        dotColor: 'text-red-600'
      };
    case 'warning':
      return {
        badge: 'bg-amber-50 text-amber-800 border-amber-200',
        cardBorder: 'border-amber-200 hover:border-amber-300',
        subtleBg: 'bg-amber-50/40',
        dotColor: 'text-amber-700'
      };
    case 'healthy':
    default:
      return {
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        cardBorder: 'border-[#DCD7C9] hover:border-[#5A7D6F]',
        subtleBg: 'bg-emerald-50/30',
        dotColor: 'text-emerald-700'
      };
  }
};
