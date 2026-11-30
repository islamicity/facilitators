import React, { useState } from 'react';
import { 
  Award, 
  Printer, 
  Download, 
  CheckCircle2, 
  ShieldCheck, 
  QrCode, 
  Calendar, 
  Share2,
  Sparkles,
  MapPin,
  MessageCircle
} from 'lucide-react';
import { CandidateApplication, FacilitatorInitiative } from '../types';
import { calculateFacilitatorAchievements } from '../utils/achievementEngine';
import { WhatsAppShareModal } from './WhatsAppShareModal';
import confetti from 'canvas-confetti';

interface CertificationViewProps {
  candidates: CandidateApplication[];
  selectedCandidate: CandidateApplication | null;
  onSelectCandidate: (candidate: CandidateApplication) => void;
  initiatives?: FacilitatorInitiative[];
}

export const CertificationView: React.FC<CertificationViewProps> = ({
  candidates,
  selectedCandidate,
  onSelectCandidate,
  initiatives = []
}) => {
  const currentCandidate = selectedCandidate || candidates[0];
  const [isCopied, setIsCopied] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  const achievementSummary = currentCandidate
    ? calculateFacilitatorAchievements(currentCandidate, initiatives)
    : null;

  const handleTriggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    navigator.clipboard.writeText(
      `https://abdicity.islamicity.id/verify/${currentCandidate?.id || 'cert-001'}`
    );
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Controller Bar */}
      <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[#A27B5C] text-xs font-bold uppercase tracking-wider block mb-1">
            Kredensial Resmi ABDICity
          </span>
          <h2 className="text-xl font-bold text-[#2C3333] tracking-tight">
            E-Sertifikat Kelulusan Islamicity Facilitator
          </h2>
          <p className="text-xs text-[#596565] mt-1">
            Dokumen pengesahan kompetensi kader fasilitator penggerak ekosistem berbasis 4B Kaffah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={currentCandidate?.id}
            onChange={e => {
              const c = candidates.find(cand => cand.id === e.target.value);
              if (c) onSelectCandidate(c);
            }}
            className="bg-[#FAF8F2] text-xs text-[#2C3333] px-3.5 py-2 rounded-xl border border-[#DCD7C9] focus:outline-none focus:border-[#5A7D6F] font-medium"
          >
            {candidates.map(c => (
              <option key={c.id} value={c.id}>
                {c.fullName} ({c.status})
              </option>
            ))}
          </select>

          <button
            onClick={() => setIsWhatsAppModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="Bagikan Kredensial & Capaian Fasilitator ke WhatsApp"
          >
            <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
            <span>Bagikan WA</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#5A7D6F]" /> Cetak
          </button>

          <button
            onClick={handleTriggerConfetti}
            className="px-4 py-2 rounded-xl bg-[#A27B5C] hover:bg-[#886447] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#FAF8F2]" /> Rayakan!
          </button>
        </div>
      </div>

      {/* Official Certificate Paper Display */}
      <div className="max-w-4xl mx-auto bg-[#FAF8F2] border-4 border-[#A27B5C] rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden text-center text-[#2C3333] space-y-6">
        {/* Decorative corner patterns */}
        <div className="absolute top-3 left-3 w-16 h-16 border-t-2 border-l-2 border-[#A27B5C] rounded-tl-xl pointer-events-none"></div>
        <div className="absolute top-3 right-3 w-16 h-16 border-t-2 border-r-2 border-[#A27B5C] rounded-tr-xl pointer-events-none"></div>
        <div className="absolute bottom-3 left-3 w-16 h-16 border-b-2 border-l-2 border-[#A27B5C] rounded-bl-xl pointer-events-none"></div>
        <div className="absolute bottom-3 right-3 w-16 h-16 border-b-2 border-r-2 border-[#A27B5C] rounded-br-xl pointer-events-none"></div>

        {/* Certificate Header */}
        <div className="space-y-2">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#A27B5C]/15 border border-[#A27B5C]/40 flex items-center justify-center text-[#886447] font-black shadow-xs">
            <Award className="w-9 h-9 text-[#A27B5C]" />
          </div>
          <p className="text-xs tracking-widest text-[#A27B5C] font-bold uppercase pt-2">
            EKOSISTEM ABDICity • ISLAMICITY FACILITATOR HUB
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#2C3333] tracking-wide uppercase font-serif">
            SERTIFIKAT KOMPETENSI 4B KAFFAH
          </h1>
          <p className="text-xs text-[#596565] font-mono">
            NO REG: ABDICITY-IF/{currentCandidate?.id?.toUpperCase() || '001'}/2026
          </p>
        </div>

        <div className="w-24 h-0.5 bg-[#A27B5C] mx-auto opacity-60"></div>

        {/* Recipient Statement */}
        <div className="space-y-3 py-2">
          <p className="text-xs text-[#596565] italic">Dengan bangga menganugerahkan predikat kepada:</p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#886447] tracking-tight font-serif">
            {currentCandidate?.fullName || 'Ahmad Faiz Robbani, S.E.I'}
          </h2>
          <p className="text-xs text-[#596565] max-w-2xl mx-auto leading-relaxed">
            Telah menyelesaikan seluruh rangkaian asesmen cerdas, pembekalan materi kaffah, dan dinyatakan lulus sebagai <strong className="text-[#2C3333]">Islamicity Facilitator Cerdas Berdaya</strong> yang berwenang menggerakkan ekosistem masjid dan ekonomi syariah berbasis 4 Pilar Kaffah:
          </p>
        </div>

        {/* 4 Pillars Badge Array */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-2xl mx-auto pt-2">
          {[
            { name: 'Berdakwah', note: 'Edukasi & Konten Kaffah' },
            { name: 'Bersyariah', note: 'Kepatuhan & Audit Akad' },
            { name: 'Berjamaah', note: 'Mobilisasi Komunitas' },
            { name: 'Bermuamalah', note: 'Pemberdayaan UMKM' }
          ].map(p => (
            <div key={p.name} className="p-2.5 rounded-xl bg-white border border-[#DCD7C9] text-center space-y-0.5 shadow-2xs">
              <span className="text-xs font-bold text-[#385046] block">{p.name}</span>
              <span className="text-[9px] text-[#596565] block">{p.note}</span>
            </div>
          ))}
        </div>

        {/* Territory Placement & Earned Badges Seal */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-xl mx-auto">
          <div className="bg-white px-3.5 py-2.5 rounded-xl border border-[#5A7D6F]/30 text-xs flex items-center justify-center gap-2 text-[#385046] font-medium shadow-2xs">
            <MapPin className="w-4 h-4 text-[#5A7D6F]" />
            <span>Penempatan: <strong className="text-[#2C3333]">{currentCandidate?.assignedRegion || `${currentCandidate?.city || 'Bandung'} - Klaster Percontohan 4B`}</strong></span>
          </div>

          {achievementSummary && achievementSummary.unlockedBadgesCount > 0 && (
            <div className="bg-amber-50 px-3.5 py-2.5 rounded-xl border border-amber-300 text-xs flex items-center justify-center gap-2 text-amber-900 font-bold shadow-2xs">
              <Award className="w-4 h-4 text-amber-600" />
              <span>{achievementSummary.unlockedBadgesCount} Lencana 4B Terbuka ({achievementSummary.highestBadgeTier})</span>
            </div>
          )}
        </div>

        {/* Signature & Verification Seal */}
        <div className="pt-6 border-t border-[#DCD7C9] grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
          <div className="text-center sm:text-left space-y-1">
            <span className="text-[10px] text-[#7F8D8D] uppercase block">Tanggal Penerbitan:</span>
            <span className="text-xs font-bold text-[#2C3333] flex items-center justify-center sm:justify-start gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#5A7D6F]" /> {currentCandidate?.registrationDate || '2026-08-20'}
            </span>
            <span className="text-[10px] text-[#385046] font-semibold block">Status: Terverifikasi Aktif</span>
          </div>

          {/* Golden Seal */}
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full border-2 border-[#A27B5C] bg-[#A27B5C]/10 flex flex-col items-center justify-center text-[9px] font-bold text-[#886447] shadow-xs">
              <ShieldCheck className="w-6 h-6 text-[#A27B5C] mb-0.5" />
              <span>KAFFAH</span>
              <span className="text-[8px] opacity-80">DSN-MUI</span>
            </div>
          </div>

          <div className="text-center sm:text-right space-y-1">
            <span className="text-[10px] text-[#7F8D8D] uppercase block">Dewan Pembina ABDICity:</span>
            <span className="text-xs font-bold text-[#2C3333] block">Dr. H. M. Syafi'i Antonio, M.Ec</span>
            <span className="text-[10px] text-[#596565] block">Direktur Eksekutif Islamicity Hub</span>
          </div>
        </div>

        <div className="pt-2 text-[10px] text-[#7F8D8D] flex items-center justify-center gap-2">
          <QrCode className="w-3.5 h-3.5 text-[#5A7D6F]" />
          <span>Scan QR atau akses: abdicity.islamicity.id/verify/<strong className="text-[#2C3333]">{currentCandidate?.id || 'cand-001'}</strong></span>
        </div>
      </div>

      {/* WhatsApp Share Modal for Credentials & Achievements */}
      {currentCandidate && (
        <WhatsAppShareModal
          isOpen={isWhatsAppModalOpen}
          onClose={() => setIsWhatsAppModalOpen(false)}
          candidate={currentCandidate}
          initiatives={initiatives}
        />
      )}
    </div>
  );
};
