import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Users, 
  Building2, 
  Store, 
  ShieldCheck, 
  BookOpen, 
  ArrowUpRight, 
  TrendingUp, 
  Zap, 
  CheckCircle2, 
  Calendar, 
  Sparkles, 
  Award, 
  ChevronRight, 
  ChevronDown,
  Layers, 
  BarChart3,
  Target,
  Flag,
  AlertCircle,
  AlertTriangle,
  AlertOctagon,
  Clock,
  Filter,
  Check,
  FileText,
  Download,
  FileSpreadsheet
} from 'lucide-react';
import { 
  CandidateApplication, 
  Pillar4B, 
  MasjidPartner, 
  UmkmBinaan, 
  ShariaAuditItem, 
  DakwahItem,
  FacilitatorInitiative
} from '../types';
import { PdfReportModal } from './PdfReportModal';
import { TopFacilitatorsLeaderboard } from './TopFacilitatorsLeaderboard';
import { InitiativesHistoricalTrendChart } from './InitiativesHistoricalTrendChart';
import { PillarPerformanceRadarChart } from './PillarPerformanceRadarChart';
import { PillarHealthWarningSystem } from './PillarHealthWarningSystem';
import { evaluatePillarHealth, getPillarHealthBadgeStyles } from '../utils/pillarHealth';
import {
  exportAnalyticsOverviewToCSV,
  exportInitiativesToSpreadsheet,
  exportOfflineAuditToCSV
} from '../utils/exportSpreadsheet';
import { QuickActionsFloatingMenu } from './QuickActionsFloatingMenu';

interface AnalyticsOverviewProps {
  candidates: CandidateApplication[];
  masjidList: MasjidPartner[];
  umkmList: UmkmBinaan[];
  auditList: ShariaAuditItem[];
  dakwahList: DakwahItem[];
  initiatives?: FacilitatorInitiative[];
  setInitiatives?: React.Dispatch<React.SetStateAction<FacilitatorInitiative[]>>;
  setAuditList?: React.Dispatch<React.SetStateAction<ShariaAuditItem[]>>;
  onAddInitiative?: (newInit: FacilitatorInitiative) => void;
  onAddAudit?: (newAudit: ShariaAuditItem) => void;
  onNavigate: (viewId: string) => void;
  onSelectFacilitator?: (candidateId: string) => void;
}

export const AnalyticsOverview: React.FC<AnalyticsOverviewProps> = ({
  candidates,
  masjidList,
  umkmList,
  auditList,
  dakwahList,
  initiatives = [],
  setInitiatives,
  setAuditList,
  onAddInitiative,
  onAddAudit,
  onNavigate,
  onSelectFacilitator
}) => {
  const [selectedPillarKpi, setSelectedPillarKpi] = useState<string>('all');
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);
  const [isCsvDropdownOpen, setIsCsvDropdownOpen] = useState<boolean>(false);
  const [downloadSuccessToast, setDownloadSuccessToast] = useState<string | null>(null);
  const csvDropdownRef = useRef<HTMLDivElement>(null);
  const kpiSectionRef = useRef<HTMLDivElement>(null);

  const handleAddInitiative = (newInit: FacilitatorInitiative) => {
    if (onAddInitiative) {
      onAddInitiative(newInit);
    } else if (setInitiatives) {
      setInitiatives(prev => [newInit, ...prev]);
    }
  };

  const handleAddAudit = (newAudit: ShariaAuditItem) => {
    if (onAddAudit) {
      onAddAudit(newAudit);
    } else if (setAuditList) {
      setAuditList(prev => [newAudit, ...prev]);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (csvDropdownRef.current && !csvDropdownRef.current.contains(event.target as Node)) {
        setIsCsvDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalJamaah = masjidList.reduce((acc, m) => acc + m.totalJamaah, 0);
  const totalOmzetUmkm = umkmList.reduce((acc, u) => acc + u.monthlyRevenue, 0);
  const certifiedCount = candidates.filter(c => c.status === 'Sertifikasi' || c.status === 'Penempatan Wilayah').length;
  const activeFacilitatorsCount = candidates.filter(c => c.status === 'Penempatan Wilayah' || c.status === 'Sertifikasi' || c.status === 'Wawancara').length || candidates.length;

  // Actual counts of initiatives per pillar
  const initDakwahCount = initiatives.filter(i => i.pillar === 'Berdakwah').length;
  const initSyariahCount = initiatives.filter(i => i.pillar === 'Bersyariah').length;
  const initBerjamaahCount = initiatives.filter(i => i.pillar === 'Berjamaah').length;
  const initMuamalahCount = initiatives.filter(i => i.pillar === 'Bermuamalah').length;
  const totalInitiativesCount = initiatives.length;

  // Evaluate real-time Pillar Health diagnostics (initiatives & audits sufficiency)
  const pillarHealthDiagnostics = useMemo(
    () =>
      evaluatePillarHealth({
        initiatives,
        auditList,
        dakwahList,
        masjidList,
        umkmList
      }),
    [initiatives, auditList, dakwahList, masjidList, umkmList]
  );

  const handleFocusPillarKpi = (pillar: Pillar4B) => {
    setSelectedPillarKpi(pillar);
    kpiSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Initiatives completion rate calculations
  const completedInitiativesCount = initiatives.filter(i => i.status === 'Selesai Kaffah').length;
  const completionRate = totalInitiativesCount > 0 
    ? Math.round((completedInitiativesCount / totalInitiativesCount) * 100) 
    : 0;
  const avgInitiativesProgress = totalInitiativesCount > 0
    ? Math.round(initiatives.reduce((acc, curr) => acc + curr.progressPercentage, 0) / totalInitiativesCount)
    : 0;

  // Pillar 4B Targets Definition & Actuals Comparison
  const pillarKpiData: Record<Pillar4B, {
    pillar: Pillar4B;
    tagline: string;
    description: string;
    icon: any;
    themeColor: string;
    accentBg: string;
    borderClass: string;
    textColor: string;
    badgeBg: string;
    overallScore: number;
    kpis: {
      id: string;
      label: string;
      description: string;
      currentValue: number;
      targetValue: number;
      unit: string;
      displayCurrent?: string;
      displayTarget?: string;
      benchmarkPct: number;
    }[];
  }> = {
    Berdakwah: {
      pillar: 'Berdakwah',
      tagline: 'Literasi Fiqih & Syiar Kaffah Tematik',
      description: 'Penyebaran modul kurikulum, kajian fiqih muamalah kontemporer, dan khutbah tematik.',
      icon: BookOpen,
      themeColor: '#5A7D6F',
      accentBg: '#FAF8F2',
      borderClass: 'border-[#5A7D6F]',
      textColor: '#385046',
      badgeBg: 'bg-[#5A7D6F]/15 text-[#385046]',
      overallScore: 71.4,
      kpis: [
        {
          id: 'kpi-dakwah-init',
          label: 'Target Inisiatif Lapangan',
          description: 'Program dakwah berbasis kebutuhan umat',
          currentValue: initDakwahCount,
          targetValue: 5,
          unit: 'Inisiatif',
          benchmarkPct: Math.min(100, Math.round((initDakwahCount / 5) * 100))
        },
        {
          id: 'kpi-dakwah-modul',
          label: 'Kurikulum & Materi Tersertifikasi',
          description: 'Modul kajian tematik terbit di platform',
          currentValue: dakwahList.length || 4,
          targetValue: 6,
          unit: 'Modul',
          benchmarkPct: Math.min(100, Math.round(((dakwahList.length || 4) / 6) * 100))
        },
        {
          id: 'kpi-dakwah-jamaah',
          label: 'Jangkauan Jamaah Binaan Dakwah',
          description: 'Jamaah aktif mengikuti kajian rutin',
          currentValue: 3850,
          targetValue: 5000,
          unit: 'Jamaah',
          displayCurrent: '3.850',
          displayTarget: '5.000',
          benchmarkPct: 77
        },
        {
          id: 'kpi-dakwah-khutbah',
          label: 'Khutbah & Tabligh Terjadwal',
          description: 'Jadwal khutbah tematik masjid mitra',
          currentValue: 9,
          targetValue: 12,
          unit: 'Jadwal',
          benchmarkPct: 75
        }
      ]
    },
    Bersyariah: {
      pillar: 'Bersyariah',
      tagline: 'Audit Akad, Sertifikasi Halal & Kepatuhan Bebas Riba',
      description: 'Standardisasi tata kelola transaksi DSN-MUI, verifikasi supply chain halal, dan akad syar’i.',
      icon: ShieldCheck,
      themeColor: '#3F4E4F',
      accentBg: '#FAF8F2',
      borderClass: 'border-[#3F4E4F]',
      textColor: '#2C3333',
      badgeBg: 'bg-[#3F4E4F]/15 text-[#2C3333]',
      overallScore: 72.8,
      kpis: [
        {
          id: 'kpi-syariah-init',
          label: 'Target Inisiatif Kepatuhan Syariah',
          description: 'Standardisasi & supervisi tata kelola',
          currentValue: initSyariahCount,
          targetValue: 5,
          unit: 'Inisiatif',
          benchmarkPct: Math.min(100, Math.round((initSyariahCount / 5) * 100))
        },
        {
          id: 'kpi-syariah-audit',
          label: 'Skema Transaksi Terverifikasi DSN',
          description: 'Audit SOP akad murabahah, ijarah & mudharabah',
          currentValue: auditList.length || 4,
          targetValue: 6,
          unit: 'Skema Akad',
          benchmarkPct: Math.min(100, Math.round(((auditList.length || 4) / 6) * 100))
        },
        {
          id: 'kpi-syariah-certified',
          label: 'Fasilitator Lulus Sertifikasi Syariah',
          description: 'Fasilitator siap supervisi lapangan',
          currentValue: certifiedCount || 3,
          targetValue: 5,
          unit: 'Fasilitator',
          benchmarkPct: Math.min(100, Math.round(((certifiedCount || 3) / 5) * 100))
        },
        {
          id: 'kpi-syariah-index',
          label: 'Indeks Kepatuhan Bebas Riba & Gharar',
          description: 'Tingkat kepatuhan audit lapangan',
          currentValue: 96.4,
          targetValue: 95.0,
          unit: '% Kepatuhan',
          displayCurrent: '96.4%',
          displayTarget: '95.0%',
          benchmarkPct: 100
        }
      ]
    },
    Berjamaah: {
      pillar: 'Berjamaah',
      tagline: 'Kemitraan Masjid & Mobilisasi Komunitas Jamaah',
      description: 'Integrasi DKM, otomasi pencatatan kas masjid, dan pemberdayaan jejaring shaf jamaah.',
      icon: Building2,
      themeColor: '#8F7D6B',
      accentBg: '#FAF8F2',
      borderClass: 'border-[#8F7D6B]',
      textColor: '#5A4E41',
      badgeBg: 'bg-[#8F7D6B]/15 text-[#5A4E41]',
      overallScore: 68.3,
      kpis: [
        {
          id: 'kpi-berjamaah-init',
          label: 'Target Inisiatif Berjamaah',
          description: 'Mobilisasi kegiatan & tata kelola DKM',
          currentValue: initBerjamaahCount,
          targetValue: 5,
          unit: 'Inisiatif',
          benchmarkPct: Math.min(100, Math.round((initBerjamaahCount / 5) * 100))
        },
        {
          id: 'kpi-berjamaah-masjid',
          label: 'Kemitraan Masjid Binaan (Partnership)',
          description: 'Masjid percontohan ekosistem ABDICity',
          currentValue: masjidList.length || 4,
          targetValue: 6,
          unit: 'Masjid',
          benchmarkPct: Math.min(100, Math.round(((masjidList.length || 4) / 6) * 100))
        },
        {
          id: 'kpi-berjamaah-jamaah',
          label: 'Total Jamaah Terintegrasi Platform',
          description: 'Basis data jamaah aktif terhubung DKM',
          currentValue: totalJamaah || 7650,
          targetValue: 10000,
          unit: 'Jamaah',
          displayCurrent: `${(totalJamaah || 7650).toLocaleString()}`,
          displayTarget: '10.000',
          benchmarkPct: Math.min(100, Math.round(((totalJamaah || 7650) / 10000) * 100))
        },
        {
          id: 'kpi-berjamaah-digital',
          label: 'Digitalisasi Kas & Broadcast Jadwal',
          description: 'Masjid dengan transparansi kas digital',
          currentValue: masjidList.length || 4,
          targetValue: 6,
          unit: 'Masjid Otomasi',
          benchmarkPct: Math.min(100, Math.round(((masjidList.length || 4) / 6) * 100))
        }
      ]
    },
    Bermuamalah: {
      pillar: 'Bermuamalah',
      tagline: 'Pemberdayaan UMKM Halal & Sirkulasi Ekonomi Syariah',
      description: 'Akselerasi omzet UMKM binaan, fasilitasi Qardhul Hasan tanpa riba, dan pasar halal bersama.',
      icon: Store,
      themeColor: '#A27B5C',
      accentBg: '#FAF8F2',
      borderClass: 'border-[#A27B5C]',
      textColor: '#886447',
      badgeBg: 'bg-[#A27B5C]/15 text-[#886447]',
      overallScore: 69.8,
      kpis: [
        {
          id: 'kpi-muamalah-init',
          label: 'Target Inisiatif Pemberdayaan UMKM',
          description: 'Program inkubasi & digitalisasi usaha',
          currentValue: initMuamalahCount,
          targetValue: 5,
          unit: 'Inisiatif',
          benchmarkPct: Math.min(100, Math.round((initMuamalahCount / 5) * 100))
        },
        {
          id: 'kpi-muamalah-umkm',
          label: 'UMKM Halal Binaan (Partnership)',
          description: 'Usaha mikro jamaah tersertifikasi',
          currentValue: umkmList.length || 5,
          targetValue: 8,
          unit: 'UMKM',
          benchmarkPct: Math.min(100, Math.round(((umkmList.length || 5) / 8) * 100))
        },
        {
          id: 'kpi-muamalah-omzet',
          label: 'Target Omzet Agregat UMKM Binaan',
          description: 'Sirkulasi transaksi bulanan jamaah',
          currentValue: (totalOmzetUmkm / 1000000) || 112.5,
          targetValue: 150.0,
          unit: 'Juta/bln',
          displayCurrent: `Rp ${(totalOmzetUmkm / 1000000).toFixed(1)} Jt`,
          displayTarget: 'Rp 150.0 Jt',
          benchmarkPct: Math.min(100, Math.round((((totalOmzetUmkm / 1000000) || 112.5) / 150.0) * 100))
        },
        {
          id: 'kpi-muamalah-qardh',
          label: 'Penyaluran Qardhul Hasan Bebas Bunga',
          description: 'Permodalan syariah bergulir non-riba',
          currentValue: 38.5,
          targetValue: 50.0,
          unit: 'Juta',
          displayCurrent: 'Rp 38.5 Jt',
          displayTarget: 'Rp 50.0 Jt',
          benchmarkPct: 77
        }
      ]
    }
  };

  // Helper status color indicator
  const getKpiStatus = (pct: number) => {
    if (pct >= 100) {
      return { label: 'Tercapai', badgeClass: 'bg-[#5A7D6F] text-white', icon: CheckCircle2 };
    }
    if (pct >= 70) {
      return { label: 'On Track', badgeClass: 'bg-[#5A7D6F]/15 text-[#385046] border border-[#5A7D6F]/30', icon: TrendingUp };
    }
    return { label: 'Akselerasi', badgeClass: 'bg-[#A27B5C]/15 text-[#886447] border border-[#A27B5C]/30', icon: AlertCircle };
  };

  // Download CSV Handler
  const handleDownloadCSV = (mode: 'full' | 'initiatives-all' | Pillar4B) => {
    setIsCsvDropdownOpen(false);
    if (mode === 'full') {
      const formattedPillarData: any = {};
      (Object.keys(pillarKpiData) as Pillar4B[]).forEach(pKey => {
        formattedPillarData[pKey] = {
          pillar: pillarKpiData[pKey].pillar,
          tagline: pillarKpiData[pKey].tagline,
          description: pillarKpiData[pKey].description,
          overallScore: pillarKpiData[pKey].overallScore,
          kpis: pillarKpiData[pKey].kpis.map(k => ({
            id: k.id,
            label: k.label,
            description: k.description,
            target: k.targetValue,
            actual: k.currentValue,
            unit: k.unit,
            status: k.benchmarkPct >= 100 ? 'achieved' : k.benchmarkPct >= 70 ? 'on-track' : 'needs-attention'
          }))
        };
      });

      exportAnalyticsOverviewToCSV({
        summaryKpis: {
          activeFacilitators: activeFacilitatorsCount,
          certifiedFacilitators: certifiedCount,
          masjidPartners: masjidList.length,
          totalJamaah,
          activeUmkm: umkmList.length,
          totalOmzetUmkm,
          completionRate,
          completedInitiativesCount,
          totalInitiativesCount,
          avgInitiativesProgress,
          syariahComplianceRate: '96.4%'
        },
        pillarKpiData: formattedPillarData,
        initiatives
      });
      setDownloadSuccessToast('File CSV Ringkasan KPI & Inisiatif Ekosistem 4B berhasil diunduh!');
    } else if (mode === 'initiatives-all') {
      exportInitiativesToSpreadsheet(initiatives, 'all');
      setDownloadSuccessToast(`File CSV ${initiatives.length} Inisiatif 4B Kaffah berhasil diunduh!`);
    } else {
      exportInitiativesToSpreadsheet(initiatives, mode);
      setDownloadSuccessToast(`File CSV Inisiatif Pilar ${mode} berhasil diunduh!`);
    }

    setTimeout(() => {
      setDownloadSuccessToast(null);
    }, 4500);
  };

  // Dedicated Direct Offline Audit CSV Export Handler
  const handleDirectOfflineAuditCSV = () => {
    setIsCsvDropdownOpen(false);
    const formattedPillarData: any = {};
    (Object.keys(pillarKpiData) as Pillar4B[]).forEach(pKey => {
      formattedPillarData[pKey] = {
        pillar: pillarKpiData[pKey].pillar,
        tagline: pillarKpiData[pKey].tagline,
        description: pillarKpiData[pKey].description,
        overallScore: pillarKpiData[pKey].overallScore,
        kpis: pillarKpiData[pKey].kpis.map(k => ({
          id: k.id,
          label: k.label,
          description: k.description,
          target: k.targetValue,
          actual: k.currentValue,
          unit: k.unit,
          status: k.benchmarkPct >= 100 ? 'achieved' : k.benchmarkPct >= 70 ? 'on-track' : 'needs-attention'
        }))
      };
    });

    exportOfflineAuditToCSV({
      summaryKpis: {
        activeFacilitators: activeFacilitatorsCount,
        certifiedFacilitators: certifiedCount,
        masjidPartners: masjidList.length,
        totalJamaah,
        activeUmkm: umkmList.length,
        totalOmzetUmkm,
        completionRate,
        completedInitiativesCount,
        totalInitiativesCount,
        avgInitiativesProgress,
        syariahComplianceRate: '96.4%'
      },
      pillarHealthDiagnostics,
      pillarKpiData: formattedPillarData,
      initiatives,
      auditList
    });

    setDownloadSuccessToast(
      `File CSV Audit Offline (${initiatives.length} Inisiatif, 4 Pilar & ${auditList.length} Audit Syariah) berhasil diunduh!`
    );
    setTimeout(() => {
      setDownloadSuccessToast(null);
    }, 4500);
  };

  return (
    <div className="space-y-7">
      {/* Toast Download Notification */}
      {downloadSuccessToast && (
        <div className="bg-[#2C3333] text-white border border-[#5A7D6F] px-4 py-3 rounded-2xl shadow-xl flex items-center justify-between animate-in fade-in slide-in-from-top-3">
          <div className="flex items-center gap-3 text-xs font-bold">
            <div className="w-6 h-6 rounded-full bg-[#5A7D6F] text-white flex items-center justify-center">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span>{downloadSuccessToast}</span>
          </div>
          <button
            onClick={() => setDownloadSuccessToast(null)}
            className="text-[#DCD7C9] hover:text-white text-xs font-bold px-2 py-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            ✕ Tutup
          </button>
        </div>
      )}

      {/* Hero Welcome Banner */}
      <div className="bg-[#3F4E4F] text-white border border-[#2C3333] rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5A7D6F] text-white text-xs font-bold border border-[#48665A]">
            <Sparkles className="w-3.5 h-3.5 text-[#F3EAE1]" />
            Platform Cerdas Berdaya Islamicity Facilitator Hub
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Menggerakkan Ekosistem ABDICity Berbasis Pilar 4B Kaffah
          </h1>
          <p className="text-xs sm:text-sm text-[#DCD7C9] leading-relaxed">
            Pusat rekrutmen, asesmen cerdas, dan orkestrasi para Islamicity Facilitator untuk mengintegrasikan <strong>Berdakwah</strong>, <strong>Bersyariah</strong>, <strong>Berjamaah</strong>, dan <strong>Bermuamalah</strong> di tengah umat.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            {/* Download CSV Split Button with Dropdown */}
            <div className="relative inline-block" ref={csvDropdownRef}>
              <div className="inline-flex rounded-xl shadow-xs overflow-hidden border border-[#5A7D6F]/40">
                <button
                  onClick={() => handleDownloadCSV('full')}
                  className="px-4 py-2.5 bg-[#2C3333] hover:bg-[#1E2323] text-white font-bold text-xs flex items-center gap-2 transition-all cursor-pointer border-r border-[#3F4E4F]"
                  title="Unduh seluruh data analitik & inisiatif format CSV"
                >
                  <Download className="w-4 h-4 text-[#5A7D6F]" />
                  <span>Download CSV</span>
                </button>
                <button
                  onClick={() => setIsCsvDropdownOpen(!isCsvDropdownOpen)}
                  className="px-2.5 py-2.5 bg-[#2C3333] hover:bg-[#1E2323] text-white text-xs transition-all cursor-pointer flex items-center justify-center"
                  title="Pilihan Opsi Ekspor CSV"
                >
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isCsvDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {isCsvDropdownOpen && (
                <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-white border border-[#DCD7C9] shadow-2xl z-50 p-2.5 space-y-1.5 animate-in fade-in zoom-in-95 text-[#2C3333]">
                  <div className="px-3 py-2 border-b border-[#DCD7C9] space-y-0.5">
                    <p className="text-xs font-bold text-[#2C3333] flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-[#5A7D6F]" />
                      Opsi Ekspor Spreadsheet (CSV)
                    </p>
                    <p className="text-[10px] text-[#7F8D8D]">
                      Format UTF-8 BOM kompatibel dengan Microsoft Excel & Google Sheets.
                    </p>
                  </div>

                  {/* Primary Option: Full Dashboard */}
                  <button
                    onClick={() => handleDownloadCSV('full')}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#FAF8F2] text-xs flex items-center justify-between text-[#2C3333] font-semibold transition-colors cursor-pointer group bg-[#FAF8F2]/60 border border-[#DCD7C9]/60"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#5A7D6F] text-white flex items-center justify-center font-bold text-[10px]">
                        <Download className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <p className="font-bold text-[#2C3333] group-hover:text-[#5A7D6F] transition-colors">
                          Laporan Lengkap Dashboard
                        </p>
                        <p className="text-[10px] text-[#7F8D8D]">
                          Ringkasan KPI + Target 4B + {initiatives.length} Inisiatif
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#5A7D6F]" />
                  </button>

                  {/* Option: Initiatives Only */}
                  <button
                    onClick={() => handleDownloadCSV('initiatives-all')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FAF8F2] text-xs flex items-center justify-between text-[#2C3333] font-medium transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#FAF8F2] border border-[#DCD7C9] text-[#5A7D6F] flex items-center justify-center font-bold text-[10px]">
                        4B
                      </div>
                      <div>
                        <p className="font-semibold text-[#2C3333]">Data Seluruh Inisiatif Lapangan</p>
                        <p className="text-[10px] text-[#7F8D8D]">{initiatives.length} program lengkap dengan milestone</p>
                      </div>
                    </div>
                    <Download className="w-3.5 h-3.5 text-[#7F8D8D]" />
                  </button>

                  {/* Individual Pillar Exports */}
                  <div className="pt-1 border-t border-[#DCD7C9]/60">
                    <span className="px-3 py-1 text-[10px] font-bold text-[#7F8D8D] uppercase tracking-wider block">
                      Unduh Spesifik Per Pilar
                    </span>
                    <div className="grid grid-cols-2 gap-1 pt-1">
                      <button
                        onClick={() => handleDownloadCSV('Berdakwah')}
                        className="px-2.5 py-1.5 rounded-lg hover:bg-[#FAF8F2] text-[11px] font-semibold text-[#2C3333] flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3 h-3 text-[#5A7D6F]" />
                        <span>Berdakwah</span>
                      </button>
                      <button
                        onClick={() => handleDownloadCSV('Bersyariah')}
                        className="px-2.5 py-1.5 rounded-lg hover:bg-[#FAF8F2] text-[11px] font-semibold text-[#2C3333] flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="w-3 h-3 text-[#3F4E4F]" />
                        <span>Bersyariah</span>
                      </button>
                      <button
                        onClick={() => handleDownloadCSV('Berjamaah')}
                        className="px-2.5 py-1.5 rounded-lg hover:bg-[#FAF8F2] text-[11px] font-semibold text-[#2C3333] flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Building2 className="w-3 h-3 text-[#8F7D6B]" />
                        <span>Berjamaah</span>
                      </button>
                      <button
                        onClick={() => handleDownloadCSV('Bermuamalah')}
                        className="px-2.5 py-1.5 rounded-lg hover:bg-[#FAF8F2] text-[11px] font-semibold text-[#2C3333] flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Store className="w-3 h-3 text-[#A27B5C]" />
                        <span>Bermuamalah</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Dedicated Direct Offline Audit CSV Export Button */}
            <button
              type="button"
              onClick={handleDirectOfflineAuditCSV}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAF8F2] text-[#2C3333] font-bold text-xs flex items-center gap-2 shadow-xs border border-[#DCD7C9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Ekspor langsung seluruh metrik performa 4 pilar, status inisiatif, dan audit syariah ke CSV untuk audit offline"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#5A7D6F]" />
              <span>Ekspor Audit Offline (CSV)</span>
            </button>

            <button
              onClick={() => setIsPdfModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#A27B5C] hover:bg-[#886447] text-white font-black text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              title="Cetak & Unduh Laporan PDF Stakeholder Review"
            >
              <FileText className="w-4 h-4 text-white" /> Cetak Laporan PDF Stakeholder
            </button>
            <button
              onClick={() => onNavigate('initiatives-dashboard')}
              className="px-5 py-2.5 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" /> Dasbor Grafik Inisiatif 4B
            </button>
            <button
              onClick={() => onNavigate('initiatives-calendar')}
              className="px-5 py-2.5 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] text-[#2C3333] font-bold text-xs flex items-center gap-2 transition-all border border-[#DCD7C9] cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-[#5A7D6F]" /> Jadwal & Kalender Inisiatif
            </button>
            <button
              onClick={() => onNavigate('recruitment')}
              className="px-5 py-2.5 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] text-[#2C3333] font-bold text-xs flex items-center gap-2 transition-all border border-[#DCD7C9] cursor-pointer"
            >
              <Users className="w-4 h-4 text-[#5A7D6F]" /> Rekrut & Asesmen Fasilitator
            </button>
            <button
              onClick={() => onNavigate('pillar-berdakwah')}
              className="px-5 py-2.5 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] text-[#2C3333] font-bold text-xs flex items-center gap-2 transition-all border border-[#DCD7C9] cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#5A7D6F]" /> Buka 4B Command Center
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Summary Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Active Facilitators */}
        <div 
          onClick={() => onNavigate('facilitator-detail')}
          className="bg-white border border-[#DCD7C9] hover:border-[#5A7D6F] rounded-2xl p-5 shadow-xs space-y-2 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#596565] font-semibold group-hover:text-[#5A7D6F] transition-colors">
              Active Facilitators
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#5A7D6F]/15 text-[#385046] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-[#2C3333]">{activeFacilitatorsCount}</span>
            <span className="text-[11px] text-[#5A7D6F] font-bold">({certifiedCount} Bersertifikat)</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <p className="text-[#7F8D8D]">3 klaster wilayah dakwah</p>
            <span className="text-[#5A7D6F] font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              Lihat Detail <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Card 2: Masjid Partners */}
        <div 
          onClick={() => onNavigate('pillar-berjamaah')}
          className="bg-white border border-[#DCD7C9] hover:border-[#8F7D6B] rounded-2xl p-5 shadow-xs space-y-2 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#596565] font-semibold group-hover:text-[#8F7D6B] transition-colors">
              Masjid Partners
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#8F7D6B]/15 text-[#5A4E41] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-[#2C3333]">{masjidList.length}</span>
            <span className="text-[11px] text-[#5A4E41] font-semibold">Masjid ({totalJamaah.toLocaleString()} Jamaah)</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <p className="text-[#7F8D8D]">Otomasi kas & kajian jamaah</p>
            <span className="text-[#8F7D6B] font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              Kemitraan <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Card 3: Active UMKM */}
        <div 
          onClick={() => onNavigate('pillar-bermuamalah')}
          className="bg-white border border-[#DCD7C9] hover:border-[#A27B5C] rounded-2xl p-5 shadow-xs space-y-2 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#596565] font-semibold group-hover:text-[#A27B5C] transition-colors">
              Active UMKM
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#A27B5C]/15 text-[#886447] flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-[#2C3333]">{umkmList.length}</span>
            <span className="text-[11px] text-[#886447] font-semibold">UMKM Binaan</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <p className="text-[#7F8D8D]">Omzet: Rp {(totalOmzetUmkm / 1000000).toFixed(1)} Jt/bln</p>
            <span className="text-[#A27B5C] font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              Kelola UMKM <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Card 4: Completion Rate */}
        <div 
          onClick={() => onNavigate('initiatives-dashboard')}
          className="bg-white border border-[#DCD7C9] hover:border-[#3F4E4F] rounded-2xl p-5 shadow-xs space-y-2 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#596565] font-semibold group-hover:text-[#3F4E4F] transition-colors">
              Completion Rate
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#5A7D6F]/15 text-[#385046] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-[#2C3333]">{completionRate}%</span>
            <span className="text-[11px] text-[#5A7D6F] font-bold">({completedInitiativesCount}/{totalInitiativesCount} Tuntas)</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <p className="text-[#7F8D8D]">Rata-rata progres: {avgInitiativesProgress}%</p>
            <span className="text-[#3F4E4F] font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              Lihat Dasbor <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PILLAR HEALTH WARNING SYSTEM (INITIATIVE & AUDIT DEFICIT ALERTS)          */}
      {/* ========================================================================= */}
      <PillarHealthWarningSystem
        diagnostics={pillarHealthDiagnostics}
        onNavigate={onNavigate}
        onFocusPillarKpi={handleFocusPillarKpi}
      />

      {/* ========================================================================= */}
      {/* PILLAR 4B PERFORMANCE RADAR (HIGH-LEVEL HEALTH CHECK)                    */}
      {/* ========================================================================= */}
      <PillarPerformanceRadarChart
        initiatives={initiatives}
        auditList={auditList}
        healthDiagnostics={pillarHealthDiagnostics}
        onNavigatePillar={onNavigate}
        onNavigateInitiatives={() => onNavigate('initiatives-dashboard')}
      />

      {/* ========================================================================= */}
      {/* 6-MONTH HISTORICAL TREND LINE CHART (COMMUNITY IMPACT INITIATIVES GROWTH) */}
      {/* ========================================================================= */}
      <InitiativesHistoricalTrendChart
        initiatives={initiatives}
        onNavigateToInitiatives={() => onNavigate('initiatives-dashboard')}
        onNavigateToCalendar={() => onNavigate('initiatives-calendar')}
      />

      {/* ========================================================================= */}
      {/* 4B PILLARS TARGET KPI PROGRESS BARS (GOALS VS ACTUALS VISUALIZATION) */}
      {/* ========================================================================= */}
      <div ref={kpiSectionRef} className="bg-white border border-[#DCD7C9] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[#DCD7C9] pb-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#5A7D6F]/15 text-[#5A7D6F] flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#2C3333] tracking-tight">
                Target Capaian & KPI 4 Pilar (Goals vs Actuals)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#596565] max-w-3xl">
              Visualisasi rasio pencapaian target operasional vs angka aktual lapangan untuk setiap pilar <strong>Berdakwah</strong>, <strong>Bersyariah</strong>, <strong>Berjamaah</strong>, dan <strong>Bermuamalah</strong>.
            </p>
          </div>

          {/* Quick Pillar Filter Chips, CSV & PDF Export */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleDownloadCSV(selectedPillarKpi === 'all' ? 'full' : (selectedPillarKpi as Pillar4B))}
              className="px-3.5 py-1.5 rounded-xl bg-[#2C3333] hover:bg-[#1E2323] text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer shrink-0"
              title={`Download CSV ${selectedPillarKpi === 'all' ? 'Lengkap' : `Pilar ${selectedPillarKpi}`}`}
            >
              <Download className="w-3.5 h-3.5 text-[#5A7D6F]" />
              <span>Download CSV</span>
            </button>

            <button
              onClick={() => setIsPdfModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer shrink-0"
              title="Generate Laporan PDF Capaian KPI 4 Pilar"
            >
              <FileText className="w-3.5 h-3.5 text-white" />
              <span>Generate PDF Report</span>
            </button>

            <div className="flex flex-wrap items-center gap-1.5 bg-[#FAF8F2] p-1.5 rounded-2xl border border-[#DCD7C9] shrink-0">
              <button
                onClick={() => setSelectedPillarKpi('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedPillarKpi === 'all'
                    ? 'bg-[#5A7D6F] text-white shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333]'
                }`}
              >
                Semua 4 Pilar
              </button>
              <button
                onClick={() => setSelectedPillarKpi('Berdakwah')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedPillarKpi === 'Berdakwah'
                    ? 'bg-[#5A7D6F] text-white shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333]'
                }`}
              >
                Berdakwah
              </button>
              <button
                onClick={() => setSelectedPillarKpi('Bersyariah')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedPillarKpi === 'Bersyariah'
                    ? 'bg-[#3F4E4F] text-white shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333]'
                }`}
              >
                Bersyariah
              </button>
              <button
                onClick={() => setSelectedPillarKpi('Berjamaah')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedPillarKpi === 'Berjamaah'
                    ? 'bg-[#8F7D6B] text-white shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333]'
                }`}
              >
                Berjamaah
              </button>
              <button
                onClick={() => setSelectedPillarKpi('Bermuamalah')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedPillarKpi === 'Bermuamalah'
                    ? 'bg-[#A27B5C] text-white shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333]'
                }`}
              >
                Bermuamalah
              </button>
            </div>
          </div>
        </div>

        {/* Global Key Targets Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FAF8F2] p-4 rounded-2xl border border-[#DCD7C9]">
          <div className="space-y-1">
            <span className="text-[10px] text-[#7F8D8D] font-bold uppercase tracking-wider block">
              Total Target Inisiatif 4B
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-[#2C3333]">{totalInitiativesCount}</span>
              <span className="text-xs text-[#596565]">/ 20 Program</span>
            </div>
            <div className="w-full bg-[#EFECE1] h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#5A7D6F] h-full rounded-full" 
                style={{ width: `${Math.min(100, Math.round((totalInitiativesCount / 20) * 100))}%` }}
              ></div>
            </div>
            <span className="text-[10px] font-bold text-[#5A7D6F]">
              {Math.min(100, Math.round((totalInitiativesCount / 20) * 100))}% Target Tahunan
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-[#7F8D8D] font-bold uppercase tracking-wider block">
              Kemitraan Masjid Binaan
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-[#2C3333]">{masjidList.length}</span>
              <span className="text-xs text-[#596565]">/ 6 Masjid</span>
            </div>
            <div className="w-full bg-[#EFECE1] h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#8F7D6B] h-full rounded-full" 
                style={{ width: `${Math.min(100, Math.round((masjidList.length / 6) * 100))}%` }}
              ></div>
            </div>
            <span className="text-[10px] font-bold text-[#8F7D6B]">
              {Math.min(100, Math.round((masjidList.length / 6) * 100))}% Target Kemitraan
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-[#7F8D8D] font-bold uppercase tracking-wider block">
              UMKM Halal Binaan
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-[#2C3333]">{umkmList.length}</span>
              <span className="text-xs text-[#596565]">/ 8 UMKM</span>
            </div>
            <div className="w-full bg-[#EFECE1] h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#A27B5C] h-full rounded-full" 
                style={{ width: `${Math.min(100, Math.round((umkmList.length / 8) * 100))}%` }}
              ></div>
            </div>
            <span className="text-[10px] font-bold text-[#A27B5C]">
              {Math.min(100, Math.round((umkmList.length / 8) * 100))}% Target Inkubasi
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-[#7F8D8D] font-bold uppercase tracking-wider block">
              Fasilitator Bersertifikat
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-[#2C3333]">{certifiedCount}</span>
              <span className="text-xs text-[#596565]">/ 5 Fasilitator</span>
            </div>
            <div className="w-full bg-[#EFECE1] h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#3F4E4F] h-full rounded-full" 
                style={{ width: `${Math.min(100, Math.round((certifiedCount / 5) * 100))}%` }}
              ></div>
            </div>
            <span className="text-[10px] font-bold text-[#3F4E4F]">
              {Math.min(100, Math.round((certifiedCount / 5) * 100))}% Siap Penempatan
            </span>
          </div>
        </div>

        {/* 4 Pillars KPI Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(Object.keys(pillarKpiData) as Pillar4B[])
            .filter(pillar => selectedPillarKpi === 'all' || selectedPillarKpi === pillar)
            .map(pillarKey => {
              const pData = pillarKpiData[pillarKey];
              const Icon = pData.icon;
              const healthInfo = pillarHealthDiagnostics.find(h => h.pillar === pillarKey);
              const healthStyles = healthInfo ? getPillarHealthBadgeStyles(healthInfo.severity) : null;
              const HealthIcon =
                healthInfo?.severity === 'critical'
                  ? AlertOctagon
                  : healthInfo?.severity === 'warning'
                  ? AlertTriangle
                  : CheckCircle2;

              return (
                <div
                  key={pillarKey}
                  className={`bg-[#FAF8F2] border rounded-3xl p-5 sm:p-6 shadow-2xs space-y-5 transition-all flex flex-col justify-between ${
                    healthStyles ? healthStyles.cardBorder : 'border-[#DCD7C9] hover:border-[#5A7D6F]'
                  }`}
                >
                  {/* Card Header */}
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-2xs"
                          style={{ backgroundColor: pData.themeColor }}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-black text-[#2C3333]">
                              Pilar {pData.pillar}
                            </h3>
                            {healthInfo && healthStyles && (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border whitespace-nowrap shrink-0 ${healthStyles.badge}`}
                              >
                                <HealthIcon className="w-3 h-3 shrink-0" />
                                <span>{healthInfo.badgeLabel}</span>
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#596565] font-medium">
                            {pData.tagline}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => onNavigate(`pillar-${pillarKey.toLowerCase()}`)}
                        className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#EFECE1] border border-[#DCD7C9] text-[11px] font-bold text-[#2C3333] flex items-center gap-1 transition-all cursor-pointer shrink-0"
                        title={`Buka Command Center ${pillarKey}`}
                      >
                        <span>Kelola</span>
                        <ChevronRight className="w-3 h-3 text-[#5A7D6F]" />
                      </button>
                    </div>

                    <p className="text-[11px] text-[#7F8D8D] leading-relaxed">
                      {pData.description}
                    </p>

                    {healthInfo && healthInfo.severity !== 'healthy' && healthInfo.reasons.length > 0 && (
                      <div
                        className={`rounded-xl border px-3 py-2 text-[11px] font-semibold flex items-start gap-2 ${
                          healthStyles?.badge || ''
                        }`}
                      >
                        <HealthIcon className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{healthInfo.reasons[0]}</span>
                      </div>
                    )}
                  </div>

                  {/* KPI Progress Bars List */}
                  <div className="space-y-4 pt-2 border-t border-[#DCD7C9]/80">
                    {pData.kpis.map(kpi => {
                      const statusMeta = getKpiStatus(kpi.benchmarkPct);
                      const StatusIcon = statusMeta.icon;

                      return (
                        <div key={kpi.id} className="space-y-1.5">
                          {/* Label and Numbers */}
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="space-y-0.5">
                              <span className="font-bold text-[#2C3333] block">
                                {kpi.label}
                              </span>
                              <span className="text-[10px] text-[#7F8D8D]">
                                {kpi.description}
                              </span>
                            </div>

                            <div className="text-right shrink-0">
                              <div className="flex items-center gap-1.5 justify-end">
                                <span className="font-extrabold text-[#2C3333]">
                                  {kpi.displayCurrent || kpi.currentValue}
                                </span>
                                <span className="text-[#7F8D8D] font-normal">/</span>
                                <span className="text-[#596565] font-semibold">
                                  {kpi.displayTarget || kpi.targetValue} {kpi.unit}
                                </span>
                              </div>
                              <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold ${statusMeta.badgeClass}`}>
                                <StatusIcon className="w-2.5 h-2.5" />
                                {kpi.benchmarkPct}% ({statusMeta.label})
                              </span>
                            </div>
                          </div>

                          {/* Progress Bar Container with Target Marker */}
                          <div className="relative pt-0.5">
                            <div className="w-full bg-[#EFECE1] h-2.5 rounded-full overflow-hidden p-0.5">
                              <div
                                className="h-full rounded-full transition-all duration-500 ease-out"
                                style={{
                                  width: `${Math.min(100, kpi.benchmarkPct)}%`,
                                  backgroundColor: pData.themeColor
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Card Bottom Quick Link */}
                  <div className="pt-2 border-t border-[#DCD7C9]/60 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-[#7F8D8D]">
                      {pData.kpis.filter(k => k.benchmarkPct >= 100).length} dari {pData.kpis.length} KPI Mencapai Target
                    </span>
                    <button
                      onClick={() => onNavigate('initiatives-dashboard')}
                      className="text-[#5A7D6F] hover:text-[#48665A] font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <span>Lihat Grafik Inisiatif</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TOP FACILITATORS LEADERBOARD (MONTHLY & ALL-TIME 4B IMPACT RANKINGS) */}
      {/* ========================================================================= */}
      <TopFacilitatorsLeaderboard
        candidates={candidates}
        initiatives={initiatives}
        masjidList={masjidList}
        umkmList={umkmList}
        onSelectFacilitator={(candidateId) => {
          if (onSelectFacilitator) {
            onSelectFacilitator(candidateId);
          } else {
            onNavigate('facilitator-detail');
          }
        }}
        onNavigateToInitiatives={() => onNavigate('initiatives-dashboard')}
      />

      {/* 4B Balance Index & Step Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 4B Pillar Balance Bar Card */}
        <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2C3333] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#5A7D6F]" />
              Keseimbangan Implementasi Pilar 4B
            </h3>
            <span className="text-[10px] text-[#385046] font-bold bg-[#5A7D6F]/15 px-2 py-0.5 rounded border border-[#5A7D6F]/30">
              Kaffah Level
            </span>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between font-semibold">
                <span className="text-[#385046]">1. Berdakwah (Konten Kaffah)</span>
                <span className="text-[#2C3333]">94%</span>
              </div>
              <div className="w-full bg-[#EFECE1] h-2 rounded-full overflow-hidden">
                <div className="bg-[#5A7D6F] h-full rounded-full" style={{ width: '94%' }}></div>
              </div>
              <p className="text-[10px] text-[#7F8D8D]">{dakwahList.length} materi tersiar ke ribuan jamaah</p>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-semibold">
                <span className="text-[#3F4E4F]">2. Bersyariah (Verifikasi & Akad)</span>
                <span className="text-[#2C3333]">92%</span>
              </div>
              <div className="w-full bg-[#EFECE1] h-2 rounded-full overflow-hidden">
                <div className="bg-[#3F4E4F] h-full rounded-full" style={{ width: '92%' }}></div>
              </div>
              <p className="text-[10px] text-[#7F8D8D]">Standar audit bebas riba & gharar DSN-MUI</p>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-semibold">
                <span className="text-[#5A4E41]">3. Berjamaah (Mobilisasi Komunitas)</span>
                <span className="text-[#2C3333]">89%</span>
              </div>
              <div className="w-full bg-[#EFECE1] h-2 rounded-full overflow-hidden">
                <div className="bg-[#8F7D6B] h-full rounded-full" style={{ width: '89%' }}></div>
              </div>
              <p className="text-[10px] text-[#7F8D8D]">{masjidList.length} masjid percontohan terintegrasi</p>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-semibold">
                <span className="text-[#886447]">4. Bermuamalah (Pemberdayaan UMKM)</span>
                <span className="text-[#2C3333]">88%</span>
              </div>
              <div className="w-full bg-[#EFECE1] h-2 rounded-full overflow-hidden">
                <div className="bg-[#A27B5C] h-full rounded-full" style={{ width: '88%' }}></div>
              </div>
              <p className="text-[10px] text-[#7F8D8D]">Qardhul Hasan & Sentra Halal Jamaah</p>
            </div>

            <div className="pt-2 border-t border-[#DCD7C9]">
              <button
                onClick={() => onNavigate('initiatives-dashboard')}
                className="w-full py-2 px-3 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <BarChart3 className="w-3.5 h-3.5 text-[#5A7D6F]" />
                <span>Buka Dasbor Grafik Inisiatif 4B</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#7F8D8D]" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Langkah Cerdas & Berdaya Quick Access */}
        <div className="lg:col-span-2 bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#2C3333] flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#A27B5C]" />
                Akselerasi 4 Langkah Cerdas & Berdaya
              </h3>
              <p className="text-xs text-[#596565]">Strategi praktis mengembangkan ekosistem ABDICity</p>
            </div>

            <button
              onClick={() => onNavigate('step-edukasi')}
              className="text-xs text-[#5A7D6F] hover:text-[#48665A] font-bold flex items-center gap-1 cursor-pointer"
            >
              Lihat Detail <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div
              onClick={() => onNavigate('step-edukasi')}
              className="p-4 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] hover:border-[#5A7D6F] hover:bg-[#F4F0E8] cursor-pointer transition-all space-y-1.5"
            >
              <span className="text-[10px] font-bold text-[#5A7D6F] block">LANGKAH 1</span>
              <h4 className="font-bold text-[#2C3333]">Edukasi Berkelanjutan</h4>
              <p className="text-[#596565] text-[11px]">
                Mengubah literasi syariah dari teori menjadi panduan praktis harian jamaah.
              </p>
            </div>

            <div
              onClick={() => onNavigate('step-integrasi')}
              className="p-4 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] hover:border-[#3F4E4F] hover:bg-[#F4F0E8] cursor-pointer transition-all space-y-1.5"
            >
              <span className="text-[10px] font-bold text-[#3F4E4F] block">LANGKAH 2</span>
              <h4 className="font-bold text-[#2C3333]">Integrasi Ekosistem Lokal</h4>
              <p className="text-[#596565] text-[11px]">
                Membangun kemitraan strategis DKM, tokoh ulama, dan UMKM sekitar masjid.
              </p>
            </div>

            <div
              onClick={() => onNavigate('step-otomasi')}
              className="p-4 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] hover:border-[#5A7D6F] hover:bg-[#F4F0E8] cursor-pointer transition-all space-y-1.5"
            >
              <span className="text-[10px] font-bold text-[#5A7D6F] block">LANGKAH 3</span>
              <h4 className="font-bold text-[#2C3333]">Optimalisasi Otomasi Digital</h4>
              <p className="text-[#596565] text-[11px]">
                Alur kerja otomatis pendataan jamaah, manajemen acara, dan laporan kas transparan.
              </p>
            </div>

            <div
              onClick={() => onNavigate('step-feedback')}
              className="p-4 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] hover:border-[#A27B5C] hover:bg-[#F4F0E8] cursor-pointer transition-all space-y-1.5"
            >
              <span className="text-[10px] font-bold text-[#A27B5C] block">LANGKAH 4</span>
              <h4 className="font-bold text-[#2C3333]">Umpan Balik Aktif</h4>
              <p className="text-[#596565] text-[11px]">
                Menyerap aspirasi komunitas untuk memastikan aplikasi relevan dengan jamaah.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PDF Report Stakeholder Review Modal */}
      <PdfReportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        candidates={candidates}
        masjidList={masjidList}
        umkmList={umkmList}
        auditList={auditList}
        dakwahList={dakwahList}
        initiatives={initiatives}
        defaultPillarFilter={selectedPillarKpi === 'all' ? 'all' : (selectedPillarKpi as Pillar4B)}
      />

      {/* Quick Actions Floating Action Menu */}
      <QuickActionsFloatingMenu
        candidates={candidates}
        masjidList={masjidList}
        umkmList={umkmList}
        initiatives={initiatives}
        onAddInitiative={handleAddInitiative}
        onAddAudit={handleAddAudit}
        onNavigate={onNavigate}
        onSelectFacilitator={onSelectFacilitator}
      />
    </div>
  );
};

