import React, { useMemo, useState } from 'react';
import {
  Flag,
  BookOpen,
  ShieldCheck,
  Building2,
  Store,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Filter
} from 'lucide-react';
import { FacilitatorInitiative, Pillar4B } from '../types';

interface PillarMilestoneProgressProps {
  initiatives: FacilitatorInitiative[];
  selectedPillarFilter?: string;
  onSelectPillarFilter?: (pillar: string) => void;
  onNavigateToCommandCenter?: (pillar: Pillar4B) => void;
}

type QuarterKey = 'Q3-2026' | 'Q4-2026' | 'all';

interface PillarQuarterlyConfig {
  pillar: Pillar4B;
  quarterlyGoalTitle: string;
  targetInitiatives: number;
  targetMilestones: number;
  color: string;
  icon: React.ElementType;
}

const PILLAR_QUARTERLY_GOALS: PillarQuarterlyConfig[] = [
  {
    pillar: 'Berdakwah',
    quarterlyGoalTitle: 'Standardisasi kurikulum dakwah & 12+ modul kultum kaffah',
    targetInitiatives: 5,
    targetMilestones: 16,
    color: '#5A7D6F',
    icon: BookOpen
  },
  {
    pillar: 'Bersyariah',
    quarterlyGoalTitle: 'Audit kepatuhan akad DSN-MUI & sertifikasi halal UMKM',
    targetInitiatives: 5,
    targetMilestones: 16,
    color: '#3F4E4F',
    icon: ShieldCheck
  },
  {
    pillar: 'Berjamaah',
    quarterlyGoalTitle: 'Digitalisasi database jamaah & mobilisasi program masjid',
    targetInitiatives: 5,
    targetMilestones: 18,
    color: '#8F7D6B',
    icon: Building2
  },
  {
    pillar: 'Bermuamalah',
    quarterlyGoalTitle: 'Akselerasi POS syariah, sentra halal & modal Qardhul Hasan',
    targetInitiatives: 5,
    targetMilestones: 12,
    color: '#A27B5C',
    icon: Store
  }
];

function getInitiativeQuarter(dateStr?: string): 'Q3-2026' | 'Q4-2026' | 'other' {
  if (!dateStr) return 'other';
  const month = parseInt(dateStr.slice(5, 7), 10);
  const year = parseInt(dateStr.slice(0, 4), 10);
  if (year === 2026 && month >= 7 && month <= 9) return 'Q3-2026';
  if (year === 2026 && month >= 10 && month <= 12) return 'Q4-2026';
  return 'other';
}

export const PillarMilestoneProgress: React.FC<PillarMilestoneProgressProps> = ({
  initiatives = [],
  selectedPillarFilter = 'all',
  onSelectPillarFilter,
  onNavigateToCommandCenter
}) => {
  const [selectedQuarter, setSelectedQuarter] = useState<QuarterKey>('Q3-2026');
  const [expandedPillar, setExpandedPillar] = useState<Pillar4B | null>(null);

  const quarterCounts = useMemo(() => {
    let q3 = 0;
    let q4 = 0;
    initiatives.forEach((init) => {
      const q = getInitiativeQuarter(init.targetCompletionDate || init.startDate);
      if (q === 'Q3-2026') q3 += 1;
      else if (q === 'Q4-2026') q4 += 1;
    });
    return { q3, q4, all: initiatives.length };
  }, [initiatives]);

  const quarterlyInitiatives = useMemo(() => {
    if (selectedQuarter === 'all') return initiatives;
    return initiatives.filter((init) => {
      const q = getInitiativeQuarter(init.targetCompletionDate || init.startDate);
      return q === selectedQuarter;
    });
  }, [initiatives, selectedQuarter]);

  const pillarMilestoneRows = useMemo(() => {
    return PILLAR_QUARTERLY_GOALS.map((config) => {
      const pInits = quarterlyInitiatives.filter((i) => i.pillar === config.pillar);
      const totalInits = pInits.length;
      const completedInits = pInits.filter((i) => i.status === 'Selesai Kaffah').length;

      const allMilestones = pInits.flatMap((init) =>
        init.milestones.map((m) => ({
          ...m,
          initiativeTitle: init.title,
          initiativeId: init.id,
          facilitatorName: init.facilitatorName
        }))
      );

      const totalMilestones = allMilestones.length;
      const completedMilestones = allMilestones.filter((m) => m.completed).length;
      const pendingMilestones = allMilestones.filter((m) => !m.completed);

      // Actual milestone completion % within active initiatives
      const milestoneCompletionPct =
        totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

      // Quarterly goal attainment against quarterly target milestone baseline
      const denominator = Math.max(config.targetMilestones, totalMilestones);
      const quarterlyGoalPct =
        totalMilestones > 0
          ? Math.min(100, Math.round((completedMilestones / denominator) * 100))
          : 0;

      const statusMeta =
        totalInits === 0
          ? {
              label: 'Belum Terjadwal',
              badgeClass: 'bg-[#FAF8F2] text-[#596565] border-[#DCD7C9]',
              icon: Clock
            }
          : milestoneCompletionPct >= 85 && totalInits >= config.targetInitiatives
          ? {
              label: 'Target Kuartal Tercapai',
              badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
              icon: CheckCircle2
            }
          : milestoneCompletionPct >= 70
          ? {
              label: 'On Track (Kuartal)',
              badgeClass: 'bg-[#5A7D6F]/15 text-[#385046] border-[#5A7D6F]/30',
              icon: CheckCircle2
            }
          : {
              label: 'Perlu Akselerasi',
              badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
              icon: AlertTriangle
            };

      return {
        ...config,
        totalInits,
        completedInits,
        totalMilestones,
        completedMilestones,
        pendingMilestones,
        milestoneCompletionPct,
        quarterlyGoalPct,
        statusMeta
      };
    });
  }, [quarterlyInitiatives]);

  const aggregateStats = useMemo(() => {
    const totalMilestones = pillarMilestoneRows.reduce((s, r) => s + r.totalMilestones, 0);
    const completedMilestones = pillarMilestoneRows.reduce(
      (s, r) => s + r.completedMilestones,
      0
    );
    const totalTargetMilestones = pillarMilestoneRows.reduce(
      (s, r) => s + r.targetMilestones,
      0
    );
    const overallMilestonePct =
      totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
    const pillarsOnTrack = pillarMilestoneRows.filter(
      (r) => r.totalInits > 0 && r.milestoneCompletionPct >= 70
    ).length;

    return {
      totalMilestones,
      completedMilestones,
      totalTargetMilestones,
      overallMilestonePct,
      pillarsOnTrack
    };
  }, [pillarMilestoneRows]);

  return (
    <section
      aria-label="Pillar Milestone Quarterly Goals Progress"
      className="bg-white border border-[#DCD7C9] rounded-3xl p-6 sm:p-7 shadow-xs space-y-6"
    >
      {/* Header & Quarter Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[#DCD7C9] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#5A7D6F]/15 text-[#385046] flex items-center justify-center shrink-0">
              <Flag className="w-5 h-5" />
            </div>
            <h3 className="text-lg sm:text-xl font-black text-[#2C3333] tracking-tight">
              Pillar Milestone — Progres Target Kuartalan 4B
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-[#596565] max-w-3xl">
            Pelacakan penyelesaian milestone dari seluruh sasaran kuartalan di setiap pilar untuk
            pengawasan strategis pimpinan.
          </p>
        </div>

        {/* Quarter Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Pilih kuartal pemantauan milestone"
          className="inline-flex items-center bg-[#FAF8F2] p-1 rounded-xl border border-[#DCD7C9] shrink-0 self-start lg:self-auto tabular-nums"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedQuarter === 'Q3-2026'}
            onClick={() => setSelectedQuarter('Q3-2026')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedQuarter === 'Q3-2026'
                ? 'bg-[#5A7D6F] text-white shadow-2xs'
                : 'text-[#596565] hover:text-[#2C3333]'
            }`}
          >
            Q3 2026 ({quarterCounts.q3})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedQuarter === 'Q4-2026'}
            onClick={() => setSelectedQuarter('Q4-2026')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedQuarter === 'Q4-2026'
                ? 'bg-[#3F4E4F] text-white shadow-2xs'
                : 'text-[#596565] hover:text-[#2C3333]'
            }`}
          >
            Q4 2026 ({quarterCounts.q4})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedQuarter === 'all'}
            onClick={() => setSelectedQuarter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedQuarter === 'all'
                ? 'bg-[#2C3333] text-white shadow-2xs'
                : 'text-[#596565] hover:text-[#2C3333]'
            }`}
          >
            Semua Kuartal ({quarterCounts.all})
          </button>
        </div>
      </div>

      {/* Overall Quarterly Milestone Aggregate Bar */}
      <div className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-2xl p-4 sm:p-5 space-y-3 tabular-nums">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-[#2C3333] block">
              Agregat Penyelesaian Milestone Kuartalan (4 Pilar)
            </span>
            <span className="text-xs text-[#596565]">
              <strong className="text-[#2C3333]">{aggregateStats.completedMilestones}</strong> dari{' '}
              <strong className="text-[#2C3333]">{aggregateStats.totalMilestones}</strong> milestone
              program tuntas · {aggregateStats.pillarsOnTrack}/4 pilar mencapai ambang ≥70%
            </span>
          </div>

          <div className="flex items-baseline gap-1.5 shrink-0">
            <span className="text-2xl font-black text-[#385046]">
              {aggregateStats.overallMilestonePct}%
            </span>
            <span className="text-xs text-[#7F8D8D]">/ Target 80%</span>
          </div>
        </div>

        {/* Master Progress Track with 80% Benchmark Marker */}
        <div className="relative w-full bg-[#EFECE1] h-3 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-[#5A7D6F] transition-all duration-500"
            style={{ width: `${aggregateStats.overallMilestonePct}%` }}
          />
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-[#2C3333]/50"
            style={{ left: '80%' }}
            title="Ambang Target Kuartalan: 80%"
          />
        </div>
      </div>

      {/* 4B Pillar Milestone Progress Bars List */}
      <div className="divide-y divide-[#DCD7C9] border border-[#DCD7C9] rounded-2xl overflow-hidden bg-white">
        {pillarMilestoneRows.map((row) => {
          const Icon = row.icon;
          const StatusIcon = row.statusMeta.icon;
          const isExpanded = expandedPillar === row.pillar;
          const isFiltered = selectedPillarFilter === row.pillar;

          return (
            <div key={row.pillar} className="p-4 sm:p-5 space-y-3.5 transition-colors hover:bg-[#FAF8F2]/50">
              {/* Top Row: Pillar Title, Goal Subtitle, Status Badge, and Action Buttons */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: row.color }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-black text-[#2C3333]">Pilar {row.pillar}</h4>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap shrink-0 ${row.statusMeta.badgeClass}`}
                      >
                        <StatusIcon className="w-3 h-3 shrink-0" />
                        <span>{row.statusMeta.label}</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#596565] truncate sm:whitespace-normal">
                      Sasaran Kuartal: {row.quarterlyGoalTitle}
                    </p>
                  </div>
                </div>

                {/* Right: Numerical Summary & Oversight Buttons */}
                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 shrink-0 tabular-nums">
                  <div className="text-left lg:text-right">
                    <div className="text-sm font-black text-[#2C3333]">
                      {row.milestoneCompletionPct}%{' '}
                      <span className="text-xs font-semibold text-[#596565]">
                        ({row.completedMilestones}/{row.totalMilestones} Milestone)
                      </span>
                    </div>
                    <div className="text-[11px] text-[#7F8D8D]">
                      {row.totalInits}/{row.targetInitiatives} Inisiatif · {row.completedInits}{' '}
                      Selesai Kaffah
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {onSelectPillarFilter && (
                      <button
                        type="button"
                        onClick={() =>
                          onSelectPillarFilter(isFiltered ? 'all' : row.pillar)
                        }
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isFiltered
                            ? 'bg-[#5A7D6F] text-white border-[#5A7D6F]'
                            : 'bg-[#FAF8F2] hover:bg-[#EFECE1] text-[#2C3333] border-[#DCD7C9]'
                        }`}
                        title="Filter matriks inisiatif ke pilar ini"
                      >
                        <Filter className="w-3 h-3" />
                        <span>{isFiltered ? 'Difilter' : 'Filter'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setExpandedPillar(isExpanded ? null : row.pillar)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-bold text-[#2C3333] flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{isExpanded ? 'Tutup' : 'Rincian'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-[#596565]" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-[#596565]" />
                      )}
                    </button>

                    {onNavigateToCommandCenter && (
                      <button
                        type="button"
                        onClick={() => onNavigateToCommandCenter(row.pillar)}
                        className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-bold text-[#2C3333] flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title={`Buka Command Center ${row.pillar}`}
                      >
                        <span>Kelola</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#5A7D6F]" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Pillar Milestone Progress Bar with 80% Quarterly Target Marker */}
              <div className="space-y-1.5">
                <div className="relative w-full bg-[#EFECE1] h-3 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${row.milestoneCompletionPct}%`,
                      backgroundColor: row.color
                    }}
                  />
                  {/* 80% Quarterly Goal Benchmark Line */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[#2C3333]/40"
                    style={{ left: '80%' }}
                    title="Target Kuartalan 80%"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between text-[11px] text-[#7F8D8D] tabular-nums">
                  <span>
                    Progres Target Milestone Kuartal: {row.completedMilestones} dari{' '}
                    {Math.max(row.targetMilestones, row.totalMilestones)} target ({row.quarterlyGoalPct}%)
                  </span>
                  <span>
                    {row.pendingMilestones.length > 0
                      ? `${row.pendingMilestones.length} milestone tersisa`
                      : row.totalMilestones > 0
                      ? 'Seluruh milestone kuartal selesai'
                      : 'Belum ada milestone pada kuartal ini'}
                  </span>
                </div>
              </div>

              {/* Expandable Pending Milestones Preview */}
              {isExpanded && (
                <div className="pt-3 border-t border-[#DCD7C9]/80 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#2C3333]">
                    <span>
                      {row.pendingMilestones.length > 0
                        ? `Milestone Tersisa yang Perlu Pengawasan (${row.pendingMilestones.length})`
                        : 'Status Milestone Pilar'}
                    </span>
                    <span className="text-[11px] font-medium text-[#7F8D8D] tabular-nums">
                      {row.completedMilestones} tuntas · {row.pendingMilestones.length} berjalan
                    </span>
                  </div>

                  {row.pendingMilestones.length === 0 ? (
                    <p className="text-xs text-[#385046] bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl px-3.5 py-2.5">
                      {row.totalMilestones > 0
                        ? `Seluruh ${row.totalMilestones} milestone pada Pilar ${row.pillar} di kuartal ini telah selesai tuntas.`
                        : `Belum terdapat inisiatif yang dijadwalkan untuk Pilar ${row.pillar} pada kuartal ini.`}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {row.pendingMilestones.map((m) => (
                        <div
                          key={`${m.initiativeId}-${m.id}`}
                          className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl px-3.5 py-2.5 text-xs space-y-1"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-bold text-[#2C3333] leading-snug">
                              {m.label}
                            </span>
                            {m.dueDate && (
                              <span className="text-[11px] text-[#886447] font-semibold whitespace-nowrap shrink-0 tabular-nums">
                                {m.dueDate}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#596565] truncate">
                            {m.initiativeTitle} · {m.facilitatorName.split(',')[0]}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
