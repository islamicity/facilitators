import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
  LabelList
} from 'recharts';
import {
  Layers,
  TrendingUp,
  BookOpen,
  ShieldCheck,
  Building2,
  Store,
  CheckCircle2,
  Clock,
  AlertCircle,
  Users,
  Target,
  ArrowUpRight,
  Filter,
  Sparkles,
  ChevronRight,
  Briefcase,
  Calendar,
  BarChart3,
  PieChart,
  Award,
  FileText
} from 'lucide-react';
import {
  FacilitatorInitiative,
  CandidateApplication,
  Pillar4B,
  InitiativeStatus
} from '../types';
import { ExportSpreadsheetButton } from './ExportSpreadsheetButton';
import { PillarMilestoneProgress } from './PillarMilestoneProgress';

interface InitiativesPillarDashboardProps {
  initiatives: FacilitatorInitiative[];
  candidates: CandidateApplication[];
  onNavigateToFacilitatorDetail?: (facilitatorId: string) => void;
  onNavigateToCommandCenter?: (pillar: Pillar4B) => void;
  onNavigateToAiAdvisor?: () => void;
  onNavigateToCalendar?: () => void;
  onOpenPdfReport?: () => void;
}

export const InitiativesPillarDashboard: React.FC<InitiativesPillarDashboardProps> = ({
  initiatives,
  candidates,
  onNavigateToFacilitatorDetail,
  onNavigateToCommandCenter,
  onNavigateToAiAdvisor,
  onNavigateToCalendar,
  onOpenPdfReport
}) => {
  const [selectedPillarFilter, setSelectedPillarFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [chartViewMode, setChartViewMode] = useState<'progress' | 'status-breakdown' | 'facilitator-load'>('progress');

  // Pillar color mappings matching ABDICity natural tones
  const pillarColors: Record<Pillar4B, { primary: string; bg: string; border: string; text: string; lightBg: string }> = {
    Berdakwah: {
      primary: '#5A7D6F',
      bg: '#5A7D6F',
      lightBg: '#FAF8F2',
      border: '#5A7D6F',
      text: '#385046'
    },
    Bersyariah: {
      primary: '#3F4E4F',
      bg: '#3F4E4F',
      lightBg: '#FAF8F2',
      border: '#3F4E4F',
      text: '#2C3333'
    },
    Berjamaah: {
      primary: '#8F7D6B',
      bg: '#8F7D6B',
      lightBg: '#FAF8F2',
      border: '#8F7D6B',
      text: '#5A4E41'
    },
    Bermuamalah: {
      primary: '#A27B5C',
      bg: '#A27B5C',
      lightBg: '#FAF8F2',
      border: '#A27B5C',
      text: '#886447'
    }
  };

  const pillarsList: Pillar4B[] = ['Berdakwah', 'Bersyariah', 'Berjamaah', 'Bermuamalah'];

  // Aggregate stats per pillar
  const pillarStats = useMemo(() => {
    return pillarsList.map(pillar => {
      const pInits = initiatives.filter(i => i.pillar === pillar);
      const total = pInits.length;
      const completed = pInits.filter(i => i.status === 'Selesai Kaffah').length;
      const ongoing = pInits.filter(i => i.status === 'Sedang Berjalan').length;
      const review = pInits.filter(i => i.status === 'Menunggu Verifikasi').length;
      const pending = pInits.filter(i => i.status === 'Belum Dimulai' || i.status === 'Tertunda').length;

      const avgProgress = total > 0
        ? Math.round(pInits.reduce((acc, curr) => acc + curr.progressPercentage, 0) / total)
        : 0;

      // Unique facilitators working on this pillar
      const facilitatorSet = new Set(pInits.map(i => i.facilitatorId));

      return {
        pillar,
        total,
        completed,
        ongoing,
        review,
        pending,
        avgProgress,
        facilitatorCount: facilitatorSet.size,
        inits: pInits
      };
    });
  }, [initiatives]);

  // Overall Global Progress Stats
  const overallStats = useMemo(() => {
    const total = initiatives.length;
    const completed = initiatives.filter(i => i.status === 'Selesai Kaffah').length;
    const ongoing = initiatives.filter(i => i.status === 'Sedang Berjalan').length;
    const review = initiatives.filter(i => i.status === 'Menunggu Verifikasi').length;
    const avgProgress = total > 0
      ? Math.round(initiatives.reduce((acc, curr) => acc + curr.progressPercentage, 0) / total)
      : 0;

    return { total, completed, ongoing, review, avgProgress };
  }, [initiatives]);

  // Data for Chart 1: Average Progress per Pillar
  const progressChartData = useMemo(() => {
    return pillarStats.map(p => ({
      name: p.pillar,
      pilar: p.pillar,
      progres: p.avgProgress,
      totalInisiatif: p.total,
      selesai: p.completed,
      berjalan: p.ongoing,
      color: pillarColors[p.pillar].primary
    }));
  }, [pillarStats]);

  // Data for Chart 2: Status Breakdown per Pillar (Stacked / Grouped)
  const statusBreakdownChartData = useMemo(() => {
    return pillarStats.map(p => ({
      name: p.pillar,
      'Selesai Kaffah': p.completed,
      'Sedang Berjalan': p.ongoing,
      'Menunggu Verifikasi': p.review,
      'Belum / Tertunda': p.pending,
      total: p.total
    }));
  }, [pillarStats]);

  // Data for Chart 3: Facilitator Load & Distribution
  const facilitatorLoadChartData = useMemo(() => {
    return candidates.map(cand => {
      const candInits = initiatives.filter(i => i.facilitatorId === cand.id);
      const completed = candInits.filter(i => i.status === 'Selesai Kaffah').length;
      const ongoing = candInits.filter(i => i.status === 'Sedang Berjalan').length;
      const review = candInits.filter(i => i.status === 'Menunggu Verifikasi').length;
      const avgP = candInits.length > 0
        ? Math.round(candInits.reduce((acc, curr) => acc + curr.progressPercentage, 0) / candInits.length)
        : 0;

      return {
        name: cand.fullName.split(',')[0],
        fullName: cand.fullName,
        id: cand.id,
        'Selesai Kaffah': completed,
        'Sedang Berjalan': ongoing,
        'Menunggu Verifikasi': review,
        total: candInits.length,
        avgProgress: avgP
      };
    });
  }, [candidates, initiatives]);

  // Filtered Initiatives List for bottom detail view
  const filteredInitiatives = useMemo(() => {
    return initiatives.filter(init => {
      const matchPillar = selectedPillarFilter === 'all' || init.pillar === selectedPillarFilter;
      const matchStatus = selectedStatusFilter === 'all' || init.status === selectedStatusFilter;
      return matchPillar && matchStatus;
    });
  }, [initiatives, selectedPillarFilter, selectedStatusFilter]);

  // Identify bottleneck pillar (pillar with lowest progress or most pending verification)
  const bottleneckPillar = useMemo(() => {
    const sorted = [...pillarStats].sort((a, b) => a.avgProgress - b.avgProgress);
    return sorted[0] || null;
  }, [pillarStats]);

  const topPerformingPillar = useMemo(() => {
    const sorted = [...pillarStats].sort((a, b) => b.avgProgress - a.avgProgress);
    return sorted[0] || null;
  }, [pillarStats]);

  const getPillarIcon = (pillar: Pillar4B) => {
    switch (pillar) {
      case 'Berdakwah':
        return BookOpen;
      case 'Bersyariah':
        return ShieldCheck;
      case 'Berjamaah':
        return Building2;
      case 'Bermuamalah':
        return Store;
    }
  };

  const getStatusBadgeClass = (status: InitiativeStatus) => {
    switch (status) {
      case 'Selesai Kaffah':
        return 'bg-[#5A7D6F] text-white';
      case 'Sedang Berjalan':
        return 'bg-[#5A7D6F]/15 text-[#385046] border border-[#5A7D6F]/30';
      case 'Menunggu Verifikasi':
        return 'bg-[#A27B5C]/15 text-[#886447] border border-[#A27B5C]/30';
      case 'Tertunda':
        return 'bg-amber-100 text-amber-800 border border-amber-300';
      case 'Belum Dimulai':
      default:
        return 'bg-[#FAF8F2] text-[#596565] border border-[#DCD7C9]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-[#DCD7C9] rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#5A7D6F]/15 text-[#5A7D6F] flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#2C3333] tracking-tight">
                Dasbor Pemantauan Inisiatif 4 Pilar Kaffah
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#596565] max-w-3xl">
              Visualisasi grafik batang kemajuan, status tahapan, dan distribusi beban kerja inisiatif fasilitator di seluruh pilar <strong>Berdakwah</strong>, <strong>Bersyariah</strong>, <strong>Berjamaah</strong>, dan <strong>Bermuamalah</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenPdfReport && (
              <button
                onClick={onOpenPdfReport}
                className="px-4 py-2 rounded-xl bg-[#3F4E4F] hover:bg-[#2C3333] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                title="Cetak & Unduh Laporan PDF Eksekutif Stakeholder Review"
              >
                <FileText className="w-4 h-4 text-[#DCD7C9]" />
                <span>Generate PDF Report</span>
              </button>
            )}
            <ExportSpreadsheetButton
              initiatives={initiatives}
              currentPillarFilter={selectedPillarFilter}
              variant="secondary"
              label="Unduh Spreadsheet (CSV)"
            />
            {onNavigateToCalendar && (
              <button
                onClick={onNavigateToCalendar}
                className="px-4 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                Jadwal & Kalender 4B
              </button>
            )}
            {onNavigateToAiAdvisor && (
              <button
                onClick={onNavigateToAiAdvisor}
                className="px-4 py-2 rounded-xl bg-[#FAF6F2] hover:bg-[#F3EAE1] text-[#886447] border border-[#CCAFA0] text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#A27B5C]" />
                Analisis & Rekomendasi AI
              </button>
            )}
          </div>
        </div>

        {/* Global Summary Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#DCD7C9]">
          <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
            <span className="text-[11px] text-[#7F8D8D] font-semibold block">Total Seluruh Inisiatif</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-[#2C3333]">{overallStats.total}</span>
              <span className="text-[10px] text-[#596565]">Program Terdata</span>
            </div>
          </div>

          <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
            <span className="text-[11px] text-[#7F8D8D] font-semibold block">Rata-Rata Progres 4B</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-[#5A7D6F]">{overallStats.avgProgress}%</span>
              <span className="text-[10px] text-[#5A7D6F] font-bold">Tuntas</span>
            </div>
          </div>

          <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
            <span className="text-[11px] text-[#7F8D8D] font-semibold block">Selesai Kaffah</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-[#385046]">{overallStats.completed}</span>
              <span className="text-[10px] text-[#5A7D6F] font-bold">Inisiatif</span>
            </div>
          </div>

          <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
            <span className="text-[11px] text-[#7F8D8D] font-semibold block">Sedang Berjalan / Review</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-[#886447]">{overallStats.ongoing + overallStats.review}</span>
              <span className="text-[10px] text-[#596565]">({overallStats.review} Verifikasi)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Pilar Snapshot Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {pillarStats.map(stat => {
          const Icon = getPillarIcon(stat.pillar);
          const colorMeta = pillarColors[stat.pillar];
          const isFilterActive = selectedPillarFilter === stat.pillar;

          return (
            <div
              key={stat.pillar}
              onClick={() => {
                setSelectedPillarFilter(selectedPillarFilter === stat.pillar ? 'all' : stat.pillar);
              }}
              className={`bg-white border rounded-2xl p-5 shadow-xs transition-all cursor-pointer hover:border-[#5A7D6F] space-y-3 ${
                isFilterActive ? 'ring-2 ring-[#5A7D6F] border-[#5A7D6F]' : 'border-[#DCD7C9]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${colorMeta.primary}20`, color: colorMeta.primary }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#2C3333]">{stat.pillar}</h4>
                    <span className="text-[10px] text-[#7F8D8D]">{stat.total} Inisiatif</span>
                  </div>
                </div>

                <span className="text-sm font-black text-[#2C3333]">{stat.avgProgress}%</span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-[#EFECE1] h-2 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${stat.avgProgress}%`, backgroundColor: colorMeta.primary }}
                ></div>
              </div>

              {/* Pill status counters */}
              <div className="flex items-center justify-between text-[10px] text-[#596565] pt-1 border-t border-[#DCD7C9]/60">
                <span className="flex items-center gap-1 font-semibold text-[#385046]">
                  <CheckCircle2 className="w-3 h-3 text-[#5A7D6F]" /> {stat.completed} Selesai
                </span>
                <span className="flex items-center gap-1 font-semibold text-[#886447]">
                  <Clock className="w-3 h-3 text-[#A27B5C]" /> {stat.ongoing} Aktif
                </span>
                <span className="text-[#7F8D8D] font-medium">
                  {stat.facilitatorCount} Fasilitator
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pillar Milestone Quarterly Progress Tracker */}
      <PillarMilestoneProgress
        initiatives={initiatives}
        selectedPillarFilter={selectedPillarFilter}
        onSelectPillarFilter={setSelectedPillarFilter}
        onNavigateToCommandCenter={onNavigateToCommandCenter}
      />

      {/* Primary Chart Container Section */}
      <div className="bg-white border border-[#DCD7C9] rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
        {/* Chart Top Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#DCD7C9] pb-4">
          <div>
            <h3 className="text-base font-bold text-[#2C3333] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#5A7D6F]" />
              {chartViewMode === 'progress' && 'Grafik Batang Kemajuan Rata-Rata per Pilar 4B (%)'}
              {chartViewMode === 'status-breakdown' && 'Grafik Batang Komposisi Status Inisiatif per Pilar'}
              {chartViewMode === 'facilitator-load' && 'Grafik Batang Distribusi Inisiatif per Fasilitator'}
            </h3>
            <p className="text-xs text-[#596565]">
              {chartViewMode === 'progress' && 'Membandingkan persentase penyelesaian inisiatif terhadap target benchmark 100% Kaffah.'}
              {chartViewMode === 'status-breakdown' && 'Melihat rincian jumlah program yang sudah selesai kaffah, sedang berjalan, dan menunggu verifikasi.'}
              {chartViewMode === 'facilitator-load' && 'Evaluasi pembagian peran dan produktivitas aksi fasilitator di lapangan.'}
            </p>
          </div>

          {/* Mode Switcher Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#FAF8F2] p-1 rounded-xl border border-[#DCD7C9]">
            <button
              onClick={() => setChartViewMode('progress')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                chartViewMode === 'progress'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              Progres Pilar (%)
            </button>
            <button
              onClick={() => setChartViewMode('status-breakdown')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                chartViewMode === 'status-breakdown'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              Komposisi Status
            </button>
            <button
              onClick={() => setChartViewMode('facilitator-load')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                chartViewMode === 'facilitator-load'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              Beban Fasilitator
            </button>
          </div>
        </div>

        {/* Chart Rendering Area */}
        <div className="h-80 sm:h-96 w-full pt-2">
          {chartViewMode === 'progress' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={progressChartData}
                margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                barSize={48}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE1" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#2C3333', fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: '#DCD7C9' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: '#7F8D8D', fontSize: 11 }}
                  axisLine={{ stroke: '#DCD7C9' }}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#FAF8F2' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 rounded-xl border border-[#DCD7C9] shadow-md text-xs space-y-1.5">
                          <p className="font-bold text-[#2C3333] border-b border-[#DCD7C9] pb-1 flex items-center justify-between gap-3">
                            <span>Pilar {data.name}</span>
                            <span className="text-[#5A7D6F] font-black">{data.progres}%</span>
                          </p>
                          <p className="text-[#596565]">
                            Total Inisiatif: <strong>{data.totalInisiatif} Program</strong>
                          </p>
                          <p className="text-[#385046]">
                            Selesai Kaffah: <strong>{data.selesai}</strong> | Berjalan: <strong>{data.berjalan}</strong>
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <ReferenceLine y={80} stroke="#5A7D6F" strokeDasharray="4 4" label={{ value: 'Target 80%', fill: '#5A7D6F', fontSize: 10, position: 'right' }} />
                <Bar dataKey="progres" radius={[8, 8, 0, 0]}>
                  {progressChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                  <LabelList dataKey="progres" position="top" formatter={(val: any) => `${val}%`} fill="#2C3333" fontSize={11} fontWeight={700} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}

          {chartViewMode === 'status-breakdown' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusBreakdownChartData}
                margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                barSize={36}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE1" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#2C3333', fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: '#DCD7C9' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#7F8D8D', fontSize: 11 }}
                  axisLine={{ stroke: '#DCD7C9' }}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#FAF8F2' }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 rounded-xl border border-[#DCD7C9] shadow-md text-xs space-y-1">
                          <p className="font-bold text-[#2C3333] border-b border-[#DCD7C9] pb-1">
                            Pilar {label}
                          </p>
                          {payload.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-3 text-[11px]">
                              <span style={{ color: item.color }} className="font-medium">
                                {item.name}:
                              </span>
                              <span className="font-bold text-[#2C3333]">{item.value} inisiatif</span>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }}
                  iconType="circle"
                />
                <Bar dataKey="Selesai Kaffah" stackId="a" fill="#5A7D6F" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Sedang Berjalan" stackId="a" fill="#A27B5C" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Menunggu Verifikasi" stackId="a" fill="#3F4E4F" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Belum / Tertunda" stackId="a" fill="#DCD7C9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}

          {chartViewMode === 'facilitator-load' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={facilitatorLoadChartData}
                margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                barSize={32}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE1" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#2C3333', fontSize: 11, fontWeight: 600 }}
                  axisLine={{ stroke: '#DCD7C9' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#7F8D8D', fontSize: 11 }}
                  axisLine={{ stroke: '#DCD7C9' }}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#FAF8F2' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 rounded-xl border border-[#DCD7C9] shadow-md text-xs space-y-1.5">
                          <p className="font-bold text-[#2C3333] border-b border-[#DCD7C9] pb-1">
                            {data.fullName}
                          </p>
                          <p className="text-[#596565]">
                            Total: <strong>{data.total} Inisiatif</strong> (Rata-rata {data.avgProgress}%)
                          </p>
                          <p className="text-[#385046]">
                            Selesai: <strong>{data['Selesai Kaffah']}</strong> | Aktif: <strong>{data['Sedang Berjalan']}</strong>
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }}
                  iconType="circle"
                />
                <Bar dataKey="Selesai Kaffah" fill="#5A7D6F" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Sedang Berjalan" fill="#A27B5C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Menunggu Verifikasi" fill="#3F4E4F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Insight callout banner */}
        <div className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#5A7D6F]/15 text-[#5A7D6F] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[#2C3333] font-semibold">
                Pilar Terkuat: <strong>Pilar {topPerformingPillar?.pillar} ({topPerformingPillar?.avgProgress}%)</strong> | Perlu Akselerasi: <strong>Pilar {bottleneckPillar?.pillar} ({bottleneckPillar?.avgProgress}%)</strong>
              </p>
              <p className="text-[11px] text-[#596565]">
                Sebagian besar inisiatif pilar {bottleneckPillar?.pillar} sedang dalam tahap verifikasi akad syariah dan integrasi sistem.
              </p>
            </div>
          </div>

          {onNavigateToCommandCenter && bottleneckPillar && (
            <button
              onClick={() => onNavigateToCommandCenter(bottleneckPillar.pillar)}
              className="px-3 py-1.5 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-[11px] font-bold flex items-center gap-1 shrink-0 self-start sm:self-auto cursor-pointer"
            >
              Buka Command Center {bottleneckPillar.pillar} <ChevronRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Initiatives Matrix & Table Drill-down */}
      <div className="bg-white border border-[#DCD7C9] rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#2C3333] flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#5A7D6F]" />
              Matriks Inisiatif Terpantau ({filteredInitiatives.length})
            </h3>
            <p className="text-xs text-[#596565]">
              Klik pada baris atau tombol fasilitator untuk membuka detail aksi dan milestone lapangan.
            </p>
          </div>

          {/* Filter selectors */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Pillar Filter */}
            <div className="flex items-center gap-1.5 bg-[#FAF8F2] px-2.5 py-1.5 rounded-xl border border-[#DCD7C9] text-xs">
              <Filter className="w-3.5 h-3.5 text-[#7F8D8D]" />
              <span className="text-[#7F8D8D] text-[11px]">Pilar:</span>
              <select
                value={selectedPillarFilter}
                onChange={e => setSelectedPillarFilter(e.target.value)}
                className="bg-transparent font-bold text-[#2C3333] focus:outline-none cursor-pointer text-xs"
              >
                <option value="all">Semua Pilar</option>
                <option value="Berdakwah">Berdakwah</option>
                <option value="Bersyariah">Bersyariah</option>
                <option value="Berjamaah">Berjamaah</option>
                <option value="Bermuamalah">Bermuamalah</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5 bg-[#FAF8F2] px-2.5 py-1.5 rounded-xl border border-[#DCD7C9] text-xs">
              <span className="text-[#7F8D8D] text-[11px]">Status:</span>
              <select
                value={selectedStatusFilter}
                onChange={e => setSelectedStatusFilter(e.target.value)}
                className="bg-transparent font-bold text-[#2C3333] focus:outline-none cursor-pointer text-xs"
              >
                <option value="all">Semua Status</option>
                <option value="Sedang Berjalan">Sedang Berjalan</option>
                <option value="Selesai Kaffah">Selesai Kaffah</option>
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
              </select>
            </div>

            {/* Quick Spreadsheet Export for Table */}
            <ExportSpreadsheetButton
              initiatives={filteredInitiatives}
              currentPillarFilter={selectedPillarFilter}
              variant="compact"
              label="Ekspor Tabel"
            />
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FAF8F2] border-b border-[#DCD7C9] text-[#7F8D8D] font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">Inisiatif & Pilar</th>
                <th className="py-3 px-3">Target Entitas / Masjid</th>
                <th className="py-3 px-3">Fasilitator Penanggung Jawab</th>
                <th className="py-3 px-3">Target Waktu</th>
                <th className="py-3 px-3">Kemajuan</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCD7C9]/60">
              {filteredInitiatives.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#7F8D8D]">
                    Tidak ada inisiatif yang sesuai dengan filter yang dipilih.
                  </td>
                </tr>
              ) : (
                filteredInitiatives.map(init => {
                  const Icon = getPillarIcon(init.pillar);
                  const colorMeta = pillarColors[init.pillar];

                  return (
                    <tr
                      key={init.id}
                      className="hover:bg-[#FAF8F2]/60 transition-colors group"
                    >
                      {/* Title & Pillar */}
                      <td className="py-3 px-3 max-w-xs">
                        <div className="space-y-1">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold"
                            style={{
                              backgroundColor: `${colorMeta.primary}15`,
                              color: colorMeta.text
                            }}
                          >
                            <Icon className="w-3 h-3" />
                            {init.pillar}
                          </span>
                          <p className="font-bold text-[#2C3333] leading-snug line-clamp-2">
                            {init.title}
                          </p>
                        </div>
                      </td>

                      {/* Target Entity */}
                      <td className="py-3 px-3 text-[#596565] font-medium">
                        {init.targetEntity}
                      </td>

                      {/* Facilitator */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <div className="w-6 h-6 rounded-full bg-[#FAF8F2] border border-[#DCD7C9] flex items-center justify-center text-[10px] font-bold text-[#5A7D6F]">
                            {init.facilitatorName.split(' ')[0][0]}
                          </div>
                          <span className="font-semibold text-[#2C3333]">
                            {init.facilitatorName.split(',')[0]}
                          </span>
                        </div>
                      </td>

                      {/* Dates */}
                      <td className="py-3 px-3 text-[#7F8D8D] text-[11px] whitespace-nowrap">
                        <div>Mulai: {init.startDate}</div>
                        <div className="text-[#2C3333] font-medium">Target: {init.targetCompletionDate}</div>
                      </td>

                      {/* Progress bar */}
                      <td className="py-3 px-3 min-w-[120px]">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-[#2C3333]">{init.progressPercentage}%</span>
                            <span className="text-[10px] text-[#7F8D8D]">
                              {init.milestones.filter(m => m.completed).length}/{init.milestones.length}
                            </span>
                          </div>
                          <div className="w-full bg-[#EFECE1] h-1.5 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${init.progressPercentage}%`, backgroundColor: colorMeta.primary }}
                            ></div>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${getStatusBadgeClass(init.status)}`}>
                          {init.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        {onNavigateToFacilitatorDetail && (
                          <button
                            onClick={() => onNavigateToFacilitatorDetail(init.facilitatorId)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer transition-all"
                          >
                            <span>Detail</span>
                            <ArrowUpRight className="w-3 h-3 text-[#5A7D6F]" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
