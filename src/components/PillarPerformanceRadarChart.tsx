import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip
} from 'recharts';
import {
  Activity,
  BookOpen,
  ShieldCheck,
  Building2,
  Store,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Compass,
  ClipboardCheck,
  Layers
} from 'lucide-react';
import { FacilitatorInitiative, Pillar4B, ShariaAuditItem } from '../types';
import {
  PillarHealthDiagnostic,
  getPillarHealthBadgeStyles
} from '../utils/pillarHealth';

interface PillarPerformanceRadarChartProps {
  initiatives: FacilitatorInitiative[];
  auditList?: ShariaAuditItem[];
  healthDiagnostics?: PillarHealthDiagnostic[];
  onNavigatePillar?: (viewId: string) => void;
  onNavigateInitiatives?: () => void;
}

type RadarMode = 'distribution' | 'progress' | 'health';

const PILLARS_META: {
  key: Pillar4B;
  label: string;
  shortDesc: string;
  color: string;
  route: string;
  icon: React.ElementType;
  targetCount: number;
}[] = [
  {
    key: 'Berdakwah',
    label: 'Berdakwah',
    shortDesc: 'Kurikulum & syiar tematik',
    color: '#5A7D6F',
    route: 'pillar-berdakwah',
    icon: BookOpen,
    targetCount: 5
  },
  {
    key: 'Bersyariah',
    label: 'Bersyariah',
    shortDesc: 'Audit akad & kepatuhan DSN-MUI',
    color: '#3F4E4F',
    route: 'pillar-bersyariah',
    icon: ShieldCheck,
    targetCount: 5
  },
  {
    key: 'Berjamaah',
    label: 'Berjamaah',
    shortDesc: 'Mobilisasi DKM & jamaah masjid',
    color: '#8F7D6B',
    route: 'pillar-berjamaah',
    icon: Building2,
    targetCount: 5
  },
  {
    key: 'Bermuamalah',
    label: 'Bermuamalah',
    shortDesc: 'Sentra UMKM & ekonomi halal',
    color: '#A27B5C',
    route: 'pillar-bermuamalah',
    icon: Store,
    targetCount: 5
  }
];

export const PillarPerformanceRadarChart: React.FC<PillarPerformanceRadarChartProps> = ({
  initiatives = [],
  auditList = [],
  healthDiagnostics = [],
  onNavigatePillar,
  onNavigateInitiatives
}) => {
  const [radarMode, setRadarMode] = useState<RadarMode>('distribution');
  const [focusedPillar, setFocusedPillar] = useState<Pillar4B | null>(null);

  const pillarStats = useMemo(() => {
    const totalCount = initiatives.length;
    const totalAuditsVerified = auditList.filter(
      (a) => a.complianceStatus === 'Lolos Kaffah'
    ).length;

    return PILLARS_META.map((meta) => {
      const items = initiatives.filter((i) => i.pillar === meta.key);
      const count = items.length;
      const completed = items.filter((i) => i.status === 'Selesai Kaffah').length;
      const active = items.filter(
        (i) => i.status === 'Sedang Berjalan' || i.status === 'Menunggu Verifikasi'
      ).length;
      const delayed = items.filter((i) => i.status === 'Tertunda').length;

      const avgProgress =
        count > 0
          ? Math.round(items.reduce((sum, item) => sum + item.progressPercentage, 0) / count)
          : 0;

      const completionRate = count > 0 ? Math.round((completed / count) * 100) : 0;
      const sharePct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
      const targetCoverage = Math.min(100, Math.round((count / meta.targetCount) * 100));

      // Audit / verification completion rate per pillar (synced with Pillar Health diagnostics)
      const diag = healthDiagnostics.find((h) => h.pillar === meta.key);
      const auditTarget = diag ? diag.auditTarget : 6;
      const auditCount = diag ? diag.auditCount : auditList.length;
      const pendingAuditRevisions = diag ? diag.pendingAuditRevisions : 0;
      const auditCompletedCount = Math.max(0, auditCount - pendingAuditRevisions);
      const auditCompletionRate =
        auditTarget > 0
          ? Math.min(100, Math.round((auditCompletedCount / auditTarget) * 100))
          : totalAuditsVerified > 0
          ? 100
          : 0;
      const auditMetricLabel = diag ? diag.auditMetricLabel : 'Audit & Verifikasi';

      // Composite health score (0-100): 40% target coverage + 40% avg progress + 20% completion rate, minus delay penalty
      const rawHealth =
        targetCoverage * 0.4 + avgProgress * 0.4 + completionRate * 0.2 - delayed * 8;
      const healthScore = Math.max(0, Math.min(100, Math.round(rawHealth)));

      return {
        ...meta,
        count,
        completed,
        active,
        delayed,
        avgProgress,
        completionRate,
        sharePct,
        targetCoverage,
        healthScore,
        auditTarget,
        auditCount,
        auditCompletedCount,
        pendingAuditRevisions,
        auditCompletionRate,
        auditMetricLabel,
        healthSeverity: diag?.severity || 'healthy',
        healthShortLabel: diag?.shortLabel || 'Sehat'
      };
    });
  }, [initiatives, auditList, healthDiagnostics]);

  const maxInitiativeCount = useMemo(() => {
    const maxActual = Math.max(...pillarStats.map((p) => p.count), 0);
    return Math.max(5, maxActual + 1);
  }, [pillarStats]);

  const radarData = useMemo(() => {
    return pillarStats.map((stat) => ({
      pillar: stat.label,
      pillarKey: stat.key,
      count: stat.count,
      targetCount: stat.targetCount,
      avgProgress: stat.avgProgress,
      completionRate: stat.completionRate,
      healthScore: stat.healthScore,
      targetBenchmark: 85,
      sharePct: stat.sharePct,
      completed: stat.completed,
      active: stat.active,
      delayed: stat.delayed,
      color: stat.color,
      icon: stat.icon,
      auditTarget: stat.auditTarget,
      auditCount: stat.auditCount,
      auditCompletedCount: stat.auditCompletedCount,
      pendingAuditRevisions: stat.pendingAuditRevisions,
      auditCompletionRate: stat.auditCompletionRate,
      auditMetricLabel: stat.auditMetricLabel,
      healthSeverity: stat.healthSeverity,
      healthShortLabel: stat.healthShortLabel
    }));
  }, [pillarStats]);

  // High-level health check summary derived from live stats
  const healthSummary = useMemo(() => {
    const totalInitiatives = initiatives.length;
    const avgHealth = Math.round(
      pillarStats.reduce((sum, p) => sum + p.healthScore, 0) / pillarStats.length
    );

    const counts = pillarStats.map((p) => p.count);
    const minCount = Math.min(...counts);
    const maxCount = Math.max(...counts);
    const spreadGap = maxCount - minCount;

    const sortedByHealth = [...pillarStats].sort((a, b) => b.healthScore - a.healthScore);
    const strongest = sortedByHealth[0];
    const needsFocus = sortedByHealth[sortedByHealth.length - 1];

    const balanceStatus =
      totalInitiatives === 0
        ? { label: 'Belum Ada Data', tone: 'text-[#7F8D8D]', healthy: false }
        : spreadGap <= 1 && avgHealth >= 70
        ? { label: 'Seimbang & Sehat', tone: 'text-[#385046]', healthy: true }
        : spreadGap <= 2 && avgHealth >= 55
        ? { label: 'Cukup Seimbang', tone: 'text-[#5A7D6F]', healthy: true }
        : { label: 'Perlu Pemerataan', tone: 'text-[#886447]', healthy: false };

    return {
      totalInitiatives,
      avgHealth,
      spreadGap,
      strongest,
      needsFocus,
      balanceStatus
    };
  }, [initiatives.length, pillarStats]);

  const CustomRadarTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const point = payload[0]?.payload;
    if (!point) return null;

    const PillarIcon = point.icon || Compass;
    const badgeStyles = getPillarHealthBadgeStyles(point.healthSeverity || 'healthy');
    const initiativeProgressPct = Math.min(
      100,
      Math.round((point.count / Math.max(1, point.targetCount)) * 100)
    );

    return (
      <div className="bg-white border border-[#DCD7C9] rounded-2xl p-4 shadow-xl text-xs min-w-[265px] max-w-[300px] space-y-3">
        {/* Colored Top Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#DCD7C9] pb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: point.color || '#5A7D6F' }}
            >
              <PillarIcon className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="font-black text-[#2C3333] text-sm block leading-tight">
                Pilar {point.pillar}
              </span>
              <span className="text-[10px] text-[#7F8D8D] tabular-nums">
                {point.sharePct}% porsi ekosistem
              </span>
            </div>
          </div>

          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap shrink-0 ${badgeStyles.badge}`}
          >
            {point.healthShortLabel}
          </span>
        </div>

        {/* Specific Initiative Counts */}
        <div className="space-y-1.5 tabular-nums">
          <div className="flex items-center justify-between text-[#2C3333]">
            <span className="flex items-center gap-1.5 font-semibold text-[#596565]">
              <Layers className="w-3.5 h-3.5 text-[#5A7D6F]" />
              Jumlah Inisiatif
            </span>
            <span className="font-black text-[#2C3333]">
              {point.count} / {point.targetCount} program
            </span>
          </div>
          <div className="w-full bg-[#EFECE1] h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${initiativeProgressPct}%`,
                backgroundColor: point.color || '#5A7D6F'
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#596565]">
            <span>{point.completed} selesai ({point.completionRate}%)</span>
            <span>·</span>
            <span>{point.active} berjalan</span>
            {point.delayed > 0 && (
              <>
                <span>·</span>
                <span className="text-red-700 font-semibold">{point.delayed} tertunda</span>
              </>
            )}
          </div>
        </div>

        {/* Audit Completion Rate */}
        <div className="space-y-1.5 pt-2 border-t border-[#DCD7C9]/80 tabular-nums">
          <div className="flex items-center justify-between text-[#2C3333]">
            <span className="flex items-center gap-1.5 font-semibold text-[#596565]">
              <ClipboardCheck className="w-3.5 h-3.5 text-[#3F4E4F]" />
              Ketuntasan Audit
            </span>
            <span className="font-black text-[#385046]">
              {point.auditCompletionRate}%
            </span>
          </div>
          <div className="w-full bg-[#EFECE1] h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-[#3F4E4F]"
              style={{ width: `${point.auditCompletionRate}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#596565]">
            <span>
              {point.auditCompletedCount} / {point.auditTarget} {point.auditMetricLabel}
            </span>
            {point.pendingAuditRevisions > 0 && (
              <span className="text-amber-700 font-semibold">
                {point.pendingAuditRevisions} revisi
              </span>
            )}
          </div>
        </div>

        {/* Footer Summary: Avg Progress & Health Score */}
        <div className="flex items-center justify-between pt-2 border-t border-[#DCD7C9]/80 text-[11px] tabular-nums">
          <span className="text-[#596565]">
            Progres: <strong className="text-[#2C3333]">{point.avgProgress}%</strong>
          </span>
          <span className="text-[#596565]">
            Skor Kesehatan: <strong className="text-[#2C3333]">{point.healthScore}/100</strong>
          </span>
        </div>
      </div>
    );
  };

  return (
    <section className="bg-white border border-[#DCD7C9] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[#DCD7C9] pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#5A7D6F]/15 text-[#385046] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#2C3333] tracking-tight">
              Pillar 4B Performance Radar
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#596565] max-w-3xl">
            Pemetaan cepat keseimbangan dan kesehatan distribusi inisiatif lintas 4 pilar{' '}
            <strong>Berdakwah</strong>, <strong>Bersyariah</strong>, <strong>Berjamaah</strong>,
            dan <strong>Bermuamalah</strong> untuk evaluasi performa ekosistem.
          </p>
        </div>

        {/* Mode Segmented Control + Quick Link */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="tablist"
            aria-label="Mode visualisasi radar pilar 4B"
            className="inline-flex items-center bg-[#FAF8F2] p-1 rounded-xl border border-[#DCD7C9]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={radarMode === 'distribution'}
              onClick={() => setRadarMode('distribution')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                radarMode === 'distribution'
                  ? 'bg-[#5A7D6F] text-white shadow-2xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              Distribusi Inisiatif
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={radarMode === 'progress'}
              onClick={() => setRadarMode('progress')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                radarMode === 'progress'
                  ? 'bg-[#3F4E4F] text-white shadow-2xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              Progres &amp; Ketuntasan
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={radarMode === 'health'}
              onClick={() => setRadarMode('health')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                radarMode === 'health'
                  ? 'bg-[#2C3333] text-white shadow-2xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              Kesehatan Pilar
            </button>
          </div>

          {onNavigateInitiatives && (
            <button
              type="button"
              onClick={onNavigateInitiatives}
              className="px-4 py-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-bold text-[#2C3333] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Kelola Inisiatif</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#5A7D6F]" />
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Content: Radar Chart + Health Check Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Recharts Radar Visualization */}
        <div className="lg:col-span-6 bg-[#FAF8F2] border border-[#DCD7C9] rounded-2xl p-4 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <div className="flex items-center gap-2 text-xs text-[#596565] tabular-nums">
              <span className="font-bold text-[#2C3333]">
                {radarMode === 'distribution'
                  ? 'Sebaran Jumlah Program vs Target'
                  : radarMode === 'progress'
                  ? 'Rata-rata Progres & Tingkat Tuntas (%)'
                  : 'Indeks Kesehatan Gabungan (0–100)'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{healthSummary.totalInitiatives} total inisiatif</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold tabular-nums">
              {healthSummary.balanceStatus.healthy ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#5A7D6F]" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-[#A27B5C]" />
              )}
              <span className={healthSummary.balanceStatus.tone}>
                {healthSummary.balanceStatus.label}
              </span>
            </div>
          </div>

          <div className="h-[310px] sm:h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                cx="50%"
                cy="50%"
                outerRadius="74%"
                data={radarData}
                onMouseMove={(state: any) => {
                  const activeLabel = state?.activeLabel as Pillar4B | undefined;
                  if (activeLabel && activeLabel !== focusedPillar) {
                    setFocusedPillar(activeLabel);
                  }
                }}
                onMouseLeave={() => setFocusedPillar(null)}
              >
                <PolarGrid stroke="#DCD7C9" strokeDasharray="3 3" />
                <PolarAngleAxis
                  dataKey="pillar"
                  tick={{ fill: '#2C3333', fontSize: 12, fontWeight: 700 }}
                />
                <PolarRadiusAxis
                  angle={45}
                  domain={radarMode === 'distribution' ? [0, maxInitiativeCount] : [0, 100]}
                  tick={{ fill: '#7F8D8D', fontSize: 10 }}
                  axisLine={false}
                />
                <Tooltip
                  content={<CustomRadarTooltip />}
                  cursor={{ stroke: '#5A7D6F', strokeWidth: 1.5, strokeDasharray: '3 3' }}
                  wrapperStyle={{ zIndex: 40, pointerEvents: 'none' }}
                />

                {radarMode === 'distribution' && (
                  <>
                    <Radar
                      name="Target Ideal (5 Program)"
                      dataKey="targetCount"
                      stroke="#8F7D6B"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="#8F7D6B"
                      fillOpacity={0.07}
                    />
                    <Radar
                      name="Inisiatif Aktual"
                      dataKey="count"
                      stroke="#5A7D6F"
                      strokeWidth={2.5}
                      fill="#5A7D6F"
                      fillOpacity={0.32}
                      dot={{ r: 5, fill: '#5A7D6F', stroke: '#FAF8F2', strokeWidth: 2 }}
                      activeDot={{ r: 7.5, fill: '#2C3333', stroke: '#FFFFFF', strokeWidth: 2.5 }}
                    />
                  </>
                )}

                {radarMode === 'progress' && (
                  <>
                    <Radar
                      name="Rata-rata Progres (%)"
                      dataKey="avgProgress"
                      stroke="#3F4E4F"
                      strokeWidth={2.5}
                      fill="#3F4E4F"
                      fillOpacity={0.28}
                      dot={{ r: 5, fill: '#3F4E4F', stroke: '#FAF8F2', strokeWidth: 2 }}
                      activeDot={{ r: 7.5, fill: '#2C3333', stroke: '#FFFFFF', strokeWidth: 2.5 }}
                    />
                    <Radar
                      name="Selesai Kaffah (%)"
                      dataKey="completionRate"
                      stroke="#A27B5C"
                      strokeWidth={2}
                      strokeDasharray="3 3"
                      fill="#A27B5C"
                      fillOpacity={0.18}
                      dot={{ r: 4, fill: '#A27B5C', stroke: '#FAF8F2', strokeWidth: 1.5 }}
                      activeDot={{ r: 6.5, fill: '#A27B5C', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                  </>
                )}

                {radarMode === 'health' && (
                  <>
                    <Radar
                      name="Standar Sehat (85)"
                      dataKey="targetBenchmark"
                      stroke="#8F7D6B"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="#8F7D6B"
                      fillOpacity={0.06}
                    />
                    <Radar
                      name="Skor Kesehatan Pilar"
                      dataKey="healthScore"
                      stroke="#2C3333"
                      strokeWidth={2.5}
                      fill="#5A7D6F"
                      fillOpacity={0.3}
                      dot={{ r: 5, fill: '#2C3333', stroke: '#FAF8F2', strokeWidth: 2 }}
                      activeDot={{ r: 7.5, fill: '#5A7D6F', stroke: '#FFFFFF', strokeWidth: 2.5 }}
                    />
                  </>
                )}
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Radar Legend */}
          <div className="pt-3 border-t border-[#DCD7C9] flex flex-wrap items-center justify-between gap-3 text-xs text-[#596565]">
            {radarMode === 'distribution' && (
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5 font-semibold text-[#2C3333]">
                  <span className="w-3 h-2 rounded-xs bg-[#5A7D6F]/40 border border-[#5A7D6F]" />
                  Inisiatif Aktual
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 border-t-2 border-dashed border-[#8F7D6B]" />
                  Target Ideal (5 / Pilar)
                </span>
              </div>
            )}
            {radarMode === 'progress' && (
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5 font-semibold text-[#2C3333]">
                  <span className="w-3 h-2 rounded-xs bg-[#3F4E4F]/40 border border-[#3F4E4F]" />
                  Rata-rata Progres (%)
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-[#886447]">
                  <span className="w-3 h-2 rounded-xs bg-[#A27B5C]/30 border border-dashed border-[#A27B5C]" />
                  Selesai Kaffah (%)
                </span>
              </div>
            )}
            {radarMode === 'health' && (
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5 font-semibold text-[#2C3333]">
                  <span className="w-3 h-2 rounded-xs bg-[#5A7D6F]/40 border border-[#2C3333]" />
                  Skor Kesehatan Pilar (0–100)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 border-t-2 border-dashed border-[#8F7D6B]" />
                  Standar Sehat (85)
                </span>
              </div>
            )}
            <span className="text-[11px] text-[#7F8D8D]">Arahkan kursor ke titik pilar untuk rincian</span>
          </div>
        </div>

        {/* Right: Quick High-Level Health Check Panel */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-4">
          {/* High-Level Diagnostic Summary Strip */}
          <div className="grid grid-cols-3 gap-3 bg-[#FAF8F2] border border-[#DCD7C9] rounded-2xl p-4 tabular-nums">
            <div className="space-y-0.5">
              <span className="text-[11px] text-[#7F8D8D] font-semibold block">
                Skor Kesehatan 4B
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-[#2C3333]">{healthSummary.avgHealth}</span>
                <span className="text-xs text-[#7F8D8D]">/ 100</span>
              </div>
            </div>
            <div className="space-y-0.5 border-l border-[#DCD7C9] pl-3">
              <span className="text-[11px] text-[#7F8D8D] font-semibold block">
                Pilar Terkuat
              </span>
              <span className="text-sm font-black text-[#385046] block truncate">
                {healthSummary.strongest.label}
              </span>
              <span className="text-[11px] text-[#596565]">
                {healthSummary.strongest.count} program · {healthSummary.strongest.avgProgress}%
              </span>
            </div>
            <div className="space-y-0.5 border-l border-[#DCD7C9] pl-3">
              <span className="text-[11px] text-[#7F8D8D] font-semibold block">
                Prioritas Penguatan
              </span>
              <span className="text-sm font-black text-[#886447] block truncate">
                {healthSummary.needsFocus.label}
              </span>
              <span className="text-[11px] text-[#596565]">
                {healthSummary.needsFocus.count} program · {healthSummary.needsFocus.avgProgress}%
              </span>
            </div>
          </div>

          {/* 4-Pillar Distribution & Health List */}
          <div className="border border-[#DCD7C9] rounded-2xl divide-y divide-[#DCD7C9] bg-white overflow-hidden">
            {pillarStats.map((stat) => {
              const Icon = stat.icon;
              const isFocused = focusedPillar === stat.key;
              const gapToTarget = Math.max(0, stat.targetCount - stat.count);
              const healthItem = healthDiagnostics.find((h) => h.pillar === stat.key);
              const healthStyles = healthItem
                ? getPillarHealthBadgeStyles(healthItem.severity)
                : null;
              const HealthIcon =
                healthItem?.severity === 'critical'
                  ? AlertOctagon
                  : healthItem?.severity === 'warning'
                  ? AlertTriangle
                  : CheckCircle2;

              return (
                <div
                  key={stat.key}
                  onMouseEnter={() => setFocusedPillar(stat.key)}
                  onMouseLeave={() => setFocusedPillar(null)}
                  className={`p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isFocused ? 'bg-[#FAF8F2]' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: stat.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#2C3333]">{stat.label}</span>
                        {healthItem && healthStyles && (
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap shrink-0 ${healthStyles.badge}`}
                          >
                            <HealthIcon className="w-2.5 h-2.5 shrink-0" />
                            <span>{healthItem.shortLabel}</span>
                          </span>
                        )}
                        <span className="text-xs text-[#7F8D8D] truncate">· {stat.shortDesc}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#596565] tabular-nums">
                        <span>
                          <strong className="text-[#2C3333]">{stat.count}</strong>/{stat.targetCount}{' '}
                          inisiatif ({stat.sharePct}%)
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Progres {stat.avgProgress}%</span>
                        <span aria-hidden="true">·</span>
                        <span>{stat.completed} tuntas</span>
                        {gapToTarget > 0 ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#886447] font-semibold">
                              Butuh +{gapToTarget} program
                            </span>
                          </>
                        ) : (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#385046] font-semibold">Target tercapai</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 tabular-nums">
                    <div className="text-right">
                      <span className="text-sm font-black text-[#2C3333] block">
                        {stat.healthScore}
                        <span className="text-[11px] font-medium text-[#7F8D8D]">/100</span>
                      </span>
                      <span className="text-[11px] text-[#7F8D8D]">Kesehatan</span>
                    </div>

                    {onNavigatePillar && (
                      <button
                        type="button"
                        onClick={() => onNavigatePillar(stat.route)}
                        className="px-3 py-1.5 rounded-lg bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-bold text-[#2C3333] flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Buka</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#5A7D6F]" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Diagnostic Recommendation Line */}
          <div className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#596565]">
            <div className="flex items-center gap-2 min-w-0">
              <Activity className="w-4 h-4 text-[#5A7D6F] shrink-0" />
              <span className="truncate sm:whitespace-normal">
                {healthSummary.totalInitiatives === 0
                  ? 'Belum ada inisiatif aktif. Tambahkan program kerja pertama untuk memantau keseimbangan 4 pilar.'
                  : healthSummary.spreadGap <= 1
                  ? `Distribusi lintas 4 pilar sangat merata (selisih maks ${healthSummary.spreadGap} program). Pertahankan akselerasi ketuntasan milestone.`
                  : `Terdeteksi selisih ${healthSummary.spreadGap} program antara ${healthSummary.strongest.label} (${healthSummary.strongest.count}) dan ${healthSummary.needsFocus.label} (${healthSummary.needsFocus.count}). Disarankan menambah inisiatif pada pilar ${healthSummary.needsFocus.label}.`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
