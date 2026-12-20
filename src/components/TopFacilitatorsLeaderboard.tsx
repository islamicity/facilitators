import React, { useState, useMemo } from 'react';
import {
  Trophy,
  Medal,
  Award,
  TrendingUp,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  Filter,
  Search,
  Building2,
  Store,
  BookOpen,
  ShieldCheck,
  Zap,
  Users,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Flame,
  Star,
  Download,
  Check
} from 'lucide-react';
import {
  CandidateApplication,
  FacilitatorInitiative,
  Pillar4B,
  MasjidPartner,
  UmkmBinaan,
  ShariaAuditItem
} from '../types';
import { exportFacilitatorsLeaderboardToCSV } from '../utils/exportSpreadsheet';

interface TopFacilitatorsLeaderboardProps {
  candidates: CandidateApplication[];
  initiatives: FacilitatorInitiative[];
  auditList?: ShariaAuditItem[];
  masjidList?: MasjidPartner[];
  umkmList?: UmkmBinaan[];
  onSelectFacilitator?: (candidateId: string) => void;
  onNavigateToInitiatives?: () => void;
}

export type TimeframeMode = 'monthly' | 'all_time';

interface FacilitatorRankData {
  candidate: CandidateApplication;
  rank: number;
  activeInitiativesCount: number;
  completedInitiativesCount: number;
  totalInitiativesCount: number;
  completedAuditsCount: number;
  totalAuditsCount: number;
  auditCompletionRate: number;
  avgAuditScore: number;
  overallImpactScore: number;
  pillarScores: Record<Pillar4B, number>;
  completionRate: number;
  topAchievement: string;
  beneficiaryReach: string;
  monthlyBadges: string[];
  matchedAudits: ShariaAuditItem[];
}

type LeaderboardSortKey =
  | 'combined'
  | 'audit_completion'
  | 'active_initiatives'
  | 'completed'
  | 'impact';

export const TopFacilitatorsLeaderboard: React.FC<TopFacilitatorsLeaderboardProps> = ({
  candidates,
  initiatives,
  auditList = [],
  masjidList = [],
  umkmList = [],
  onSelectFacilitator,
  onNavigateToInitiatives
}) => {
  const [timeframe, setTimeframe] = useState<TimeframeMode>('monthly');
  const [selectedPillarFilter, setSelectedPillarFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<LeaderboardSortKey>('combined');
  const [expandedFacilitatorId, setExpandedFacilitatorId] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  // Compute calculated rankings based on audit completion, active community initiatives & 4B impact
  const leaderboardData = useMemo(() => {
    const list: FacilitatorRankData[] = candidates.map(candidate => {
      const normalizedFullName = candidate.fullName.toLowerCase();
      const firstToken = normalizedFullName.split(/[\s,]+/)[0] || '';

      // Find candidate initiatives
      const candInits = initiatives.filter(
        i =>
          i.facilitatorId === candidate.id ||
          (firstToken.length > 2 && i.facilitatorName.toLowerCase().includes(firstToken))
      );

      // In monthly mode, filter initiatives active or updated in current month (August 2026)
      const relevantInits = timeframe === 'monthly'
        ? candInits.filter(i => {
            const dateStr = i.lastUpdated || i.startDate;
            return dateStr.includes('2026-08') || !dateStr;
          })
        : candInits;

      // Match Sharia audits verified by this facilitator
      const candAudits = auditList.filter(a => {
        const verifier = (a.verifierFacilitator || '').toLowerCase();
        if (!verifier) return false;
        return verifier === normalizedFullName || (firstToken.length > 2 && verifier.includes(firstToken));
      });

      const relevantAudits = timeframe === 'monthly'
        ? candAudits.filter(a => !a.date || a.date.includes('2026-08') || a.date.includes('Agu'))
        : candAudits;

      const completedAuditsCount = relevantAudits.filter(
        a => a.complianceStatus === 'Lolos Kaffah'
      ).length;
      const totalAuditsCount = relevantAudits.length;
      const auditCompletionRate =
        totalAuditsCount > 0 ? Math.round((completedAuditsCount / totalAuditsCount) * 100) : 0;
      const avgAuditScore =
        totalAuditsCount > 0
          ? Math.round(
              relevantAudits.reduce((acc, a) => acc + (a.complianceScore || 0), 0) /
                totalAuditsCount
            )
          : 0;

      const completedInits = relevantInits.filter(i => i.status === 'Selesai Kaffah');
      const activeInits = relevantInits.filter(
        i => i.status === 'Sedang Berjalan' || i.status === 'Menunggu Verifikasi'
      );
      const completedCount = completedInits.length;
      const activeCount = activeInits.length;
      const totalCount = relevantInits.length;
      const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

      // Base candidate fitScore (from assessment AI or default 88)
      const baseFit = candidate.fitScore || (candidate.assessmentResult?.fitScore ?? 88);

      // Calculate Pillar breakdown scores
      const calculatePillarScore = (pillar: Pillar4B) => {
        const pillarInits = relevantInits.filter(i => i.pillar === pillar);
        const isPreferred = candidate.preferredPillars?.includes(pillar);
        const isDominant = candidate.dominantPillar === pillar;
        
        let pScore = 75;
        if (isDominant) pScore += 16;
        else if (isPreferred) pScore += 10;

        pillarInits.forEach(init => {
          if (init.status === 'Selesai Kaffah') pScore += 6;
          else pScore += Math.round((init.progressPercentage || 0) * 0.04);
        });

        return Math.min(99, Math.max(70, pScore));
      };

      const pillarScores: Record<Pillar4B, number> = {
        Berdakwah: calculatePillarScore('Berdakwah'),
        Bersyariah: calculatePillarScore('Bersyariah'),
        Berjamaah: calculatePillarScore('Berjamaah'),
        Bermuamalah: calculatePillarScore('Bermuamalah')
      };

      const avgPillar = Math.round(
        (pillarScores.Berdakwah + pillarScores.Bersyariah + pillarScores.Berjamaah + pillarScores.Bermuamalah) / 4
      );
      
      // Composite score incorporating audit completion, active community initiatives, and 4B execution
      const auditComponent =
        totalAuditsCount > 0
          ? auditCompletionRate * 0.25 + (avgAuditScore * 0.1)
          : 0;
      const activeInitComponent = Math.min(25, activeCount * 8 + completedCount * 6);
      const baseComponent = (baseFit * 0.2 + avgPillar * 0.2);
      const overallImpactScore = Math.min(
        99,
        Math.round(baseComponent + auditComponent + activeInitComponent)
      );

      // Top achievement summary
      let topAchievement = completedInits[0]?.title || relevantInits[0]?.title || 'Aktivasi Kemitraan Ekosistem 4B';
      if (completedInits.length > 1) {
        topAchievement = `${completedInits.length} Inisiatif Selesai Termasuk ${completedInits[0]?.title}`;
      }

      // Beneficiary reach
      let beneficiaryReach = 'Ekosistem Jamaah & DKM';
      const mainInit = completedInits[0] || relevantInits[0];
      if (mainInit?.impactMetric) {
        beneficiaryReach = `${mainInit.impactMetric.value} (${mainInit.impactMetric.label})`;
      } else if (candidate.targetMasjid) {
        beneficiaryReach = candidate.targetMasjid;
      }

      // Badges
      const monthlyBadges: string[] = [];
      if (totalAuditsCount > 0 && auditCompletionRate === 100) {
        monthlyBadges.push('100% Audit Lolos Kaffah');
      } else if (totalAuditsCount > 0) {
        monthlyBadges.push(`${completedAuditsCount}/${totalAuditsCount} Audit Tuntas`);
      }
      if (activeCount >= 2) monthlyBadges.push(`${activeCount} Inisiatif Aktif`);
      if (completedCount >= 3) monthlyBadges.push('Triple Kaffah Finisher');
      else if (completedCount >= 1) monthlyBadges.push('Selesai Tepat Waktu');

      if (candidate.dominantPillar) {
        monthlyBadges.push(`Spesialis ${candidate.dominantPillar}`);
      }

      return {
        candidate,
        rank: 0,
        activeInitiativesCount: activeCount,
        completedInitiativesCount: completedCount,
        totalInitiativesCount: totalCount,
        completedAuditsCount,
        totalAuditsCount,
        auditCompletionRate,
        avgAuditScore,
        overallImpactScore,
        pillarScores,
        completionRate,
        topAchievement,
        beneficiaryReach,
        monthlyBadges,
        matchedAudits: relevantAudits
      };
    });

    // Sort according to selection
    list.sort((a, b) => {
      if (sortBy === 'audit_completion') {
        if (b.auditCompletionRate !== a.auditCompletionRate) {
          return b.auditCompletionRate - a.auditCompletionRate;
        }
        if (b.totalAuditsCount !== a.totalAuditsCount) {
          return b.totalAuditsCount - a.totalAuditsCount;
        }
        return b.activeInitiativesCount - a.activeInitiativesCount;
      }
      if (sortBy === 'active_initiatives') {
        if (b.activeInitiativesCount !== a.activeInitiativesCount) {
          return b.activeInitiativesCount - a.activeInitiativesCount;
        }
        if (b.totalInitiativesCount !== a.totalInitiativesCount) {
          return b.totalInitiativesCount - a.totalInitiativesCount;
        }
        return b.auditCompletionRate - a.auditCompletionRate;
      }
      if (sortBy === 'completed') {
        if (b.completedInitiativesCount !== a.completedInitiativesCount) {
          return b.completedInitiativesCount - a.completedInitiativesCount;
        }
        return b.auditCompletionRate - a.auditCompletionRate;
      }
      // 'combined' and 'impact' both rank by composite audit + active initiatives + impact score
      if (b.overallImpactScore !== a.overallImpactScore) {
        return b.overallImpactScore - a.overallImpactScore;
      }
      if (b.auditCompletionRate !== a.auditCompletionRate) {
        return b.auditCompletionRate - a.auditCompletionRate;
      }
      return b.activeInitiativesCount - a.activeInitiativesCount;
    });

    return list.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));
  }, [candidates, initiatives, auditList, timeframe, sortBy]);

  // Filter by search query and pillar
  const filteredLeaderboard = useMemo(() => {
    return leaderboardData.filter(item => {
      const matchPillar =
        selectedPillarFilter === 'all' ||
        item.candidate.dominantPillar === selectedPillarFilter ||
        item.candidate.preferredPillars?.includes(selectedPillarFilter as Pillar4B);

      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        item.candidate.fullName.toLowerCase().includes(q) ||
        item.candidate.city?.toLowerCase().includes(q) ||
        item.candidate.targetMasjid?.toLowerCase().includes(q) ||
        item.candidate.assignedRegion?.toLowerCase().includes(q);

      return matchPillar && matchSearch;
    });
  }, [leaderboardData, selectedPillarFilter, searchQuery]);

  // Summary Metrics
  const topPerformer = leaderboardData[0];
  const totalActivePeriod = leaderboardData.reduce((acc, curr) => acc + curr.activeInitiativesCount, 0);
  const totalCompletedAuditsPeriod = leaderboardData.reduce((acc, curr) => acc + curr.completedAuditsCount, 0);
  const totalAuditsPeriod = leaderboardData.reduce((acc, curr) => acc + curr.totalAuditsCount, 0);
  const overallAuditRate =
    totalAuditsPeriod > 0 ? Math.round((totalCompletedAuditsPeriod / totalAuditsPeriod) * 100) : 0;
  const avgImpactScore = leaderboardData.length > 0
    ? Math.round(leaderboardData.reduce((acc, curr) => acc + curr.overallImpactScore, 0) / leaderboardData.length)
    : 0;

  const handleExportCSV = () => {
    if (filteredLeaderboard.length === 0) return;

    const sortLabels: Record<LeaderboardSortKey, string> = {
      combined: 'Audit & Inisiatif Aktif (Gabungan)',
      audit_completion: 'Penyelesaian Audit Tertinggi %',
      active_initiatives: 'Inisiatif Komunitas Aktif Terbanyak',
      completed: 'Inisiatif Selesai Terbanyak',
      impact: 'Skor Dampak 4B'
    };

    const exportedCompletedAudits = filteredLeaderboard.reduce((acc, curr) => acc + curr.completedAuditsCount, 0);
    const exportedTotalAudits = filteredLeaderboard.reduce((acc, curr) => acc + curr.totalAuditsCount, 0);
    const exportedAuditRate =
      exportedTotalAudits > 0 ? Math.round((exportedCompletedAudits / exportedTotalAudits) * 100) : 0;
    const exportedActiveInitiatives = filteredLeaderboard.reduce(
      (acc, curr) => acc + curr.activeInitiativesCount,
      0
    );
    const exportedAvgScore = Math.round(
      filteredLeaderboard.reduce((acc, curr) => acc + curr.overallImpactScore, 0) / filteredLeaderboard.length
    );

    exportFacilitatorsLeaderboardToCSV({
      timeframeLabel: timeframe === 'monthly' ? 'Bulanan (Agustus 2026)' : 'Sepanjang Waktu (All-Time)',
      timeframeSlug: timeframe === 'monthly' ? 'Bulanan_Agu2026' : 'AllTime',
      pillarFilterLabel: selectedPillarFilter === 'all' ? 'Semua 4 Pilar' : selectedPillarFilter,
      sortLabel: sortLabels[sortBy],
      searchQuery,
      rows: filteredLeaderboard.map(item => ({
        rank: item.rank,
        id: item.candidate.id,
        fullName: item.candidate.fullName,
        status: item.candidate.status,
        dominantPillar: item.candidate.dominantPillar || 'Berdakwah',
        region: item.candidate.assignedRegion || `${item.candidate.district}, ${item.candidate.city}`,
        targetMasjid: item.candidate.targetMasjid || '-',
        overallImpactScore: item.overallImpactScore,
        completedAuditsCount: item.completedAuditsCount,
        totalAuditsCount: item.totalAuditsCount,
        auditCompletionRate: item.auditCompletionRate,
        avgAuditScore: item.avgAuditScore,
        activeInitiativesCount: item.activeInitiativesCount,
        completedInitiativesCount: item.completedInitiativesCount,
        totalInitiativesCount: item.totalInitiativesCount,
        completionRate: item.completionRate,
        pillarScores: item.pillarScores,
        topAchievement: item.topAchievement,
        beneficiaryReach: item.beneficiaryReach,
        monthlyBadges: item.monthlyBadges
      })),
      summary: {
        topPerformerName: filteredLeaderboard[0]?.candidate.fullName || '-',
        topPerformerScore: filteredLeaderboard[0]?.overallImpactScore || 0,
        totalActiveInitiatives: exportedActiveInitiatives,
        completedAudits: exportedCompletedAudits,
        totalAudits: exportedTotalAudits,
        overallAuditRate: exportedAuditRate,
        avgCombinedScore: exportedAvgScore
      }
    });

    setExportSuccess(true);
    window.setTimeout(() => setExportSuccess(false), 2500);
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="w-9 h-9 rounded-2xl bg-linear-to-br from-amber-400 to-amber-600 text-white font-black text-sm flex items-center justify-center shadow-sm shadow-amber-500/30 ring-2 ring-amber-300">
          🥇 1
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="w-9 h-9 rounded-2xl bg-linear-to-br from-slate-300 via-gray-400 to-slate-500 text-white font-black text-sm flex items-center justify-center shadow-sm ring-2 ring-slate-200">
          🥈 2
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="w-9 h-9 rounded-2xl bg-linear-to-br from-[#A27B5C] to-[#886447] text-white font-black text-sm flex items-center justify-center shadow-sm ring-2 ring-[#DCD7C9]">
          🥉 3
        </div>
      );
    }
    return (
      <div className="w-9 h-9 rounded-2xl bg-[#FAF8F2] border border-[#DCD7C9] text-[#2C3333] font-black text-sm flex items-center justify-center">
        #{rank}
      </div>
    );
  };

  const getPillarColorBadge = (pillar: string) => {
    switch (pillar) {
      case 'Berdakwah':
        return 'bg-[#5A7D6F]/15 text-[#385046] border-[#5A7D6F]/30';
      case 'Bersyariah':
        return 'bg-[#3F4E4F]/15 text-[#2C3333] border-[#3F4E4F]/30';
      case 'Berjamaah':
        return 'bg-[#8F7D6B]/15 text-[#5F4E3E] border-[#8F7D6B]/30';
      case 'Bermuamalah':
        return 'bg-[#A27B5C]/15 text-[#886447] border-[#A27B5C]/30';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="bg-white border border-[#DCD7C9] rounded-2xl shadow-xs overflow-hidden transition-all space-y-0">
      {/* Header Container */}
      <div className="bg-linear-to-r from-[#FAF8F2] via-[#F4F0E6] to-[#FAF8F2] border-b border-[#DCD7C9] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#A27B5C] text-white shadow-2xs">
                <Trophy className="w-3 h-3 text-amber-200" /> Top Facilitators Leaderboard
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#596565]">
                <Sparkles className="w-3 h-3 text-[#5A7D6F]" /> Performa Inisiatif & Skor Dampak 4B
              </span>
            </div>
            <h2 className="text-lg font-black text-[#2C3333] tracking-tight flex items-center gap-2">
              Papan Peringkat Fasilitator Kaffah Terbaik
            </h2>
            <p className="text-xs text-[#596565] max-w-2xl">
              Peringkat fasilitator dievaluasi berdasarkan <strong>penyelesaian audit syariah</strong> dan <strong>inisiatif komunitas aktif</strong>, beserta konsistensi capaian 4 pilar di masjid dan UMKM binaan.
            </p>
          </div>

          {/* Timeframe Toggle Switch & Export CSV */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="bg-white p-1 rounded-2xl border border-[#DCD7C9] shadow-2xs flex items-center">
              <button
                onClick={() => setTimeframe('monthly')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  timeframe === 'monthly'
                    ? 'bg-[#5A7D6F] text-white shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333] hover:bg-[#FAF8F2]'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Bulanan (Agustus 2026)</span>
              </button>

              <button
                onClick={() => setTimeframe('all_time')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  timeframe === 'all_time'
                    ? 'bg-[#5A7D6F] text-white shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333] hover:bg-[#FAF8F2]'
                }`}
              >
                <Medal className="w-3.5 h-3.5" />
                <span>Sepanjang Waktu (All-Time)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCSV}
              disabled={filteredLeaderboard.length === 0}
              title="Ekspor papan peringkat fasilitator saat ini ke file CSV"
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all flex items-center gap-1.5 shadow-2xs ${
                filteredLeaderboard.length === 0
                  ? 'bg-[#FAF8F2] border-[#DCD7C9] text-[#9AA5A5] cursor-not-allowed'
                  : exportSuccess
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 cursor-pointer'
                  : 'bg-white border-[#DCD7C9] text-[#2C3333] hover:border-[#5A7D6F] hover:text-[#385046] hover:bg-[#FAF8F2] cursor-pointer'
              }`}
            >
              {exportSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>CSV Diunduh</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-[#5A7D6F]" />
                  <span>Ekspor CSV</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick Highlights Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-[#DCD7C9]/70">
          {/* #1 Performer */}
          <div className="bg-white/90 backdrop-blur-xs p-3 rounded-xl border border-[#DCD7C9] shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-[#A27B5C] flex items-center gap-1">
                <CrownIcon className="w-3.5 h-3.5 text-amber-500" /> #1 Top Performer
              </span>
              <span className="font-bold text-[#5A7D6F]">{topPerformer?.overallImpactScore || 0}/100</span>
            </div>
            <p className="font-black text-[#2C3333] text-xs truncate" title={topPerformer?.candidate.fullName}>
              {topPerformer?.candidate.fullName || '-'}
            </p>
            <p className="text-[10px] text-[#596565] truncate">
              {topPerformer?.candidate.assignedRegion || topPerformer?.candidate.city}
            </p>
          </div>

          {/* Active Community Initiatives */}
          <div className="bg-white/90 backdrop-blur-xs p-3 rounded-xl border border-[#DCD7C9] shadow-2xs space-y-1 tabular-nums">
            <span className="text-[11px] font-semibold text-[#596565] block">Inisiatif Komunitas Aktif</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-black text-[#2C3333]">{totalActivePeriod}</span>
              <span className="text-[10px] text-[#5A7D6F] font-bold">Sedang Berjalan</span>
            </div>
            <p className="text-[10px] text-[#596565]">
              {timeframe === 'monthly' ? 'Bulan Agustus 2026' : 'Total Aktif'}
            </p>
          </div>

          {/* Audit Completion Rate */}
          <div className="bg-white/90 backdrop-blur-xs p-3 rounded-xl border border-[#DCD7C9] shadow-2xs space-y-1 tabular-nums">
            <span className="text-[11px] font-semibold text-[#596565] block">Penyelesaian Audit Syariah</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-black text-[#3F4E4F]">{overallAuditRate}%</span>
              <span className="text-[10px] text-[#596565]">{totalCompletedAuditsPeriod}/{totalAuditsPeriod} Lolos</span>
            </div>
            <p className="text-[10px] text-[#596565]">Audit Akad DSN-MUI</p>
          </div>

          {/* Rerata Skor Peringkat */}
          <div className="bg-white/90 backdrop-blur-xs p-3 rounded-xl border border-[#DCD7C9] shadow-2xs space-y-1 tabular-nums">
            <span className="text-[11px] font-semibold text-[#596565] block">Rerata Skor Gabungan</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-black text-[#5A7D6F]">{avgImpactScore}</span>
              <span className="text-[10px] text-[#596565]">/ 100</span>
            </div>
            <p className="text-[10px] text-emerald-700 font-medium">Audit + Inisiatif Aktif</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 sm:p-5 border-b border-[#DCD7C9] bg-white flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#596565] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Cari nama fasilitator, kota, atau masjid binaan..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#DCD7C9] bg-[#FAF8F2] text-[#2C3333] placeholder-[#7F8D8D] focus:outline-hidden focus:ring-1 focus:ring-[#5A7D6F] focus:border-[#5A7D6F] transition-all"
          />
        </div>

        {/* Pillar Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-[#596565] mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Pilar:
          </span>
          {['all', 'Berdakwah', 'Bersyariah', 'Berjamaah', 'Bermuamalah'].map(p => (
            <button
              key={p}
              onClick={() => setSelectedPillarFilter(p)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedPillarFilter === p
                  ? 'bg-[#5A7D6F] text-white shadow-2xs'
                  : 'bg-[#FAF8F2] border border-[#DCD7C9] text-[#596565] hover:bg-[#EFECE1]'
              }`}
            >
              {p === 'all' ? 'Semua 4 Pilar' : p}
            </button>
          ))}
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-[#596565]">Urutkan:</span>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as LeaderboardSortKey)}
            className="px-2.5 py-1.5 text-xs font-bold rounded-xl border border-[#DCD7C9] bg-[#FAF8F2] text-[#2C3333] focus:outline-hidden focus:ring-1 focus:ring-[#5A7D6F] cursor-pointer"
          >
            <option value="combined">Audit & Inisiatif Aktif (Gabungan)</option>
            <option value="audit_completion">Penyelesaian Audit Tertinggi %</option>
            <option value="active_initiatives">Inisiatif Komunitas Aktif Terbanyak</option>
            <option value="completed">Inisiatif Selesai Terbanyak</option>
          </select>
        </div>
      </div>

      {/* Leaderboard List */}
      <div className="p-4 sm:p-6 space-y-3">
        {filteredLeaderboard.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <p className="text-xs font-bold text-[#2C3333]">Tidak ada fasilitator yang cocok dengan pencarian / filter.</p>
            <p className="text-[11px] text-[#596565]">Coba ubah kata kunci atau pilih &apos;Semua 4 Pilar&apos;.</p>
          </div>
        ) : (
          filteredLeaderboard.map(item => {
            const isExpanded = expandedFacilitatorId === item.candidate.id;
            const candInitList = initiatives.filter(
              i => i.facilitatorId === item.candidate.id || i.facilitatorName.toLowerCase().includes(item.candidate.fullName.toLowerCase().split(' ')[0])
            );

            return (
              <div
                key={item.candidate.id}
                className={`rounded-2xl border transition-all ${
                  item.rank === 1
                    ? 'bg-linear-to-r from-amber-50/40 via-white to-amber-50/20 border-amber-300 shadow-xs ring-1 ring-amber-400/30'
                    : item.rank <= 3
                    ? 'bg-white border-[#DCD7C9] hover:border-[#5A7D6F]/60 shadow-2xs'
                    : 'bg-white border-[#DCD7C9] hover:border-[#5A7D6F]/40'
                }`}
              >
                {/* Main Card Row */}
                <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Rank + Avatar + Name + Region */}
                  <div className="flex items-start sm:items-center gap-3.5">
                    {/* Rank Badge */}
                    <div className="shrink-0 pt-0.5 sm:pt-0">
                      {getRankBadge(item.rank)}
                    </div>

                    {/* Avatar Initials */}
                    <div className="w-11 h-11 rounded-2xl bg-[#5A7D6F]/15 border border-[#5A7D6F]/30 text-[#385046] font-black text-sm flex items-center justify-center shrink-0">
                      {item.candidate.fullName
                        .split(' ')
                        .filter(n => !n.includes('.') && !n.includes(','))
                        .slice(0, 2)
                        .map(n => n[0])
                        .join('')}
                    </div>

                    {/* Name & Metadata */}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-black text-[#2C3333] hover:text-[#5A7D6F] transition-colors">
                          {item.candidate.fullName}
                        </h3>

                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getPillarColorBadge(item.candidate.dominantPillar || 'Berdakwah')}`}>
                          {item.candidate.dominantPillar || 'Berdakwah'}
                        </span>

                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FAF8F2] border border-[#DCD7C9] text-[#596565]">
                          {item.candidate.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#596565]">
                        <span>📍 {item.candidate.assignedRegion || `${item.candidate.district}, ${item.candidate.city}`}</span>
                        {item.candidate.targetMasjid && (
                          <span className="truncate max-w-xs">🕌 {item.candidate.targetMasjid}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Audit Completion, Active Community Initiatives & Overall Score */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#DCD7C9]/60 lg:border-l lg:border-[#DCD7C9]/60 lg:pl-5 tabular-nums">
                    {/* Audit Completion */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-[#596565]">Audit Syariah</span>
                        <span className="font-bold text-[#2C3333]">
                          {item.completedAuditsCount}/{item.totalAuditsCount}
                        </span>
                      </div>
                      <div className="w-24 sm:w-28 bg-[#FAF8F2] h-2 rounded-full overflow-hidden border border-[#DCD7C9]">
                        <div
                          className="bg-[#3F4E4F] h-full rounded-full transition-all"
                          style={{ width: `${item.totalAuditsCount > 0 ? item.auditCompletionRate : 0}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#3F4E4F] font-bold block">
                        {item.totalAuditsCount > 0
                          ? `${item.auditCompletionRate}% Lolos`
                          : 'Belum Ada Audit'}
                      </span>
                    </div>

                    {/* Active Community Initiatives */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-[#596565]">Inisiatif Aktif</span>
                        <span className="font-bold text-[#5A7D6F]">
                          {item.activeInitiativesCount}
                        </span>
                      </div>
                      <div className="w-24 sm:w-28 bg-[#FAF8F2] h-2 rounded-full overflow-hidden border border-[#DCD7C9]">
                        <div
                          className="bg-[#5A7D6F] h-full rounded-full transition-all"
                          style={{
                            width: `${
                              item.totalInitiativesCount > 0
                                ? Math.min(100, Math.round((item.activeInitiativesCount / item.totalInitiativesCount) * 100))
                                : 0
                            }%`
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-[#596565] font-semibold block">
                        {item.completedInitiativesCount} selesai · {item.totalInitiativesCount} total
                      </span>
                    </div>

                    {/* 4-Pillar Mini Scores */}
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-[#596565] block">Pilar 4B Balance</span>
                      <div className="flex items-center gap-1 text-[10px] font-bold">
                        <span title="Berdakwah" className="px-1.5 py-0.5 rounded bg-[#5A7D6F]/10 text-[#385046]">
                          D:{item.pillarScores.Berdakwah}
                        </span>
                        <span title="Bersyariah" className="px-1.5 py-0.5 rounded bg-[#3F4E4F]/10 text-[#2C3333]">
                          S:{item.pillarScores.Bersyariah}
                        </span>
                        <span title="Berjamaah" className="px-1.5 py-0.5 rounded bg-[#8F7D6B]/10 text-[#5F4E3E]">
                          J:{item.pillarScores.Berjamaah}
                        </span>
                        <span title="Bermuamalah" className="px-1.5 py-0.5 rounded bg-[#A27B5C]/10 text-[#886447]">
                          M:{item.pillarScores.Bermuamalah}
                        </span>
                      </div>
                    </div>

                    {/* Overall Composite Score */}
                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center">
                      <span className="text-[10px] font-semibold text-[#596565]">Skor Gabungan</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-black text-[#5A7D6F]">{item.overallImpactScore}</span>
                        <span className="text-[10px] font-bold text-[#596565]">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                    {onSelectFacilitator && (
                      <button
                        onClick={() => onSelectFacilitator(item.candidate.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                      >
                        <span>Lihat Profil</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => setExpandedFacilitatorId(isExpanded ? null : item.candidate.id)}
                      className="p-1.5 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] transition-all cursor-pointer"
                      title={isExpanded ? 'Tutup Rincian' : 'Lihat Rincian Inisiatif'}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Accordion Details */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-3 border-t border-[#DCD7C9]/60 bg-[#FAF8F2]/60 space-y-3 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Capaian Utama & Penerima Manfaat */}
                      <div className="p-3 rounded-xl bg-white border border-[#DCD7C9] space-y-1.5">
                        <span className="text-[11px] font-bold text-[#2C3333] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#5A7D6F]" /> Capaian Utama / Best Practice:
                        </span>
                        <p className="text-[#596565]">{item.topAchievement}</p>
                        <div className="pt-1 text-[11px]">
                          <strong className="text-[#2C3333]">Jangkauan Penerima Manfaat:</strong> {item.beneficiaryReach}
                        </div>
                      </div>

                      {/* Badges & Recognition */}
                      <div className="p-3 rounded-xl bg-white border border-[#DCD7C9] space-y-1.5">
                        <span className="text-[11px] font-bold text-[#2C3333] flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-[#A27B5C]" /> Lencana Performa & Keahlian:
                        </span>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {item.monthlyBadges.map((badge, bIdx) => (
                            <span
                              key={bIdx}
                              className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#FAF8F2] border border-[#DCD7C9] text-[#2C3333]"
                            >
                              {badge}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* List of Recent Audits Verified */}
                    {item.matchedAudits.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <span className="text-[11px] font-bold text-[#2C3333] block">
                          Audit Syariah Terverifikasi ({item.matchedAudits.length}):
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {item.matchedAudits.map(audit => (
                            <div
                              key={audit.id}
                              className="p-2.5 rounded-xl bg-white border border-[#DCD7C9] flex items-start justify-between gap-2"
                            >
                              <div className="space-y-0.5 min-w-0">
                                <span className="text-[10px] font-semibold text-[#3F4E4F] block">
                                  Akad {audit.akadType} · Skor {audit.complianceScore}%
                                </span>
                                <h4 className="font-bold text-[#2C3333] text-[11px] line-clamp-1">
                                  {audit.businessOrEventName}
                                </h4>
                              </div>
                              <span
                                className={`text-[10px] font-bold shrink-0 ${
                                  audit.complianceStatus === 'Lolos Kaffah'
                                    ? 'text-[#385046]'
                                    : 'text-[#886447]'
                                }`}
                              >
                                {audit.complianceStatus}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* List of Recent Initiatives */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-bold text-[#2C3333] block">
                        Daftar Inisiatif Terkait ({candInitList.length}):
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {candInitList.map(init => (
                          <div
                            key={init.id}
                            className="p-2.5 rounded-xl bg-white border border-[#DCD7C9] flex items-start justify-between gap-2"
                          >
                            <div className="space-y-0.5">
                              <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${getPillarColorBadge(init.pillar)}`}>
                                {init.pillar}
                              </span>
                              <h4 className="font-bold text-[#2C3333] text-[11px] line-clamp-1">{init.title}</h4>
                              <p className="text-[10px] text-[#596565]">{init.targetEntity}</p>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                                init.status === 'Selesai Kaffah'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {init.status === 'Selesai Kaffah' ? 'Selesai' : `${init.progressPercentage}%`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer Navigation CTA */}
      {onNavigateToInitiatives && (
        <div className="p-4 bg-[#FAF8F2] border-t border-[#DCD7C9] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span className="text-[#596565]">
            Ingin memantau rincian kalender dan grafik inisiatif 4 pilar seluruh fasilitator?
          </span>
          <button
            onClick={onNavigateToInitiatives}
            className="font-bold text-[#5A7D6F] hover:text-[#48665A] flex items-center gap-1 cursor-pointer"
          >
            <span>Buka Dasbor Grafik Inisiatif 4B</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

function CrownIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
      {...props}
    >
      <path d="M2 19h20v2H2v-2zm2-2l2.5-9 4.5 5 4.5-8 4.5 8 4.5-5 2.5 9H4z" />
    </svg>
  );
}
