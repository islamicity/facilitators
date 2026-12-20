import React from 'react';
import { 
  Sparkles, 
  Users, 
  Building2, 
  TrendingUp, 
  ShieldCheck, 
  CheckCircle2, 
  BookOpen, 
  HeartHandshake,
  Briefcase,
  BarChart3,
  CalendarDays,
  FileText,
  Globe2
} from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  candidateCount: number;
  masjidCount: number;
  umkmCount: number;
  onOpenPdfReport?: () => void;
  onOpenAssistant?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  candidateCount,
  masjidCount,
  umkmCount,
  onOpenPdfReport,
  onOpenAssistant
}) => {
  return (
    <header className="bg-[#FDFCF8] text-[#2C3333] border-b border-[#DCD7C9] sticky top-0 z-30 shadow-xs">
      {/* Top Banner / Ticker */}
      <div className="bg-[#3F4E4F] px-4 py-2 text-xs text-[#FDFCF8] border-b border-[#2C3333]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#5A7D6F] text-white font-semibold text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A27B5C] animate-pulse"></span>
              EKOSISTEM ABDICity AKTIF
            </span>
            <span className="text-[#DCD7C9] hidden sm:inline">
              Gerakan Pengkaderan Islamicity Facilitator Berbasis Pilar 4B Kaffah
            </span>
          </div>

          {/* Quick Metrics Ticker */}
          <div className="flex items-center space-x-4 text-[#DCD7C9] text-xs">
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#DCD7C9]" />
              <span className="font-bold text-white">{candidateCount}</span> Fasilitator
            </div>
            <div className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#DCD7C9]" />
              <span className="font-bold text-white">{masjidCount}</span> Masjid Binaan
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#A27B5C]" />
              <span className="font-bold text-white">{umkmCount}</span> UMKM Halal
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5A7D6F]" />
              <span className="text-[#DCD7C9] font-medium">Bebas Riba</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 bg-[#FDFCF8]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Logo & Platform Identity */}
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#5A7D6F] flex items-center justify-center shadow-xs border border-[#48665A]">
              <span className="text-white font-black text-xl tracking-tight">4B</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#2C3333] tracking-tight flex items-center gap-1.5">
                  ABDICity <span className="text-[#5A7D6F] font-light">|</span> Islamicity Facilitator Hub
                </h1>
                <span className="bg-[#5A7D6F]/15 text-[#385046] text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border border-[#5A7D6F]/30">
                  Cerdas & Berdaya
                </span>
              </div>
              <p className="text-xs text-[#596565]">
                Pilar 4B: Berdakwah • Bersyariah • Berjamaah • Bermuamalah
              </p>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center space-x-2.5 overflow-x-auto pb-1 md:pb-0">
            {onOpenAssistant && (
              <button
                type="button"
                onClick={onOpenAssistant}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer bg-[#5A7D6F] hover:bg-[#48665A] text-white"
                title="Buka Virtual Assistant Islamicity Facilitator Hub"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E8DFD3]" />
                <span>Asisten Hub</span>
              </button>
            )}

            {onOpenPdfReport && (
              <button
                onClick={onOpenPdfReport}
                className="px-3.5 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer bg-[#3F4E4F] hover:bg-[#2C3333] text-white shadow-xs"
                title="Buka Generator Laporan Resmi PDF 4B Stakeholder"
              >
                <FileText className="w-3.5 h-3.5 text-[#DCD7C9]" />
                <span>Laporan PDF</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('initiatives-dashboard')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'initiatives-dashboard'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'bg-[#F7F5EE] text-[#2C3333] hover:bg-[#ECE8DD] border border-[#DCD7C9]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Dasbor Inisiatif
            </button>

            <button
              onClick={() => setActiveTab('sdgs-impact')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'sdgs-impact'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'bg-[#F7F5EE] text-[#2C3333] hover:bg-[#ECE8DD] border border-[#DCD7C9]'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              SDGs
            </button>

            <button
              onClick={() => setActiveTab('initiatives-calendar')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'initiatives-calendar'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'bg-[#F7F5EE] text-[#2C3333] hover:bg-[#ECE8DD] border border-[#DCD7C9]'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Jadwal & Kalender
            </button>

            <button
              onClick={() => setActiveTab('facilitator-detail')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'facilitator-detail'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'bg-[#F7F5EE] text-[#2C3333] hover:bg-[#ECE8DD] border border-[#DCD7C9]'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              Detail Fasilitator
            </button>

            <button
              onClick={() => setActiveTab('recruitment')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'recruitment'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'bg-[#F7F5EE] text-[#2C3333] hover:bg-[#ECE8DD] border border-[#DCD7C9]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Portal Rekrutmen & Asesmen
            </button>

            <button
              onClick={() => setActiveTab('command-center')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'command-center'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'bg-[#F7F5EE] text-[#2C3333] hover:bg-[#ECE8DD] border border-[#DCD7C9]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Pilar 4B Command Center
            </button>

            <button
              onClick={() => setActiveTab('accelerator')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'accelerator'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'bg-[#F7F5EE] text-[#2C3333] hover:bg-[#ECE8DD] border border-[#DCD7C9]'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              4 Langkah Cerdas & Berdaya
            </button>

            <button
              onClick={() => setActiveTab('ai-advisor')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'ai-advisor'
                  ? 'bg-[#A27B5C] text-white font-bold shadow-xs'
                  : 'bg-[#FAF6F2] text-[#886447] border border-[#CCAFA0] hover:bg-[#F3EAE1]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#A27B5C]" />
              AI Islamicity Advisor
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
