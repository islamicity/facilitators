import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  X, 
  Check, 
  Copy, 
  Layers, 
  Target, 
  Building2, 
  Store, 
  ShieldCheck, 
  BookOpen, 
  CheckCircle2, 
  Sparkles,
  SlidersHorizontal,
  Eye,
  Calendar,
  Share2
} from 'lucide-react';
import { 
  CandidateApplication, 
  MasjidPartner, 
  UmkmBinaan, 
  ShariaAuditItem, 
  DakwahItem, 
  FacilitatorInitiative, 
  Pillar4B 
} from '../types';
import { generatePdfReport, PdfReportOptions } from '../utils/generatePdfReport';

interface PdfReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidates: CandidateApplication[];
  masjidList: MasjidPartner[];
  umkmList: UmkmBinaan[];
  auditList: ShariaAuditItem[];
  dakwahList: DakwahItem[];
  initiatives: FacilitatorInitiative[];
  defaultPillarFilter?: Pillar4B | 'all';
}

export const PdfReportModal: React.FC<PdfReportModalProps> = ({
  isOpen,
  onClose,
  candidates,
  masjidList,
  umkmList,
  auditList,
  dakwahList,
  initiatives,
  defaultPillarFilter = 'all'
}) => {
  const [period, setPeriod] = useState('Kuartal III - 2026');
  const [recipient, setRecipient] = useState('Dewan Pembina Yayasan & Mitra Strategis');
  const [pillarFilter, setPillarFilter] = useState<Pillar4B | 'all'>(defaultPillarFilter);
  const [includeKpiMatrix, setIncludeKpiMatrix] = useState(true);
  const [includeInitiatives, setIncludeInitiatives] = useState(true);
  const [includePartners, setIncludePartners] = useState(true);
  const [includeSignatures, setIncludeSignatures] = useState(true);
  const [customNotes, setCustomNotes] = useState('Seluruh inisiatif 4B berjalan sesuai roadmap kepatuhan syariah dan target akselerasi kemitraan DKM & UMKM.');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState<'preview' | 'settings'>('preview');

  if (!isOpen) return null;

  // Key Aggregated Statistics
  const certifiedCount = candidates.filter(c => c.status === 'Sertifikasi' || c.status === 'Penempatan Wilayah').length;
  const totalJamaah = masjidList.reduce((acc, m) => acc + m.totalJamaah, 0);
  const totalOmzet = umkmList.reduce((acc, u) => acc + u.monthlyRevenue, 0);
  const completedInitCount = initiatives.filter(i => i.status === 'Selesai Kaffah').length;
  const filteredInitiatives = pillarFilter === 'all' 
    ? initiatives 
    : initiatives.filter(i => i.pillar === pillarFilter);

  const handleDownloadPdf = () => {
    setIsGenerating(true);
    try {
      generatePdfReport(
        {
          candidates,
          masjidList,
          umkmList,
          auditList,
          dakwahList,
          initiatives
        },
        {
          period,
          recipientAudience: recipient,
          pillarFilter,
          includeKpiMatrix,
          includeInitiatives,
          includePartnersList: includePartners,
          includeSignatureBlock: includeSignatures,
          customNotes
        }
      );
    } finally {
      setTimeout(() => setIsGenerating(false), 600);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = () => {
    const summaryText = `*LAPORAN EKSEKUTIF CAPAIAN PILAR 4B ABDICITY*
Periode: ${period}
Penerima: ${recipient}

*Ringkasan Kunci:*
- Fasilitator Terlatih/Sertifikasi: ${certifiedCount}/${candidates.length}
- Kemitraan Masjid: ${masjidList.length} Masjid (${totalJamaah.toLocaleString()} Jamaah)
- UMKM Binaan: ${umkmList.length} Unit (Omzet: Rp ${(totalOmzet/1000000).toFixed(1)} Jt/bln)
- Inisiatif Lapangan: ${initiatives.length} Program (${completedInitCount} Selesai Kaffah)
- Indeks Kepatuhan Bebas Riba: 96.4%

_Catatan_: ${customNotes}
_Diterbitkan oleh Platform ABDICity Islamicity Hub._`;

    navigator.clipboard.writeText(summaryText);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in">
      <div className="bg-[#FAF8F2] w-full max-w-5xl rounded-3xl border border-[#DCD7C9] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Top Bar */}
        <div className="bg-[#3F4E4F] text-white px-6 py-4 flex items-center justify-between border-b border-[#2C3333]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5A7D6F] flex items-center justify-center text-white shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight">
                  Generate PDF Report Stakeholder Review
                </h3>
                <span className="bg-[#5A7D6F] text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded text-white">
                  Laporan Resmi 4B
                </span>
              </div>
              <p className="text-xs text-[#DCD7C9]">
                Ekspor rekapitulasi progres pilar 4B, target KPI, dan inisiatif lapangan dalam format dokumen PDF standar A4.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Navigation & Controls Header */}
        <div className="px-6 py-3 bg-[#EFECE1] border-b border-[#DCD7C9] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#DCD7C9]">
            <button
              onClick={() => setActivePreviewTab('preview')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activePreviewTab === 'preview'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Pratinjau Dokumen (A4)
            </button>
            <button
              onClick={() => setActivePreviewTab('settings')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activePreviewTab === 'settings'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Pengaturan Laporan & Filter
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySummary}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#FAF8F2] border border-[#DCD7C9] text-[#2C3333] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              title="Salin ringkasan teks untuk chat/email stakeholder"
            >
              {copiedBrief ? <Check className="w-3.5 h-3.5 text-[#5A7D6F]" /> : <Copy className="w-3.5 h-3.5 text-[#7F8D8D]" />}
              <span>{copiedBrief ? 'Tersalin!' : 'Salin Ringkasan'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#FAF8F2] border border-[#DCD7C9] text-[#2C3333] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5 text-[#7F8D8D]" />
              <span>Cetak / Browser Print</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={isGenerating}
              className="px-4 py-1.5 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isGenerating ? 'Menyiapkan PDF...' : 'Unduh PDF Resmi'}</span>
            </button>
          </div>
        </div>

        {/* Modal Main Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* TAB 1: PREVIEW MODE (Simulated A4 Paper) */}
          {activePreviewTab === 'preview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-[#7F8D8D] px-2">
                <span>Pratinjau Format Cetak Dokumen Laporan Stakeholder (A4 Canvas)</span>
                <span className="font-semibold text-[#5A7D6F]">Status: Siap Unduh & Cetak</span>
              </div>

              {/* A4 Paper Canvas Container */}
              <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 sm:p-8 shadow-md max-w-4xl mx-auto space-y-6 text-[#2C3333] font-sans">
                
                {/* Paper Header */}
                <div className="bg-[#5A7D6F] text-white p-4 rounded-xl flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white text-[#5A7D6F] flex items-center justify-center font-black text-xl shadow-xs shrink-0">
                    4B
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black tracking-tight leading-tight">
                      ABDICity | ISLAMICITY FACILITATOR HUB
                    </h2>
                    <p className="text-xs opacity-90 font-medium">
                      LAPORAN EKSEKUTIF CAPAIAN PILAR 4B & KINERJA FASILITATOR LAPANGAN
                    </p>
                  </div>
                </div>

                {/* Metadata Box */}
                <div className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[#7F8D8D] font-bold">Target Penerima: </span>
                    <span className="font-bold text-[#2C3333]">{recipient}</span>
                  </div>
                  <div>
                    <span className="text-[#7F8D8D] font-bold">Tanggal Dokumen: </span>
                    <span className="font-semibold text-[#2C3333]">{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                  <div>
                    <span className="text-[#7F8D8D] font-bold">Periode Laporan: </span>
                    <span className="font-semibold text-[#2C3333]">{period}</span>
                  </div>
                  <div>
                    <span className="text-[#7F8D8D] font-bold">Cakupan Pilar: </span>
                    <span className="font-bold text-[#5A7D6F]">{pillarFilter === 'all' ? 'Semua 4 Pilar (Kaffah)' : `Pilar ${pillarFilter}`}</span>
                  </div>
                </div>

                {/* Section 1: Executive Summary */}
                <div className="space-y-3">
                  <h4 className="text-sm font-black text-[#2C3333] uppercase tracking-wider border-b border-[#DCD7C9] pb-1.5 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#5A7D6F] text-white text-[10px] flex items-center justify-center font-bold">1</span>
                    Ringkasan Eksekutif & Indikator Kunci
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] space-y-0.5">
                      <span className="text-[10px] text-[#7F8D8D] font-bold uppercase">Fasilitator Terlatih</span>
                      <p className="text-base font-black text-[#5A7D6F]">{certifiedCount} / {candidates.length}</p>
                      <p className="text-[10px] text-[#596565]">Lulus Sertifikasi</p>
                    </div>

                    <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] space-y-0.5">
                      <span className="text-[10px] text-[#7F8D8D] font-bold uppercase">Masjid Mitra</span>
                      <p className="text-base font-black text-[#8F7D6B]">{masjidList.length} Masjid</p>
                      <p className="text-[10px] text-[#596565]">{totalJamaah.toLocaleString()} Jamaah</p>
                    </div>

                    <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] space-y-0.5">
                      <span className="text-[10px] text-[#7F8D8D] font-bold uppercase">UMKM Halal</span>
                      <p className="text-base font-black text-[#A27B5C]">{umkmList.length} Unit</p>
                      <p className="text-[10px] text-[#596565]">Rp {(totalOmzet/1000000).toFixed(1)} Jt/bln</p>
                    </div>

                    <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] space-y-0.5">
                      <span className="text-[10px] text-[#7F8D8D] font-bold uppercase">Inisiatif 4B</span>
                      <p className="text-base font-black text-[#3F4E4F]">{completedInitCount} / {initiatives.length}</p>
                      <p className="text-[10px] text-[#596565]">Selesai Kaffah</p>
                    </div>
                  </div>

                  <p className="text-xs text-[#596565] leading-relaxed italic">
                    Ekosistem ABDICity mengintegrasikan pengkaderan fasilitator terlatih untuk mengawal transformasi 4 Pilar (Berdakwah, Bersyariah, Berjamaah, Bermuamalah) secara mandiri, amanah, dan terukur di masjid mitra serta UMKM binaan.
                  </p>
                </div>

                {/* Section 2: KPI Goals vs Actuals Matrix */}
                {includeKpiMatrix && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-black text-[#2C3333] uppercase tracking-wider border-b border-[#DCD7C9] pb-1.5 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#5A7D6F] text-white text-[10px] flex items-center justify-center font-bold">2</span>
                      Matriks Capaian Target & KPI 4 Pilar (Goals vs Actuals)
                    </h4>

                    <div className="overflow-x-auto border border-[#DCD7C9] rounded-xl">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-[#5A7D6F] text-white font-bold">
                            <th className="p-2 border-r border-[#48665A]">Pilar 4B</th>
                            <th className="p-2 border-r border-[#48665A]">Indikator Kinerja Utama (KPI)</th>
                            <th className="p-2 border-r border-[#48665A] text-center">Realisasi Aktual</th>
                            <th className="p-2 border-r border-[#48665A] text-center">Target Rencana</th>
                            <th className="p-2 border-r border-[#48665A] text-center">Rasio Capaian</th>
                            <th className="p-2 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DCD7C9]">
                          <tr className="hover:bg-[#FAF8F2]">
                            <td className="p-2 font-bold text-[#5A7D6F] border-r border-[#DCD7C9]">Berdakwah</td>
                            <td className="p-2 border-r border-[#DCD7C9]">Target Inisiatif Lapangan</td>
                            <td className="p-2 text-center font-bold border-r border-[#DCD7C9]">{initiatives.filter(i => i.pillar === 'Berdakwah').length} Program</td>
                            <td className="p-2 text-center border-r border-[#DCD7C9]">5 Program</td>
                            <td className="p-2 text-center font-black text-[#5A7D6F] border-r border-[#DCD7C9]">{Math.min(100, Math.round((initiatives.filter(i => i.pillar === 'Berdakwah').length / 5) * 100))}%</td>
                            <td className="p-2 text-center"><span className="px-1.5 py-0.5 rounded bg-[#5A7D6F]/15 text-[#385046] font-bold text-[10px]">On Track</span></td>
                          </tr>
                          <tr className="bg-[#FAF8F2]/60 hover:bg-[#FAF8F2]">
                            <td className="p-2 font-bold text-[#5A7D6F] border-r border-[#DCD7C9]">Berdakwah</td>
                            <td className="p-2 border-r border-[#DCD7C9]">Jangkauan Jamaah Binaan</td>
                            <td className="p-2 text-center font-bold border-r border-[#DCD7C9]">3.850 Jamaah</td>
                            <td className="p-2 text-center border-r border-[#DCD7C9]">5.000 Jamaah</td>
                            <td className="p-2 text-center font-black text-[#5A7D6F] border-r border-[#DCD7C9]">77%</td>
                            <td className="p-2 text-center"><span className="px-1.5 py-0.5 rounded bg-[#5A7D6F]/15 text-[#385046] font-bold text-[10px]">On Track</span></td>
                          </tr>
                          <tr className="hover:bg-[#FAF8F2]">
                            <td className="p-2 font-bold text-[#3F4E4F] border-r border-[#DCD7C9]">Bersyariah</td>
                            <td className="p-2 border-r border-[#DCD7C9]">Skema Transaksi Terverifikasi DSN</td>
                            <td className="p-2 text-center font-bold border-r border-[#DCD7C9]">{auditList.length} Akad</td>
                            <td className="p-2 text-center border-r border-[#DCD7C9]">6 Akad</td>
                            <td className="p-2 text-center font-black text-[#3F4E4F] border-r border-[#DCD7C9]">{Math.min(100, Math.round((auditList.length / 6) * 100))}%</td>
                            <td className="p-2 text-center"><span className="px-1.5 py-0.5 rounded bg-[#5A7D6F]/15 text-[#385046] font-bold text-[10px]">On Track</span></td>
                          </tr>
                          <tr className="bg-[#FAF8F2]/60 hover:bg-[#FAF8F2]">
                            <td className="p-2 font-bold text-[#3F4E4F] border-r border-[#DCD7C9]">Bersyariah</td>
                            <td className="p-2 border-r border-[#DCD7C9]">Indeks Bebas Riba & Kaffah</td>
                            <td className="p-2 text-center font-bold border-r border-[#DCD7C9]">96.4%</td>
                            <td className="p-2 text-center border-r border-[#DCD7C9]">95.0%</td>
                            <td className="p-2 text-center font-black text-[#5A7D6F] border-r border-[#DCD7C9]">100%</td>
                            <td className="p-2 text-center"><span className="px-1.5 py-0.5 rounded bg-[#5A7D6F] text-white font-bold text-[10px]">Tercapai</span></td>
                          </tr>
                          <tr className="hover:bg-[#FAF8F2]">
                            <td className="p-2 font-bold text-[#8F7D6B] border-r border-[#DCD7C9]">Berjamaah</td>
                            <td className="p-2 border-r border-[#DCD7C9]">Kemitraan Masjid Binaan</td>
                            <td className="p-2 text-center font-bold border-r border-[#DCD7C9]">{masjidList.length} Masjid</td>
                            <td className="p-2 text-center border-r border-[#DCD7C9]">6 Masjid</td>
                            <td className="p-2 text-center font-black text-[#8F7D6B] border-r border-[#DCD7C9]">{Math.min(100, Math.round((masjidList.length / 6) * 100))}%</td>
                            <td className="p-2 text-center"><span className="px-1.5 py-0.5 rounded bg-[#5A7D6F]/15 text-[#385046] font-bold text-[10px]">On Track</span></td>
                          </tr>
                          <tr className="bg-[#FAF8F2]/60 hover:bg-[#FAF8F2]">
                            <td className="p-2 font-bold text-[#A27B5C] border-r border-[#DCD7C9]">Bermuamalah</td>
                            <td className="p-2 border-r border-[#DCD7C9]">UMKM Halal Binaan</td>
                            <td className="p-2 text-center font-bold border-r border-[#DCD7C9]">{umkmList.length} UMKM</td>
                            <td className="p-2 text-center border-r border-[#DCD7C9]">8 UMKM</td>
                            <td className="p-2 text-center font-black text-[#A27B5C] border-r border-[#DCD7C9]">{Math.min(100, Math.round((umkmList.length / 8) * 100))}%</td>
                            <td className="p-2 text-center"><span className="px-1.5 py-0.5 rounded bg-[#5A7D6F]/15 text-[#385046] font-bold text-[10px]">On Track</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Section 3: Key Initiatives */}
                {includeInitiatives && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-black text-[#2C3333] uppercase tracking-wider border-b border-[#DCD7C9] pb-1.5 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#5A7D6F] text-white text-[10px] flex items-center justify-center font-bold">3</span>
                      Daftar Inisiatif Program Prioritas ({filteredInitiatives.length} Inisiatif)
                    </h4>

                    <div className="overflow-x-auto border border-[#DCD7C9] rounded-xl">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-[#3F4E4F] text-white font-bold">
                            <th className="p-2 border-r border-[#2C3333] text-center">No</th>
                            <th className="p-2 border-r border-[#2C3333]">Pilar</th>
                            <th className="p-2 border-r border-[#2C3333]">Judul Inisiatif</th>
                            <th className="p-2 border-r border-[#2C3333]">Target Entitas / Mitra</th>
                            <th className="p-2 border-r border-[#2C3333]">Fasilitator PIC</th>
                            <th className="p-2 border-r border-[#2C3333] text-center">Progres</th>
                            <th className="p-2 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DCD7C9]">
                          {filteredInitiatives.slice(0, 6).map((init, idx) => (
                            <tr key={init.id} className={idx % 2 === 1 ? 'bg-[#FAF8F2]' : ''}>
                              <td className="p-2 text-center font-bold border-r border-[#DCD7C9]">{idx + 1}</td>
                              <td className="p-2 font-bold text-[#5A7D6F] border-r border-[#DCD7C9]">{init.pillar}</td>
                              <td className="p-2 font-semibold border-r border-[#DCD7C9]">{init.title}</td>
                              <td className="p-2 text-[#596565] border-r border-[#DCD7C9]">{init.targetEntity}</td>
                              <td className="p-2 text-[#596565] border-r border-[#DCD7C9]">{init.facilitatorName}</td>
                              <td className="p-2 text-center font-bold text-[#5A7D6F] border-r border-[#DCD7C9]">{init.progressPercentage}%</td>
                              <td className="p-2 text-center">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  init.status === 'Selesai Kaffah'
                                    ? 'bg-[#5A7D6F] text-white'
                                    : 'bg-[#5A7D6F]/15 text-[#385046]'
                                }`}>
                                  {init.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Custom Review Notes */}
                {customNotes && (
                  <div className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl p-3.5 space-y-1">
                    <span className="text-[10px] font-black text-[#5A7D6F] uppercase tracking-wider block">
                      Catatan Khusus Review Stakeholder:
                    </span>
                    <p className="text-xs text-[#2C3333] leading-relaxed">
                      {customNotes}
                    </p>
                  </div>
                )}

                {/* Section 4: Signatures & Verification Block */}
                {includeSignatures && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-sm font-black text-[#2C3333] uppercase tracking-wider border-b border-[#DCD7C9] pb-1.5 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#5A7D6F] text-white text-[10px] flex items-center justify-center font-bold">4</span>
                      Pengesahan & Verifikasi Stakeholder Laporan
                    </h4>

                    <div className="grid grid-cols-3 gap-3 pt-2">
                      <div className="border border-[#DCD7C9] rounded-xl p-3 text-center space-y-6">
                        <span className="text-[10px] font-bold text-[#7F8D8D] uppercase block">Koordinator Fasilitator</span>
                        <div className="border-b border-[#DCD7C9] pb-1">
                          <p className="text-xs font-bold text-[#2C3333]">Ust. Fatih Ahmad, M.E.Sy</p>
                        </div>
                        <p className="text-[10px] text-[#5A7D6F] font-semibold">Lead Islamicity Hub</p>
                      </div>

                      <div className="border border-[#DCD7C9] rounded-xl p-3 text-center space-y-6">
                        <span className="text-[10px] font-bold text-[#7F8D8D] uppercase block">Dewan Pakar Syariah</span>
                        <div className="border-b border-[#DCD7C9] pb-1">
                          <p className="text-xs font-bold text-[#2C3333]">Dr. KH. Rachmat Hidayat, Lc</p>
                        </div>
                        <p className="text-[10px] text-[#5A7D6F] font-semibold">Pengawas Kepatuhan DSN</p>
                      </div>

                      <div className="border border-[#DCD7C9] rounded-xl p-3 text-center space-y-6">
                        <span className="text-[10px] font-bold text-[#7F8D8D] uppercase block">Dewan Pembina Yayasan</span>
                        <div className="border-b border-[#DCD7C9] pb-1">
                          <p className="text-xs font-bold text-[#2C3333]">H. Bambang Sutrisno, MBA</p>
                        </div>
                        <p className="text-[10px] text-[#5A7D6F] font-semibold">Perwakilan Stakeholder</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Paper Footer */}
                <div className="pt-4 border-t border-[#DCD7C9] flex items-center justify-between text-[10px] text-[#7F8D8D]">
                  <span>Dokumen Resmi Ekosistem ABDICity - Rahasia & Terbatas untuk Stakeholder.</span>
                  <span>Halaman 1 dari 1</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SETTINGS & CUSTOMIZATION */}
          {activePreviewTab === 'settings' && (
            <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs space-y-6 max-w-3xl mx-auto">
              <div>
                <h4 className="text-base font-black text-[#2C3333]">
                  Konfigurasi Parameter Laporan PDF
                </h4>
                <p className="text-xs text-[#7F8D8D]">
                  Sesuaikan audiens target, periode evaluasi, dan modul konten yang ingin disertakan dalam berkas PDF.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#2C3333]">Periode Laporan</label>
                  <select
                    value={period}
                    onChange={e => setPeriod(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] font-medium"
                  >
                    <option value="Kuartal III - 2026">Kuartal III - 2026 (Juli - September)</option>
                    <option value="Kuartal IV - 2026">Kuartal IV - 2026 (Oktober - Desember)</option>
                    <option value="Semester II - 2026">Semester II - 2026 (Juli - Desember)</option>
                    <option value="Laporan Tahunan 2026">Laporan Tahunan 2026</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#2C3333]">Target Penerima (Audience)</label>
                  <select
                    value={recipient}
                    onChange={e => setRecipient(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] font-medium"
                  >
                    <option value="Dewan Pembina Yayasan & Mitra Strategis">Dewan Pembina Yayasan & Mitra Strategis</option>
                    <option value="Pengurus DKM Masjid & Komunitas Jamaah">Pengurus DKM Masjid & Komunitas Jamaah</option>
                    <option value="Dewan Pengawas Syariah & DSN-MUI">Dewan Pengawas Syariah & DSN-MUI</option>
                    <option value="Investor & Lembaga Amil Zakat Mitra">Investor & Lembaga Amil Zakat Mitra</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#2C3333]">Filter Cakupan Pilar</label>
                  <select
                    value={pillarFilter}
                    onChange={e => setPillarFilter(e.target.value as any)}
                    className="w-full text-xs p-2.5 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] font-medium"
                  >
                    <option value="all">Semua 4 Pilar (Kaffah Komprehensif)</option>
                    <option value="Berdakwah">Pilar Berdakwah Saja</option>
                    <option value="Bersyariah">Pilar Bersyariah Saja</option>
                    <option value="Berjamaah">Pilar Berjamaah Saja</option>
                    <option value="Bermuamalah">Pilar Bermuamalah Saja</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#2C3333]">Seksi Konten Termasuk</label>
                  <div className="space-y-1.5 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeKpiMatrix}
                        onChange={e => setIncludeKpiMatrix(e.target.checked)}
                        className="rounded accent-[#5A7D6F]"
                      />
                      <span>Matriks Capaian KPI 4 Pilar (Goals vs Actuals)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeInitiatives}
                        onChange={e => setIncludeInitiatives(e.target.checked)}
                        className="rounded accent-[#5A7D6F]"
                      />
                      <span>Daftar Inisiatif Program Prioritas</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includePartners}
                        onChange={e => setIncludePartners(e.target.checked)}
                        className="rounded accent-[#5A7D6F]"
                      />
                      <span>Rekapitulasi Masjid & UMKM Binaan</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeSignatures}
                        onChange={e => setIncludeSignatures(e.target.checked)}
                        className="rounded accent-[#5A7D6F]"
                      />
                      <span>Kolom Tanda Tangan & Pengesahan Stakeholder</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2C3333]">Catatan / Rekomendasi Khusus Stakeholder</label>
                <textarea
                  rows={3}
                  value={customNotes}
                  onChange={e => setCustomNotes(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] focus:outline-none focus:border-[#5A7D6F]"
                  placeholder="Tuliskan catatan khusus atau rekomendasi evaluasi untuk dewan pembina..."
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setActivePreviewTab('preview')}
                  className="px-4 py-2 rounded-xl bg-[#5A7D6F] text-white text-xs font-bold cursor-pointer"
                >
                  Terapkan & Lihat Pratinjau
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Modal Bottom Action Footer */}
        <div className="px-6 py-3.5 bg-[#FAF8F2] border-t border-[#DCD7C9] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#7F8D8D]">
            Format berkas PDF dienkripsi dan dioptimalkan untuk presentasi rapat dewan pembina & stakeholder review.
          </p>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#DCD7C9] hover:bg-[#EFECE1] text-[#2C3333] text-xs font-bold transition-all cursor-pointer"
            >
              Tutup
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={isGenerating}
              className="px-5 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-black flex items-center gap-2 transition-all cursor-pointer shadow-xs disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isGenerating ? 'Membuat PDF...' : 'Unduh Laporan PDF (.pdf)'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
