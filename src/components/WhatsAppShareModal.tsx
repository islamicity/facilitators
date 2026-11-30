import React, { useState, useMemo } from 'react';
import {
  X,
  MessageCircle,
  Copy,
  Check,
  ExternalLink,
  Send,
  Building2,
  Users,
  Briefcase,
  Award,
  Sparkles,
  Layers,
  Phone,
  User,
  Sliders,
  CheckCircle2,
  FileText,
  Share2
} from 'lucide-react';
import {
  CandidateApplication,
  FacilitatorInitiative
} from '../types';
import {
  WhatsAppAudienceType,
  WhatsAppFormatOptions,
  formatWhatsAppMessage,
  createWhatsAppShareLink,
  formatCleanPhoneNumber
} from '../utils/whatsappFormatter';

interface WhatsAppShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: CandidateApplication;
  initiatives: FacilitatorInitiative[];
  initialInitiativeId?: string; // Preselect a single initiative if triggered from card
}

export const WhatsAppShareModal: React.FC<WhatsAppShareModalProps> = ({
  isOpen,
  onClose,
  candidate,
  initiatives,
  initialInitiativeId
}) => {
  // Candidate initiatives
  const candidateInits = useMemo(() => {
    return initiatives.filter(
      i => i.facilitatorId === candidate.id || i.facilitatorName.toLowerCase().includes(candidate.fullName.toLowerCase().split(' ')[0])
    );
  }, [initiatives, candidate]);

  // Options State
  const [selectedInitiativeId, setSelectedInitiativeId] = useState<string>(initialInitiativeId || 'all');
  const [audienceType, setAudienceType] = useState<WhatsAppAudienceType>('dkm');
  const [recipientName, setRecipientName] = useState<string>('');
  const [targetPhone, setTargetPhone] = useState<string>('');
  const [customNote, setCustomNote] = useState<string>('');
  const [includeBadges, setIncludeBadges] = useState<boolean>(true);
  const [includeMilestones, setIncludeMilestones] = useState<boolean>(true);
  const [includeImpactKPIs, setIncludeImpactKPIs] = useState<boolean>(true);
  const [includeContactInfo, setIncludeContactInfo] = useState<boolean>(true);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Sync initialInitiativeId when modal opens with a specific initiative
  React.useEffect(() => {
    if (initialInitiativeId) {
      setSelectedInitiativeId(initialInitiativeId);
    } else {
      setSelectedInitiativeId('all');
    }
  }, [initialInitiativeId, isOpen]);

  // Generate Message Output
  const formattedMessage = useMemo(() => {
    const options: WhatsAppFormatOptions = {
      audienceType,
      recipientName: recipientName.trim() || undefined,
      customNote: customNote.trim() || undefined,
      includeBadges,
      includeMilestones,
      includeImpactKPIs,
      includeContactInfo,
      selectedInitiativeId: selectedInitiativeId === 'all' ? undefined : selectedInitiativeId
    };
    return formatWhatsAppMessage(candidate, candidateInits, options);
  }, [
    candidate,
    candidateInits,
    audienceType,
    recipientName,
    customNote,
    includeBadges,
    includeMilestones,
    includeImpactKPIs,
    includeContactInfo,
    selectedInitiativeId
  ]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedMessage);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleOpenWhatsApp = () => {
    const waUrl = createWhatsAppShareLink(targetPhone.trim() || undefined, formattedMessage);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const audiencePresets: {
    id: WhatsAppAudienceType;
    label: string;
    icon: React.ReactNode;
    description: string;
    defaultTargetPlaceholder: string;
  }[] = [
    {
      id: 'dkm',
      label: 'Pengurus DKM / Takmir',
      icon: <Building2 className="w-4 h-4 text-[#5A7D6F]" />,
      description: 'Format takzim & formal, fokus sinergi masjid & kepatuhan syariah.',
      defaultTargetPlaceholder: `Misal: Ust. H. Abdullah - Ketua DKM ${candidate.targetMasjid || ''}`
    },
    {
      id: 'mitra',
      label: 'Mitra UMKM / Komunitas',
      icon: <Users className="w-4 h-4 text-amber-700" />,
      description: 'Format kemitraan & pemberdayaan usaha mikro jamaah.',
      defaultTargetPlaceholder: 'Misal: Bpk. Ridwan - Sentra Kuliner Berkah'
    },
    {
      id: 'board',
      label: 'Dewan Pembina / Korwil',
      icon: <Briefcase className="w-4 h-4 text-slate-700" />,
      description: 'Executive summary & evaluasi KPI berkala wilayah.',
      defaultTargetPlaceholder: 'Misal: Tim Koordinator Wilayah Jabar'
    },
    {
      id: 'jamaah',
      label: 'Jamaah & Majelis Taklim',
      icon: <Share2 className="w-4 h-4 text-emerald-700" />,
      description: 'Bahasa santun & kabar gembira partisipasi umat.',
      defaultTargetPlaceholder: 'Misal: Jamaah Subuh Masjid Binaan'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white border border-[#DCD7C9] rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 bg-[#FAF8F2] border-b border-[#DCD7C9] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#25D366]/15 border-2 border-[#25D366]/40 text-[#128C7E] flex items-center justify-center shadow-xs">
              <MessageCircle className="w-6 h-6 text-[#25D366]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-[#2C3333] tracking-tight">
                  Bagikan Ringkasan Inisiatif & Capaian ke WhatsApp
                </h2>
                <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#25D366]/15 text-[#128C7E] border border-[#25D366]/30">
                  Format WhatsApp Terstruktur
                </span>
              </div>
              <p className="text-xs text-[#596565] mt-0.5">
                Kirimkan laporan kemajuan inisiatif 4B kepada pengurus DKM, mitra binaan, atau pimpinan wilayah secara instan.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#7F8D8D] hover:text-[#2C3333] hover:bg-[#EFECE1] transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Split into Settings / Customization & Live Preview */}
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto max-h-[calc(92vh-150px)]">
          {/* Left Column: Customization Controls */}
          <div className="lg:col-span-6 space-y-4">
            {/* Scope Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-[#2C3333] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#5A7D6F]" /> Cakupan Laporan yang Dibagikan
              </label>
              <select
                value={selectedInitiativeId}
                onChange={(e) => setSelectedInitiativeId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] bg-white text-xs font-semibold text-[#2C3333] focus:outline-none focus:ring-2 focus:ring-[#5A7D6F]"
              >
                <option value="all">🌟 Seluruh Ringkasan Inisiatif & Lencana 4B ({candidateInits.length} Program)</option>
                <optgroup label="Pilih Inisiatif Spesifik:">
                  {candidateInits.map((init) => (
                    <option key={init.id} value={init.id}>
                      📌 [{init.pillar}] {init.title} ({init.progressPercentage}% - {init.status})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Audience Preset Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-[#2C3333] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#5A7D6F]" /> Target Audiens & Gaya Bahasa
              </label>
              <div className="grid grid-cols-2 gap-2">
                {audiencePresets.map((preset) => {
                  const isSelected = audienceType === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setAudienceType(preset.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#5A7D6F]/10 border-[#5A7D6F] ring-1 ring-[#5A7D6F]'
                          : 'bg-[#FAF8F2] border-[#DCD7C9] hover:bg-[#EFECE1]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {preset.icon}
                        <span className={`text-xs font-black leading-tight ${isSelected ? 'text-[#385046]' : 'text-[#2C3333]'}`}>
                          {preset.label}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#596565] mt-1 line-clamp-1">
                        {preset.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recipient Details & Phone Destination */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#596565] flex items-center gap-1">
                  <User className="w-3 h-3 text-[#7F8D8D]" /> Nama Penerima (Opsional)
                </label>
                <input
                  type="text"
                  placeholder={audiencePresets.find(p => p.id === audienceType)?.defaultTargetPlaceholder || 'Nama pengurus/mitra'}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DCD7C9] bg-white text-xs text-[#2C3333] focus:outline-none focus:ring-1 focus:ring-[#5A7D6F]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#596565] flex items-center gap-1">
                  <Phone className="w-3 h-3 text-[#7F8D8D]" /> Nomor WhatsApp Tujuan
                </label>
                <input
                  type="tel"
                  placeholder="Misal: 08123456789 atau kosongkan"
                  value={targetPhone}
                  onChange={(e) => setTargetPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DCD7C9] bg-white text-xs text-[#2C3333] focus:outline-none focus:ring-1 focus:ring-[#5A7D6F]"
                />
              </div>
            </div>

            {/* Custom Opening Note / Memo */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#596565] flex items-center gap-1">
                <FileText className="w-3 h-3 text-[#7F8D8D]" /> Catatan Tambahan / Pengantar Fasilitator (Opsional)
              </label>
              <textarea
                rows={2}
                placeholder="Tuliskan catatan khusus, permohonan waktu temu, atau highlight agenda pekan ini..."
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#DCD7C9] bg-white text-xs text-[#2C3333] focus:outline-none focus:ring-1 focus:ring-[#5A7D6F] resize-none"
              />
            </div>

            {/* Toggle Inclusion Modules */}
            <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#DCD7C9] space-y-2">
              <span className="text-[11px] font-black text-[#2C3333] uppercase tracking-wider block">
                Komponen Isi Pesan:
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeImpactKPIs}
                    onChange={(e) => setIncludeImpactKPIs(e.target.checked)}
                    className="w-4 h-4 rounded text-[#5A7D6F] accent-[#5A7D6F] cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-[#2C3333]">Ringkasan Metrik KPI</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeBadges}
                    onChange={(e) => setIncludeBadges(e.target.checked)}
                    className="w-4 h-4 rounded text-[#5A7D6F] accent-[#5A7D6F] cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-[#2C3333]">Lencana 4B Diraih</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeMilestones}
                    onChange={(e) => setIncludeMilestones(e.target.checked)}
                    className="w-4 h-4 rounded text-[#5A7D6F] accent-[#5A7D6F] cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-[#2C3333]">Checklist Tahapan Aksi</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeContactInfo}
                    onChange={(e) => setIncludeContactInfo(e.target.checked)}
                    className="w-4 h-4 rounded text-[#5A7D6F] accent-[#5A7D6F] cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-[#2C3333]">Kontak Fasilitator & Tautan</span>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Live WhatsApp Bubble Preview */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-black text-[#2C3333] flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" /> Pratinjau Tampilan Pesan WhatsApp
                </span>
                <span className="text-[10px] font-bold text-[#7F8D8D] bg-slate-100 px-2 py-0.5 rounded-full">
                  {formattedMessage.length} Karakter
                </span>
              </div>

              {/* Simulated WhatsApp Wallpaper and Bubble */}
              <div className="bg-[#E5DDD5] p-3.5 sm:p-4 rounded-2xl border border-[#D5CBC1] max-h-[380px] overflow-y-auto custom-scrollbar relative shadow-inner">
                {/* Simulated Bubble */}
                <div className="bg-[#DCF8C6] text-[#075E54] p-3.5 rounded-2xl rounded-tr-none shadow-md border border-[#c0e8a7] space-y-2 text-xs relative">
                  {/* WhatsApp Header stamp */}
                  <div className="flex items-center justify-between border-b border-[#c4e8ab] pb-1.5 text-[10px] text-[#128C7E] font-bold">
                    <span>Ekosistem Masjid ABDICity</span>
                    <span>Format WhatsApp Web</span>
                  </div>

                  {/* Formatted Text Content */}
                  <pre className="whitespace-pre-wrap font-sans text-xs text-[#111B21] leading-relaxed select-text">
                    {formattedMessage}
                  </pre>

                  <div className="text-right text-[10px] text-[#667781] pt-1">
                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ✓✓
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons: Direct WA & Copy Text */}
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className={`py-3 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isCopied
                    ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                    : 'bg-[#FAF8F2] hover:bg-[#EFECE1] border-[#DCD7C9] text-[#2C3333]'
                }`}
              >
                {isCopied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" />
                    <span>Tersalin ke Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#5A7D6F]" />
                    <span>Salin Format Pesan</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenWhatsApp}
                className="py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
                <span>
                  {targetPhone.trim() ? `Kirim ke WA (${formatCleanPhoneNumber(targetPhone)})` : 'Buka WhatsApp & Kirim'}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
