import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Download,
  Globe2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  FacilitatorInitiative,
  MasjidPartner,
  Pillar4B,
  ShariaAuditItem,
  UmkmBinaan
} from '../types';
import {
  computeSdgMetrics,
  exportSdgsToCSV,
  getInitiativeSdgNumbers,
  loadSdgOverrides,
  saveSdgOverrides,
  SdgComputedMetric,
  SdgDimension,
  SdgTagOverrides
} from '../utils/sdgsMapping';

interface SdgsImpactHubProps {
  initiatives: FacilitatorInitiative[];
  masjidList: MasjidPartner[];
  umkmList: UmkmBinaan[];
  auditList: ShariaAuditItem[];
  onNavigate: (viewId: string) => void;
  onSelectFacilitator: (candidateId: string) => void;
}

const PILLARS: Pillar4B[] = ['Berdakwah', 'Bersyariah', 'Berjamaah', 'Bermuamalah'];

const DIMENSION_ORDER: SdgDimension[] = [
  'Masyarakat',
  'Ekonomi Berdaya',
  'Tata Kelola Syariah',
  'Kemitraan Umat'
];

interface CustomChartTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: { metric: SdgComputedMetric } }>;
}

const SdgChartTooltip: React.FC<CustomChartTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const m = payload[0].payload.metric;
  return (
    <div className="bg-[#FDFCF8] border border-[#DCD7C9] rounded-xl p-3 shadow-lg text-xs max-w-[240px]">
      <p className="font-bold text-[#2C3333] leading-snug">
        {m.goal.code} — {m.goal.title}
      </p>
      <p className="text-[11px] text-[#7F8D8D] mt-0.5">{m.goal.maqashid}</p>
      <div className="mt-2 pt-2 border-t border-[#DCD7C9] space-y-1 tabular-nums text-[11.5px]">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#596565]">Total Inisiatif</span>
          <span className="font-semibold text-[#2C3333]">{m.initiativeCount}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#596565]">Selesai Kaffah</span>
          <span className="font-semibold text-[#5A7D6F]">{m.completedCount}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#596565]">Progres Rata-rata</span>
          <span className="font-semibold text-[#2C3333]">{m.avgProgress}%</span>
        </div>
      </div>
    </div>
  );
};

export const SdgsImpactHub: React.FC<SdgsImpactHubProps> = ({
  initiatives,
  masjidList,
  umkmList,
  auditList,
  onNavigate,
  onSelectFacilitator
}) => {
  const [overrides, setOverrides] = useState<SdgTagOverrides>(() => loadSdgOverrides());
  const [pillarFilter, setPillarFilter] = useState<'all' | Pillar4B>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Tercapai Baik' | 'Perlu Penguatan'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'matrix'>('cards');
  const [selectedSdgNumber, setSelectedSdgNumber] = useState<number | null>(null);
  const [selectedInitToAdd, setSelectedInitToAdd] = useState<string>('');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    saveSdgOverrides(overrides);
  }, [overrides]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedSdgNumber !== null) {
        setSelectedSdgNumber(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSdgNumber]);

  const allMetrics = useMemo(
    () => computeSdgMetrics(initiatives, masjidList, umkmList, auditList, overrides),
    [initiatives, masjidList, umkmList, auditList, overrides]
  );

  const filteredMetrics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMetrics.filter((m) => {
      const matchesPillar =
        pillarFilter === 'all' ||
        m.goal.alignedPillars.includes(pillarFilter) ||
        m.pillarBreakdown[pillarFilter] > 0;

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'Tercapai Baik'
          ? m.status === 'Tercapai Baik'
          : m.status === 'Perlu Penguatan' || m.status === 'Berkembang');

      const matchesQuery =
        !q ||
        m.goal.code.toLowerCase().includes(q) ||
        m.goal.title.toLowerCase().includes(q) ||
        m.goal.englishTitle.toLowerCase().includes(q) ||
        m.goal.maqashid.toLowerCase().includes(q) ||
        m.initiatives.some((i) => i.title.toLowerCase().includes(q));

      return matchesPillar && matchesStatus && matchesQuery;
    });
  }, [allMetrics, pillarFilter, statusFilter, searchQuery]);

  const summary = useMemo(() => {
    const activeSdgs = allMetrics.filter((m) => m.initiativeCount > 0).length;
    const mappedInitiativeIds = new Set<string>();
    const completedMappedIds = new Set<string>();

    initiatives.forEach((init) => {
      const tags = getInitiativeSdgNumbers(init, overrides);
      if (tags.length > 0) {
        mappedInitiativeIds.add(init.id);
        if (init.status === 'Selesai Kaffah') {
          completedMappedIds.add(init.id);
        }
      }
    });

    const avgSdgProgress =
      activeSdgs > 0
        ? Math.round(
            allMetrics
              .filter((m) => m.initiativeCount > 0)
              .reduce((acc, m) => acc + m.avgProgress, 0) / activeSdgs
          )
        : 0;

    return {
      activeSdgs,
      totalCatalog: allMetrics.length,
      mappedCount: mappedInitiativeIds.size,
      totalInitiatives: initiatives.length,
      coveragePercent:
        initiatives.length > 0
          ? Math.round((mappedInitiativeIds.size / initiatives.length) * 100)
          : 0,
      avgSdgProgress,
      completedMappedCount: completedMappedIds.size
    };
  }, [allMetrics, initiatives, overrides]);

  const dimensionBreakdown = useMemo(() => {
    return DIMENSION_ORDER.map((dim) => {
      const items = allMetrics.filter((m) => m.goal.dimension === dim);
      const uniqueIds = new Set<string>();
      items.forEach((m) => m.initiatives.forEach((i) => uniqueIds.add(i.id)));
      const avg =
        items.length > 0
          ? Math.round(items.reduce((acc, m) => acc + m.avgProgress, 0) / items.length)
          : 0;
      return {
        dimension: dim,
        sdgCount: items.length,
        initiativeCount: uniqueIds.size,
        avgProgress: avg
      };
    });
  }, [allMetrics]);

  const chartData = useMemo(
    () =>
      filteredMetrics.map((m) => ({
        name: `SDG ${String(m.goal.number).padStart(2, '0')}`,
        total: m.initiativeCount,
        selesai: m.completedCount,
        color: m.goal.color,
        metric: m
      })),
    [filteredMetrics]
  );

  const selectedMetric = useMemo(
    () => allMetrics.find((m) => m.goal.number === selectedSdgNumber) || null,
    [allMetrics, selectedSdgNumber]
  );

  const availableInitiativesToAdd = useMemo(() => {
    if (!selectedMetric) return [];
    const existingIds = new Set(selectedMetric.initiatives.map((i) => i.id));
    return initiatives.filter((i) => !existingIds.has(i.id));
  }, [initiatives, selectedMetric]);

  const hasCustomOverrides = Object.keys(overrides).length > 0;

  const handleExportCsv = () => {
    exportSdgsToCSV(allMetrics);
    setExportNotice('Laporan SDGs berhasil diunduh dalam format CSV.');
    setTimeout(() => setExportNotice(null), 3200);
  };

  const handleAddInitiativeToSdg = (sdgNum: number, initiativeId: string) => {
    const targetInit = initiatives.find((i) => i.id === initiativeId);
    if (!targetInit) return;
    const currentTags = getInitiativeSdgNumbers(targetInit, overrides);
    if (currentTags.includes(sdgNum)) return;
    const nextTags = [...currentTags, sdgNum].sort((a, b) => a - b);
    setOverrides((prev) => ({
      ...prev,
      [initiativeId]: nextTags
    }));
    setSelectedInitToAdd('');
  };

  const handleRemoveInitiativeFromSdg = (sdgNum: number, initiativeId: string) => {
    const targetInit = initiatives.find((i) => i.id === initiativeId);
    if (!targetInit) return;
    const currentTags = getInitiativeSdgNumbers(targetInit, overrides);
    const nextTags = currentTags.filter((n) => n !== sdgNum);
    setOverrides((prev) => ({
      ...prev,
      [initiativeId]: nextTags
    }));
  };

  const handleResetOverrides = () => {
    setOverrides({});
    setExportNotice('Pemetaan SDGs dikembalikan ke pemetaan otomatis.');
    setTimeout(() => setExportNotice(null), 2800);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-[#DCD7C9] pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-[#5A7D6F] font-semibold">
            <Globe2 className="w-4 h-4" />
            <span>Keselarasan 4 Pilar Kaffah & Tujuan Pembangunan Berkelanjutan</span>
          </div>
          <h2 className="text-2xl font-bold text-[#2C3333] tracking-tight">
            Kontribusi SDGs & Dampak Umat
          </h2>
          <p className="text-sm text-[#596565] leading-relaxed">
            Pemetaan langsung seluruh inisiatif fasilitator, kemitraan masjid, audit syariah, dan
            UMKM binaan terhadap 10 prioritas SDGs PBB berbasis prinsip Maqashid Syariah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasCustomOverrides && (
            <button
              type="button"
              onClick={handleResetOverrides}
              className="px-3.5 py-2 rounded-lg bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-semibold text-[#596565] hover:text-[#2C3333] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Kembalikan seluruh tag SDGs ke pemetaan otomatis"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Pemetaan</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-lg bg-[#3F4E4F] hover:bg-[#2C3333] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor Laporan SDGs (CSV)</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="px-4 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#5A7D6F]/40 text-xs font-medium text-[#385046] flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <Check className="w-4 h-4 text-[#5A7D6F]" />
            {exportNotice}
          </span>
          <button
            type="button"
            onClick={() => setExportNotice(null)}
            className="text-[#596565] hover:text-[#2C3333] cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DCD7C9] rounded-xl p-5 space-y-1">
          <p className="text-xs text-[#596565] font-medium">SDGs Terintegrasi</p>
          <p className="text-2xl font-bold text-[#2C3333] tabular-nums">
            {summary.activeSdgs}
            <span className="text-sm font-normal text-[#7F8D8D]"> / {summary.totalCatalog} prioritas</span>
          </p>
          <p className="text-xs text-[#7F8D8D]">Aktif menerima kontribusi program</p>
        </div>

        <div className="bg-white border border-[#DCD7C9] rounded-xl p-5 space-y-1">
          <p className="text-xs text-[#596565] font-medium">Inisiatif Terpetakan</p>
          <p className="text-2xl font-bold text-[#2C3333] tabular-nums">
            {summary.mappedCount}
            <span className="text-sm font-normal text-[#7F8D8D]"> / {summary.totalInitiatives} program</span>
          </p>
          <p className="text-xs text-[#5A7D6F] tabular-nums">
            Cakupan pemetaan {summary.coveragePercent}%
          </p>
        </div>

        <div className="bg-white border border-[#DCD7C9] rounded-xl p-5 space-y-1">
          <p className="text-xs text-[#596565] font-medium">Rata-rata Progres SDGs</p>
          <p className="text-2xl font-bold text-[#2C3333] tabular-nums">
            {summary.avgSdgProgress}%
          </p>
          <p className="text-xs text-[#7F8D8D]">Berdasarkan capaian inisiatif aktif</p>
        </div>

        <div className="bg-white border border-[#DCD7C9] rounded-xl p-5 space-y-1">
          <p className="text-xs text-[#596565] font-medium">Inisiatif Selesai Kaffah</p>
          <p className="text-2xl font-bold text-[#5A7D6F] tabular-nums">
            {summary.completedMappedCount}
          </p>
          <p className="text-xs text-[#7F8D8D] tabular-nums">
            Dari {masjidList.length} masjid · {umkmList.length} UMKM binaan
          </p>
        </div>
      </div>

      {/* Analytics Row: Chart + Dimension Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 bg-white border border-[#DCD7C9] rounded-xl p-5 flex flex-col">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#2C3333]">
                Distribusi Inisiatif per SDG
              </h3>
              <p className="text-xs text-[#7F8D8D]">
                Total program terpetakan dibanding program berstatus Selesai Kaffah
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#596565]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#8F7D6B]" />
                Total Inisiatif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#5A7D6F]" />
                Selesai Kaffah
              </span>
            </div>
          </div>

          <div className="h-[270px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 4 }}
                  barGap={4}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE6DA" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#596565' }}
                    axisLine={{ stroke: '#DCD7C9' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#596565' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<SdgChartTooltip />} cursor={{ fill: '#FAF8F2' }} />
                  <Bar
                    dataKey="total"
                    name="Total Inisiatif"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={24}
                  >
                    {chartData.map((entry) => (
                      <Cell key={`cell-${entry.name}`} fill={entry.color} fillOpacity={0.82} />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="selesai"
                    name="Selesai Kaffah"
                    fill="#5A7D6F"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#7F8D8D]">
                Tidak ada data SDG yang sesuai dengan filter saat ini.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#DCD7C9] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#2C3333]">
              Capaian per Dimensi Dampak
            </h3>
            <p className="text-xs text-[#7F8D8D] mb-4">
              Pengelompokan 10 SDG ke dalam 4 fokus utama ABDICity
            </p>

            <div className="space-y-4">
              {dimensionBreakdown.map((item) => (
                <div key={item.dimension} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#2C3333]">
                      {item.dimension}
                    </span>
                    <span className="text-xs font-semibold text-[#3F4E4F] tabular-nums">
                      {item.avgProgress}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EFECE1] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#5A7D6F] transition-all duration-300"
                      style={{ width: `${item.avgProgress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#7F8D8D] tabular-nums">
                    {item.sdgCount} SDG · {item.initiativeCount} inisiatif unik terlibat
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-[#DCD7C9] text-[11px] text-[#596565]">
            Klik kartu SDG di bawah untuk melihat bukti program dan mengatur tag inisiatif.
          </div>
        </div>
      </div>

      {/* Filter & View Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {/* Pillar segmented control */}
          <div className="inline-flex items-center p-1 bg-[#EFECE1] rounded-lg overflow-x-auto max-w-full">
            {(['all', ...PILLARS] as const).map((pillar) => (
              <button
                key={pillar}
                type="button"
                onClick={() => setPillarFilter(pillar)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  pillarFilter === pillar
                    ? 'bg-white text-[#2C3333] shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333]'
                }`}
              >
                {pillar === 'all' ? 'Semua Pilar' : pillar}
              </button>
            ))}
          </div>

          {/* Status segmented control */}
          <div className="inline-flex items-center p-1 bg-[#EFECE1] rounded-lg">
            {(
              [
                { id: 'all', label: 'Semua Status' },
                { id: 'Tercapai Baik', label: 'Tercapai Baik' },
                { id: 'Perlu Penguatan', label: 'Perlu Penguatan' }
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === opt.id
                    ? 'bg-white text-[#2C3333] shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="w-3.5 h-3.5 text-[#7F8D8D] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari SDG atau inisiatif..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-white border border-[#DCD7C9] text-[#2C3333] placeholder-[#7F8D8D] focus:outline-none focus:border-[#5A7D6F]"
            />
          </div>

          <div className="inline-flex items-center p-1 bg-[#EFECE1] rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-[#2C3333] shadow-xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              Kartu SDGs
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'matrix'
                  ? 'bg-white text-[#2C3333] shadow-xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              Matriks 4B × SDGs
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Cards or Matrix */}
      {filteredMetrics.length === 0 ? (
        <div className="bg-white border border-[#DCD7C9] rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#2C3333]">
            Tidak ada target SDGs yang cocok dengan filter
          </p>
          <p className="text-xs text-[#7F8D8D]">
            Ubah kata kunci pencarian atau pilih filter pilar yang berbeda.
          </p>
          <button
            type="button"
            onClick={() => {
              setPillarFilter('all');
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-lg bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-semibold cursor-pointer"
          >
            Tampilkan Semua SDGs
          </button>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredMetrics.map((m) => (
            <button
              key={m.goal.number}
              type="button"
              onClick={() => {
                setSelectedSdgNumber(m.goal.number);
                setSelectedInitToAdd('');
              }}
              className="text-left bg-white border border-[#DCD7C9] hover:border-[#5A7D6F] rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer group"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-12 h-12 rounded-lg flex flex-col items-center justify-center shrink-0 text-white font-bold tabular-nums"
                    style={{ backgroundColor: m.goal.color }}
                  >
                    <span className="text-[9px] uppercase tracking-wider opacity-90">SDG</span>
                    <span className="text-lg leading-none">
                      {String(m.goal.number).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#2C3333] group-hover:text-[#385046] leading-snug">
                      {m.goal.title}
                    </h3>
                    <p className="text-[11.5px] text-[#7F8D8D] mt-0.5">
                      {m.goal.englishTitle} · {m.goal.dimension}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#596565] leading-relaxed line-clamp-2">
                  {m.goal.description}
                </p>

                <p className="text-[11px] text-[#7F8D8D]">
                  {m.goal.alignedPillars.join(', ')} · {m.goal.maqashid}
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#EAE6DA]">
                <div className="flex items-center justify-between text-[11.5px] tabular-nums">
                  <span
                    className={`font-semibold ${
                      m.status === 'Tercapai Baik'
                        ? 'text-[#385046]'
                        : m.status === 'Berkembang'
                        ? 'text-[#886447]'
                        : 'text-[#9C2F35]'
                    }`}
                  >
                    {m.status}
                  </span>
                  <span className="font-semibold text-[#2C3333]">{m.avgProgress}%</span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-[#EFECE1] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${m.avgProgress}%`,
                      backgroundColor: m.goal.color
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#596565] tabular-nums">
                  <span>
                    {m.initiativeCount} Inisiatif · {m.completedCount} Selesai
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[#5A7D6F] font-semibold">
                    Detail
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#DCD7C9] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-[#FAF8F2] border-b border-[#DCD7C9] text-[11px] font-semibold text-[#596565] uppercase tracking-wider">
                  <th className="py-3 px-4">Target SDGs</th>
                  <th className="py-3 px-3 text-right">Berdakwah</th>
                  <th className="py-3 px-3 text-right">Bersyariah</th>
                  <th className="py-3 px-3 text-right">Berjamaah</th>
                  <th className="py-3 px-3 text-right">Bermuamalah</th>
                  <th className="py-3 px-3 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Progres</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6DA] text-xs tabular-nums">
                {filteredMetrics.map((m) => (
                  <tr
                    key={m.goal.number}
                    onClick={() => {
                      setSelectedSdgNumber(m.goal.number);
                      setSelectedInitToAdd('');
                    }}
                    className="hover:bg-[#FAF8F2] transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="inline-flex items-center justify-center w-7 h-7 rounded text-[11px] font-bold text-white shrink-0"
                          style={{ backgroundColor: m.goal.color }}
                        >
                          {String(m.goal.number).padStart(2, '0')}
                        </span>
                        <div>
                          <p className="font-semibold text-[#2C3333]">{m.goal.title}</p>
                          <p className="text-[11px] text-[#7F8D8D]">{m.goal.maqashid}</p>
                        </div>
                      </div>
                    </td>
                    {PILLARS.map((p) => (
                      <td
                        key={p}
                        className={`py-3 px-3 text-right ${
                          m.pillarBreakdown[p] > 0
                            ? 'font-semibold text-[#2C3333]'
                            : 'text-[#B8B09E]'
                        }`}
                      >
                        {m.pillarBreakdown[p] > 0 ? m.pillarBreakdown[p] : '—'}
                      </td>
                    ))}
                    <td className="py-3 px-3 text-right font-bold text-[#2C3333]">
                      {m.initiativeCount}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#3F4E4F]">
                      {m.avgProgress}%
                    </td>
                    <td
                      className={`py-3 px-4 font-semibold ${
                        m.status === 'Tercapai Baik'
                          ? 'text-[#385046]'
                          : m.status === 'Berkembang'
                          ? 'text-[#886447]'
                          : 'text-[#9C2F35]'
                      }`}
                    >
                      {m.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SDG Detail Slide-Over Drawer */}
      {selectedMetric && (
        <>
          <div
            className="fixed inset-0 z-50 bg-[#2C3333]/35 backdrop-blur-[1px]"
            onClick={() => setSelectedSdgNumber(null)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={`Detail ${selectedMetric.goal.code} ${selectedMetric.goal.title}`}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-[#FDFCF8] border-l border-[#DCD7C9] shadow-2xl flex flex-col"
          >
            {/* Drawer Header */}
            <div
              className="p-5 text-white flex items-start justify-between gap-4 shrink-0"
              style={{ backgroundColor: selectedMetric.goal.color }}
            >
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider opacity-90">
                  {selectedMetric.goal.code} · {selectedMetric.goal.dimension}
                </p>
                <h3 className="text-lg font-bold leading-snug">
                  {selectedMetric.goal.title}
                </h3>
                <p className="text-xs opacity-90">{selectedMetric.goal.englishTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSdgNumber(null)}
                className="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shrink-0"
                aria-label="Tutup detail SDG"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Overview Stats */}
              <div className="space-y-2.5">
                <p className="text-xs text-[#2C3333] leading-relaxed">
                  {selectedMetric.goal.description}
                </p>
                <p className="text-xs text-[#596565]">
                  Maqashid: <strong className="text-[#2C3333]">{selectedMetric.goal.maqashid}</strong>
                  {' · '}
                  Pilar: <strong className="text-[#2C3333]">{selectedMetric.goal.alignedPillars.join(', ')}</strong>
                </p>
                <p className="text-xs text-[#596565]">
                  Indikator kunci: <span className="text-[#2C3333]">{selectedMetric.goal.keyIndicator}</span>
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 py-3 border-y border-[#DCD7C9] tabular-nums">
                <div>
                  <p className="text-[11px] text-[#7F8D8D]">Inisiatif</p>
                  <p className="text-lg font-bold text-[#2C3333]">
                    {selectedMetric.initiativeCount}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#7F8D8D]">Selesai</p>
                  <p className="text-lg font-bold text-[#5A7D6F]">
                    {selectedMetric.completedCount}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#7F8D8D]">Progres</p>
                  <p className="text-lg font-bold text-[#2C3333]">
                    {selectedMetric.avgProgress}%
                  </p>
                </div>
              </div>

              {/* Add Initiative Tag */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#2C3333]">
                  Tautkan Inisiatif ke {selectedMetric.goal.code}
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={selectedInitToAdd}
                    onChange={(e) => setSelectedInitToAdd(e.target.value)}
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white border border-[#DCD7C9] text-xs text-[#2C3333] focus:outline-none focus:border-[#5A7D6F]"
                  >
                    <option value="">
                      {availableInitiativesToAdd.length > 0
                        ? 'Pilih inisiatif untuk ditautkan...'
                        : 'Seluruh inisiatif sudah tertaut'}
                    </option>
                    {availableInitiativesToAdd.map((init) => (
                      <option key={init.id} value={init.id}>
                        [{init.pillar}] {init.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedInitToAdd}
                    onClick={() =>
                      handleAddInitiativeToSdg(selectedMetric.goal.number, selectedInitToAdd)
                    }
                    className="px-3.5 py-2 rounded-lg bg-[#5A7D6F] hover:bg-[#48665A] disabled:bg-[#DCD7C9] text-white disabled:text-[#7F8D8D] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tautkan</span>
                  </button>
                </div>
              </div>

              {/* Mapped Initiatives List */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-[#2C3333] uppercase tracking-wider">
                  Inisiatif Berkontribusi ({selectedMetric.initiatives.length})
                </h4>

                {selectedMetric.initiatives.length === 0 ? (
                  <p className="text-xs text-[#7F8D8D] bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl p-4">
                    Belum ada inisiatif yang ditautkan ke target ini. Pilih inisiatif di atas
                    untuk mulai melacak dampaknya.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAE6DA] border-y border-[#DCD7C9]">
                    {selectedMetric.initiatives.map((init) => (
                      <div key={init.id} className="py-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#2C3333] leading-snug">
                              {init.title}
                            </p>
                            <p className="text-[11px] text-[#7F8D8D] mt-0.5 tabular-nums">
                              {init.pillar} · {init.status} · {init.progressPercentage}%
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveInitiativeFromSdg(selectedMetric.goal.number, init.id)
                            }
                            className="p-1.5 rounded-lg text-[#7F8D8D] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                            title="Lepaskan tautan dari SDG ini"
                            aria-label={`Lepaskan ${init.title} dari ${selectedMetric.goal.code}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="h-1.5 w-full rounded-full bg-[#EFECE1] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#5A7D6F]"
                            style={{ width: `${init.progressPercentage}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#596565]">
                            {init.impactMetric.label}:{' '}
                            <strong className="text-[#2C3333]">{init.impactMetric.value}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectFacilitator(init.facilitatorId);
                              setSelectedSdgNumber(null);
                            }}
                            className="text-[#5A7D6F] hover:text-[#385046] font-semibold inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <span>{init.facilitatorName.split(',')[0]}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Supporting Ecosystem Proof */}
              <div className="text-xs text-[#596565] bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl p-4 space-y-1.5 tabular-nums">
                <p className="font-semibold text-[#2C3333]">Dukungan Ekosistem Terkait</p>
                <p>
                  {selectedMetric.relatedMasjidCount} Masjid mitra ·{' '}
                  {selectedMetric.relatedUmkmCount} UMKM binaan ·{' '}
                  {selectedMetric.relatedAuditCount} Audit syariah terkait
                </p>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 bg-[#FAF8F2] border-t border-[#DCD7C9] flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const primaryPillar = selectedMetric.goal.alignedPillars[0];
                  onNavigate(`pillar-${primaryPillar.toLowerCase()}`);
                  setSelectedSdgNumber(null);
                }}
                className="px-4 py-2 rounded-lg bg-[#3F4E4F] hover:bg-[#2C3333] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Buka Pilar {selectedMetric.goal.alignedPillars[0]}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedSdgNumber(null)}
                className="px-4 py-2 rounded-lg bg-white hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                Tutup
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
  );
};
