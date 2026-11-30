import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  BookOpen,
  ShieldCheck,
  Building2,
  Store,
  ArrowUpRight,
  SlidersHorizontal
} from 'lucide-react';
import { Pillar4B } from '../types';
import {
  PillarHealthDiagnostic,
  getPillarHealthBadgeStyles
} from '../utils/pillarHealth';

interface PillarHealthWarningSystemProps {
  diagnostics: PillarHealthDiagnostic[];
  onNavigate: (viewId: string) => void;
  onFocusPillarKpi?: (pillar: Pillar4B) => void;
}

const PILLAR_VISUALS: Record<
  Pillar4B,
  { icon: React.ElementType; color: string; subtitle: string }
> = {
  Berdakwah: {
    icon: BookOpen,
    color: '#5A7D6F',
    subtitle: 'Literasi & Kurikulum Dakwah'
  },
  Bersyariah: {
    icon: ShieldCheck,
    color: '#3F4E4F',
    subtitle: 'Audit Akad & Kepatuhan DSN-MUI'
  },
  Berjamaah: {
    icon: Building2,
    color: '#8F7D6B',
    subtitle: 'Kemitraan Masjid & Jamaah'
  },
  Bermuamalah: {
    icon: Store,
    color: '#A27B5C',
    subtitle: 'Inkubasi UMKM & Ekonomi Halal'
  }
};

export const PillarHealthWarningSystem: React.FC<PillarHealthWarningSystemProps> = ({
  diagnostics,
  onNavigate,
  onFocusPillarKpi
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'flagged' | 'healthy'>('all');

  const criticalCount = diagnostics.filter((d) => d.severity === 'critical').length;
  const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;
  const healthyCount = diagnostics.filter((d) => d.severity === 'healthy').length;
  const flaggedCount = criticalCount + warningCount;

  const filteredDiagnostics = diagnostics.filter((d) => {
    if (filterMode === 'flagged') return d.severity !== 'healthy';
    if (filterMode === 'healthy') return d.severity === 'healthy';
    return true;
  });

  // Sort flagged pillars first (critical -> warning -> healthy)
  const orderedDiagnostics = [...filteredDiagnostics].sort((a, b) => {
    const rank = { critical: 0, warning: 1, healthy: 2 };
    return rank[a.severity] - rank[b.severity];
  });

  return (
    <section
      aria-label="Sistem Peringatan Kesehatan Pilar 4B"
      className="bg-white border border-[#DCD7C9] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6"
    >
      {/* Header + Summary Indicator Badges + Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[#DCD7C9] pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#2C3333] tracking-tight">
              Pillar Health Warning System
            </h2>

            {/* Color-coded aggregate status indicator badges */}
            <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
              {criticalCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 whitespace-nowrap shrink-0">
                  <AlertOctagon className="w-3 h-3" />
                  {criticalCount} Kritis
                </span>
              )}
              {warningCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap shrink-0">
                  <AlertTriangle className="w-3 h-3" />
                  {warningCount} Peringatan
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap shrink-0">
                <CheckCircle2 className="w-3 h-3" />
                {healthyCount} Sehat
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#596565] max-w-3xl">
            Deteksi otomatis pilar 4B yang masih kekurangan jumlah inisiatif lapangan atau verifikasi
            audit syariah, agar fasilitator dapat segera melakukan pemerataan program.
          </p>
        </div>

        {/* Segmented Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter status kesehatan pilar"
          className="inline-flex items-center bg-[#FAF8F2] p-1 rounded-xl border border-[#DCD7C9] shrink-0 self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'all'}
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              filterMode === 'all'
                ? 'bg-[#2C3333] text-white shadow-2xs'
                : 'text-[#596565] hover:text-[#2C3333]'
            }`}
          >
            Semua ({diagnostics.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'flagged'}
            onClick={() => setFilterMode('flagged')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              filterMode === 'flagged'
                ? 'bg-amber-700 text-white shadow-2xs'
                : 'text-[#596565] hover:text-[#2C3333]'
            }`}
          >
            Perlu Perhatian ({flaggedCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'healthy'}
            onClick={() => setFilterMode('healthy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              filterMode === 'healthy'
                ? 'bg-[#5A7D6F] text-white shadow-2xs'
                : 'text-[#596565] hover:text-[#2C3333]'
            }`}
          >
            Sehat ({healthyCount})
          </button>
        </div>
      </div>

      {/* Diagnostic Cards Grid */}
      {orderedDiagnostics.length === 0 ? (
        <div className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-2xl p-6 text-center space-y-2">
          <CheckCircle2 className="w-6 h-6 text-emerald-700 mx-auto" />
          <p className="text-sm font-bold text-[#2C3333]">
            {filterMode === 'flagged'
              ? 'Semua 4 pilar dalam kondisi sehat tanpa kekurangan inisiatif atau audit.'
              : 'Tidak ada pilar pada kategori filter ini.'}
          </p>
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className="text-xs font-bold text-[#5A7D6F] hover:underline cursor-pointer"
          >
            Tampilkan Semua Pilar
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orderedDiagnostics.map((item) => {
            const visual = PILLAR_VISUALS[item.pillar];
            const PillarIcon = visual.icon;
            const styles = getPillarHealthBadgeStyles(item.severity);
            const SeverityIcon =
              item.severity === 'critical'
                ? AlertOctagon
                : item.severity === 'warning'
                ? AlertTriangle
                : CheckCircle2;

            return (
              <div
                key={item.pillar}
                className={`rounded-2xl border p-5 transition-colors flex flex-col justify-between gap-4 bg-[#FAF8F2] ${styles.cardBorder}`}
              >
                {/* Top Row: Pillar Identity + Color-coded Indicator Badge */}
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: visual.color }}
                    >
                      <PillarIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-black text-[#2C3333] leading-tight">
                        Pilar {item.pillar}
                      </h3>
                      <p className="text-xs text-[#596565] truncate">{visual.subtitle}</p>
                    </div>
                  </div>

                  {/* Color-coded Indicator Badge */}
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border whitespace-nowrap shrink-0 ${styles.badge}`}
                  >
                    <SeverityIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.badgeLabel}</span>
                  </span>
                </div>

                {/* Sufficiency Metrics Row (Initiatives vs Audits) */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#DCD7C9]/80 tabular-nums">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold text-[#7F8D8D] block">
                      Kecukupan Inisiatif
                    </span>
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`text-base font-black ${
                          item.lacksInitiatives ? styles.dotColor : 'text-[#2C3333]'
                        }`}
                      >
                        {item.initiativeCount}
                      </span>
                      <span className="text-xs text-[#596565]">
                        / {item.initiativeTarget} Program
                      </span>
                    </div>
                    <span className="text-[11px] text-[#596565] block">
                      {item.initiativeDeficit > 0
                        ? `Kurang ${item.initiativeDeficit} inisiatif`
                        : 'Target inisiatif terpenuhi'}
                    </span>
                  </div>

                  <div className="space-y-0.5 border-l border-[#DCD7C9] pl-3">
                    <span className="text-[11px] font-semibold text-[#7F8D8D] block">
                      {item.auditMetricLabel}
                    </span>
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`text-base font-black ${
                          item.lacksAudits ? styles.dotColor : 'text-[#2C3333]'
                        }`}
                      >
                        {item.auditCount}
                      </span>
                      <span className="text-xs text-[#596565]">
                        / {item.auditTarget} Terverifikasi
                      </span>
                    </div>
                    <span className="text-[11px] text-[#596565] block">
                      {item.auditDeficit > 0
                        ? `Kurang ${item.auditDeficit} verifikasi`
                        : item.pendingAuditRevisions > 0
                        ? `${item.pendingAuditRevisions} butuh revisi akad`
                        : 'Verifikasi mencukupi'}
                    </span>
                  </div>
                </div>

                {/* Specific Shortage Reasons / Healthy Note */}
                <div className="pt-2 border-t border-[#DCD7C9]/70 space-y-2">
                  {item.reasons.length > 0 ? (
                    <ul className="space-y-1 text-xs text-[#2C3333]">
                      {item.reasons.map((reason, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className={`font-bold mt-0.5 ${styles.dotColor}`} aria-hidden="true">
                            ·
                          </span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#385046] font-medium">
                      Jumlah inisiatif dan verifikasi audit telah memenuhi standar operasional pilar.
                    </p>
                  )}

                  {/* Action Controls */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                    {onFocusPillarKpi && (
                      <button
                        type="button"
                        onClick={() => onFocusPillarKpi(item.pillar)}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-bold text-[#2C3333] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-[#5A7D6F]" />
                        <span>Tinjau KPI</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onNavigate(item.route)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#2C3333] hover:bg-[#1E2323] text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ml-auto"
                    >
                      <span>{item.recommendedAction}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
