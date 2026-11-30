import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  TrendingUp,
  Building2,
  Store,
  ShieldCheck,
  BookOpen,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Target,
  Copy,
  Check,
  PlusCircle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Calendar,
  Share2
} from 'lucide-react';
import { 
  Pillar4B, 
  MasjidPartner, 
  UmkmBinaan, 
  ShariaAuditItem, 
  DakwahItem, 
  FacilitatorInitiative, 
  PredictiveGrowthInsights, 
  StrategicActionItem 
} from '../types';

interface PredictiveGrowthPanelProps {
  masjidList: MasjidPartner[];
  umkmList: UmkmBinaan[];
  auditList: ShariaAuditItem[];
  dakwahList: DakwahItem[];
  initiatives?: FacilitatorInitiative[];
  onAddInitiative?: (initiative: Partial<FacilitatorInitiative>) => void;
  onNavigateToAiAdvisor?: (initialQuery?: string, pillar?: Pillar4B) => void;
}

export const PredictiveGrowthPanel: React.FC<PredictiveGrowthPanelProps> = ({
  masjidList,
  umkmList,
  auditList,
  dakwahList,
  initiatives = [],
  onAddInitiative,
  onNavigateToAiAdvisor
}) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [insights, setInsights] = useState<PredictiveGrowthInsights | null>(null);
  const [expandedActionId, setExpandedActionId] = useState<string | null>('act-1');
  const [copiedActionId, setCopiedActionId] = useState<string | null>(null);
  const [addedInitiativeIds, setAddedInitiativeIds] = useState<string[]>([]);
  const [isSectionOpen, setIsSectionOpen] = useState<boolean>(true);
  const [activeSimulationMode, setActiveSimulationMode] = useState<'standard' | 'accelerated'>('standard');

  // Compute baseline summary numbers
  const totalJamaah = masjidList.reduce((acc, m) => acc + (m.totalJamaah || 0), 0);
  const totalOmzet = umkmList.reduce((acc, u) => acc + (u.monthlyRevenue || 0), 0);
  const halalCount = umkmList.filter(u => u.halalStatus === 'Tersertifikasi Halal').length;
  const halalPercent = umkmList.length > 0 ? Math.round((halalCount / umkmList.length) * 100) : 0;

  const fetchPredictiveInsights = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/ai/predictive-growth-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          masjidList,
          umkmList,
          auditList,
          dakwahList,
          initiatives
        })
      });

      if (!res.ok) {
        throw new Error('Gagal mengambil data wawasan prediktif');
      }

      const data: PredictiveGrowthInsights = await res.json();
      setInsights(data);
      if (data.nextBestActions && data.nextBestActions.length > 0) {
        setExpandedActionId(data.nextBestActions[0].id);
      }
    } catch (error) {
      console.error('Error fetching predictive insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial load if not yet populated
  useEffect(() => {
    fetchPredictiveInsights();
  }, [masjidList.length, umkmList.length]);

  const handleCopyGuide = (action: StrategicActionItem) => {
    const text = `📋 [Panduan Aksi Fasilitator ABDICity - ${action.pillar}]\n` +
      `🎯 Sasaran: ${action.title}\n` +
      `🕌 Mitra: ${action.targetPartner}\n` +
      `💡 Rasional: ${action.rationale}\n\n` +
      `📌 Langkah Lapangan:\n` +
      action.fieldGuideSteps.map((s, i) => `${i + 1}. ${s}`).join('\n') +
      `\n\n✨ Proyeksi Hasil: ${action.expectedOutcome}`;

    navigator.clipboard.writeText(text);
    setCopiedActionId(action.id);
    setTimeout(() => setCopiedActionId(null), 2500);
  };

  const handleCreateInitiativeFromAction = (action: StrategicActionItem) => {
    if (addedInitiativeIds.includes(action.id)) return;

    if (onAddInitiative) {
      onAddInitiative({
        title: action.title,
        pillar: action.pillar,
        targetEntity: action.targetPartner,
        description: `${action.rationale} Hasil yang diharapkan: ${action.expectedOutcome}`,
        priority: action.priority.includes('Tinggi') ? 'Tinggi' : action.priority.includes('Cepat') ? 'Sedang' : 'Rendah',
        status: 'Sedang Berjalan',
        progressPercentage: 15,
        milestones: action.fieldGuideSteps.map((step, idx) => ({
          id: `ms-auto-${Date.now()}-${idx}`,
          label: step,
          completed: idx === 0
        })),
        impactMetric: {
          label: 'Ekspektasi Hasil',
          value: action.expectedOutcome.slice(0, 32)
        }
      });
    }

    setAddedInitiativeIds(prev => [...prev, action.id]);
  };

  const getPillarBadgeColor = (pillar: Pillar4B) => {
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
    <div className="bg-white border border-[#DCD7C9] rounded-2xl shadow-xs overflow-hidden transition-all">
      {/* Top Banner Header */}
      <div className="bg-linear-to-r from-[#FAF8F2] via-[#F5F2EB] to-[#FAF8F2] border-b border-[#DCD7C9] p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#5A7D6F] text-white shadow-2xs">
                <Sparkles className="w-3 h-3 text-[#DCD7C9]" /> AI Strategic Advisor Co-Pilot
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#596565]">
                <TrendingUp className="w-3 h-3 text-[#A27B5C]" /> Tren Pertumbuhan 90 Hari Kemitraan 4B
              </span>
            </div>
            <h2 className="text-lg font-black text-[#2C3333] tracking-tight flex items-center gap-2">
              Predictive Growth Insights & Strategic Next Actions
            </h2>
            <p className="text-xs text-[#596565] max-w-2xl">
              Menganalisis matriks tren riil Masjid ({masjidList.length} mitra, {totalJamaah.toLocaleString()} jamaah) dan UMKM ({umkmList.length} binaan, Rp {totalOmzet.toLocaleString()}/bln) untuk merumuskan aksi lapangan paling berdampak.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsSectionOpen(!isSectionOpen)}
              className="p-2 rounded-xl bg-white border border-[#DCD7C9] hover:bg-[#FAF8F2] text-[#2C3333] transition-all cursor-pointer"
              title={isSectionOpen ? 'Sembunyikan Panel' : 'Buka Panel'}
            >
              {isSectionOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            <button
              onClick={fetchPredictiveInsights}
              disabled={isLoading}
              className="px-4 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Menganalisis...' : 'Refresh AI Insights'}</span>
            </button>
          </div>
        </div>

        {/* Quick Snapshot Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-3 border-t border-[#DCD7C9]/60">
          <div className="bg-white/80 backdrop-blur-xs p-2.5 rounded-xl border border-[#DCD7C9]/70 text-xs">
            <span className="text-[10px] font-semibold text-[#596565] block">Basis Jamaah Aktif</span>
            <span className="font-black text-[#2C3333] text-sm">{totalJamaah.toLocaleString()}</span>
            <span className="text-[10px] text-[#5A7D6F] font-semibold ml-1">({masjidList.length} Masjid)</span>
          </div>

          <div className="bg-white/80 backdrop-blur-xs p-2.5 rounded-xl border border-[#DCD7C9]/70 text-xs">
            <span className="text-[10px] font-semibold text-[#596565] block">Omzet UMKM Binaan</span>
            <span className="font-black text-[#2C3333] text-sm">Rp {(totalOmzet / 1000000).toFixed(1)} Jt</span>
            <span className="text-[10px] text-[#A27B5C] font-semibold ml-1">/bulan</span>
          </div>

          <div className="bg-white/80 backdrop-blur-xs p-2.5 rounded-xl border border-[#DCD7C9]/70 text-xs">
            <span className="text-[10px] font-semibold text-[#596565] block">Kesiapan Halal</span>
            <span className="font-black text-[#2C3333] text-sm">{halalPercent}%</span>
            <span className="text-[10px] text-[#5A7D6F] font-semibold ml-1">({halalCount}/{umkmList.length})</span>
          </div>

          <div className="bg-white/80 backdrop-blur-xs p-2.5 rounded-xl border border-[#DCD7C9]/70 text-xs">
            <span className="text-[10px] font-semibold text-[#596565] block">Health Score 4B</span>
            <span className="font-black text-[#5A7D6F] text-sm">{insights?.overallHealthScore || 89}/100</span>
            <span className="text-[10px] text-[#596565] font-semibold ml-1">Kaffah</span>
          </div>
        </div>
      </div>

      {/* Main Collapsible Body */}
      {isSectionOpen && (
        <div className="p-5 sm:p-6 space-y-6">
          {isLoading && !insights ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-10 h-10 rounded-full border-3 border-[#5A7D6F] border-t-transparent animate-spin" />
              <p className="text-xs font-bold text-[#2C3333]">Sedang mengolah tren kemitraan & proyeksi pertumbuhan 90 hari...</p>
              <p className="text-[11px] text-[#596565]">Menghubungkan data pilar Berdakwah, Bersyariah, Berjamaah, & Bermuamalah via Gemini AI.</p>
            </div>
          ) : insights ? (
            <>
              {/* Executive Summary Narrative */}
              <div className="p-4 rounded-2xl bg-[#FAF8F2] border border-[#DCD7C9] relative overflow-hidden">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#5A7D6F]/15 text-[#5A7D6F] flex items-center justify-center shrink-0 mt-0.5">
                    <Lightbulb className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A7D6F]">
                      Executive Predictive Narrative
                    </h3>
                    <p className="text-xs font-medium text-[#2C3333] leading-relaxed">
                      {insights.predictedGrowthSummary}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3-Column Trend Projection Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Masjid Partnership Trend */}
                <div className="bg-white border border-[#DCD7C9] rounded-2xl p-4 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#596565] uppercase flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#5A7D6F]" /> Tren Kemitraan Masjid
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#5A7D6F]/10 text-[#385046]">
                      +32% 90 Hari
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-[#2C3333]">
                        {insights.trendAnalysis.masjidTrend.projectedJamaah90d.toLocaleString()}
                      </span>
                      <span className="text-xs text-[#596565]">
                        jamaah (dari {insights.trendAnalysis.masjidTrend.totalJamaahReach.toLocaleString()})
                      </span>
                    </div>
                    <div className="w-full bg-[#FAF8F2] h-2 rounded-full overflow-hidden border border-[#DCD7C9] mt-2">
                      <div className="bg-[#5A7D6F] h-full rounded-full" style={{ width: '76%' }} />
                    </div>
                  </div>

                  <p className="text-xs text-[#596565] leading-relaxed">
                    {insights.trendAnalysis.masjidTrend.digitalAdoptionInsight}
                  </p>

                  <div className="p-2.5 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9]/80 text-[11px] text-[#2C3333]">
                    <strong className="text-[#385046] block mb-0.5">🌟 Peluang Utama:</strong>
                    {insights.trendAnalysis.masjidTrend.topMasjidOpportunity}
                  </div>
                </div>

                {/* UMKM & Economic Trend */}
                <div className="bg-white border border-[#DCD7C9] rounded-2xl p-4 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#596565] uppercase flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-[#A27B5C]" /> Tren Ekonomi UMKM
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#A27B5C]/10 text-[#886447]">
                      +28% Omzet
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-[#2C3333]">
                        Rp {(insights.trendAnalysis.umkmTrend.projectedOmzet90d / 1000000).toFixed(1)} Jt
                      </span>
                      <span className="text-xs text-[#596565]">
                        /bln (dari {(insights.trendAnalysis.umkmTrend.totalOmzet / 1000000).toFixed(1)} Jt)
                      </span>
                    </div>
                    <div className="w-full bg-[#FAF8F2] h-2 rounded-full overflow-hidden border border-[#DCD7C9] mt-2">
                      <div className="bg-[#A27B5C] h-full rounded-full" style={{ width: '68%' }} />
                    </div>
                  </div>

                  <p className="text-xs text-[#596565] leading-relaxed">
                    {insights.trendAnalysis.umkmTrend.topFinancingInsight}
                  </p>

                  <div className="p-2.5 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9]/80 text-[11px] text-[#2C3333]">
                    <strong className="text-[#886447] block mb-0.5">🏷️ Halal Readiness:</strong>
                    Tingkat kepatuhan sertifikasi halal saat ini mencapai {insights.trendAnalysis.umkmTrend.halalReadinessRate}%.
                  </div>
                </div>

                {/* Cross-Pillar Synergy Potential */}
                <div className="bg-white border border-[#DCD7C9] rounded-2xl p-4 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#596565] uppercase flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-[#3F4E4F]" /> Sinergi Masjid & UMKM
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#3F4E4F]/10 text-[#2C3333]">
                      Skor {insights.trendAnalysis.synergyPotential.score}/100
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-[#2C3333]">
                        {insights.trendAnalysis.synergyPotential.score}%
                      </span>
                      <span className="text-xs text-[#596565]">Konektivitas Transaksi</span>
                    </div>
                    <div className="w-full bg-[#FAF8F2] h-2 rounded-full overflow-hidden border border-[#DCD7C9] mt-2">
                      <div className="bg-[#3F4E4F] h-full rounded-full" style={{ width: `${insights.trendAnalysis.synergyPotential.score}%` }} />
                    </div>
                  </div>

                  <p className="text-xs text-[#596565] leading-relaxed">
                    {insights.trendAnalysis.synergyPotential.crossPillarSynergyNotes}
                  </p>

                  <div className="p-2.5 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9]/80 text-[11px] text-[#2C3333]">
                    <strong className="text-[#2C3333] block mb-0.5">🚀 Area Potensial:</strong>
                    {insights.trendAnalysis.synergyPotential.untappedPotentialArea}
                  </div>
                </div>
              </div>

              {/* Next Best Strategic Actions Section */}
              <div className="space-y-4 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#2C3333] uppercase tracking-wide flex items-center gap-2">
                      <Target className="w-4 h-4 text-[#5A7D6F]" />
                      Rekomendasi Aksi Strategis Berikutnya (Next Best Actions)
                    </h3>
                    <p className="text-xs text-[#596565]">
                      Urutan rekomendasi terprioritas yang disintesis AI berdasarkan potensi dampak (Impact Score) dan kemudahan eksekusi.
                    </p>
                  </div>

                  {onNavigateToAiAdvisor && (
                    <button
                      onClick={() => onNavigateToAiAdvisor('Bagaimana menyusun roadmap eksekusi Next Best Actions 4B secara detail?', 'Bermuamalah')}
                      className="text-xs font-bold text-[#5A7D6F] hover:text-[#48665A] flex items-center gap-1 cursor-pointer"
                    >
                      <span>Konsultasi Lanjutan Co-Pilot</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {insights.nextBestActions.map((action, index) => {
                    const isExpanded = expandedActionId === action.id;
                    const isCopied = copiedActionId === action.id;
                    const isAddedAsInitiative = addedInitiativeIds.includes(action.id);

                    return (
                      <div
                        key={action.id || index}
                        className={`rounded-2xl border transition-all ${
                          isExpanded
                            ? 'bg-white border-[#5A7D6F] shadow-xs ring-1 ring-[#5A7D6F]/30'
                            : 'bg-white border-[#DCD7C9] hover:border-[#5A7D6F]/60'
                        }`}
                      >
                        {/* Action Header Card */}
                        <div
                          onClick={() => setExpandedActionId(isExpanded ? null : action.id)}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-7 h-7 rounded-lg bg-[#FAF8F2] border border-[#DCD7C9] font-black text-xs text-[#2C3333] flex items-center justify-center shrink-0 mt-0.5">
                              0{index + 1}
                            </div>

                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getPillarBadgeColor(action.pillar)}`}>
                                  {action.pillar}
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#A27B5C]/15 text-[#886447]">
                                  {action.priority}
                                </span>
                                <span className="text-[11px] font-semibold text-[#596565]">
                                  🎯 {action.targetPartner}
                                </span>
                              </div>

                              <h4 className="text-sm font-bold text-[#2C3333] hover:text-[#5A7D6F] transition-colors">
                                {action.title}
                              </h4>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                            <div className="text-right">
                              <span className="text-[10px] font-semibold text-[#596565] block">Impact Score</span>
                              <span className="text-sm font-black text-[#5A7D6F]">{action.impactScore}/100</span>
                            </div>
                            <button
                              type="button"
                              className="p-1 rounded-lg hover:bg-[#FAF8F2] text-[#596565]"
                            >
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        {/* Action Expanded Details */}
                        {isExpanded && (
                          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-[#DCD7C9]/60 space-y-4 text-xs">
                            {/* Rationale & Expected Outcome */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div className="p-3 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9]">
                                <span className="font-bold text-[#2C3333] block mb-1">
                                  💡 Rasional Analisis Tren:
                                </span>
                                <p className="text-[#596565] leading-relaxed">{action.rationale}</p>
                              </div>

                              <div className="p-3 rounded-xl bg-[#5A7D6F]/10 border border-[#5A7D6F]/20">
                                <span className="font-bold text-[#385046] block mb-1">
                                  ✨ Ekspektasi Capaian / Output:
                                </span>
                                <p className="text-[#2C3333] font-medium leading-relaxed">{action.expectedOutcome}</p>
                              </div>
                            </div>

                            {/* 3 Step Field Guide */}
                            <div className="space-y-2">
                              <span className="font-bold text-[#2C3333] uppercase text-[11px] tracking-wide block">
                                📌 Panduan Eksekusi Lapangan Fasilitator:
                              </span>
                              <div className="space-y-1.5">
                                {action.fieldGuideSteps.map((step, sIdx) => (
                                  <div key={sIdx} className="flex items-start gap-2.5 bg-white p-2.5 rounded-xl border border-[#DCD7C9]">
                                    <div className="w-5 h-5 rounded-full bg-[#5A7D6F] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                      {sIdx + 1}
                                    </div>
                                    <span className="text-[#2C3333] font-medium leading-snug">{step}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleCopyGuide(action)}
                                  className="px-3.5 py-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                                >
                                  {isCopied ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                                      <span className="text-emerald-700">Tersalin!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5 text-[#596565]" />
                                      <span>Salin Panduan Aksi</span>
                                    </>
                                  )}
                                </button>

                                {onNavigateToAiAdvisor && (
                                  <button
                                    onClick={() => onNavigateToAiAdvisor(`Beri saya simulasi dialog & langkah negosiasi untuk aksi: "${action.title}" dengan target ${action.targetPartner}`, action.pillar)}
                                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#FAF8F2] border border-[#DCD7C9] text-[#5A7D6F] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                                  >
                                    <Sparkles className="w-3.5 h-3.5 text-[#5A7D6F]" />
                                    <span>Tanya Co-Pilot</span>
                                  </button>
                                )}
                              </div>

                              <button
                                onClick={() => handleCreateInitiativeFromAction(action)}
                                disabled={isAddedAsInitiative}
                                className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer ${
                                  isAddedAsInitiative
                                    ? 'bg-emerald-600 text-white cursor-default'
                                    : 'bg-[#5A7D6F] hover:bg-[#48665A] text-white'
                                }`}
                              >
                                {isAddedAsInitiative ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Telah Jadi Inisiatif 4B</span>
                                  </>
                                ) : (
                                  <>
                                    <PlusCircle className="w-3.5 h-3.5" />
                                    <span>Jadikan Inisiatif Aktif</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Risk & Syariah Mitigation Card */}
              {insights.riskAndMitigation && (
                <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#DCD7C9] flex items-start gap-3 text-xs">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="font-bold text-amber-900 block">
                      Kaffah Risk Assessment & Mitigasi Lapangan
                    </span>
                    <p className="text-[#596565]">
                      <strong className="text-[#2C3333]">Hambatan Teridentifikasi:</strong> {insights.riskAndMitigation.identifiedRisk}
                    </p>
                    <p className="text-[#385046] font-medium">
                      <strong>Solusi Pendampingan:</strong> {insights.riskAndMitigation.mitigationStrategy}
                    </p>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
};
