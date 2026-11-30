import React, { useState, useEffect, useRef } from 'react';
import {
  Zap,
  Plus,
  PlusCircle,
  ShieldCheck,
  MessageCircle,
  X,
  Send,
  CheckCircle2,
  Calendar,
  Layers,
  User,
  Building2,
  Store,
  ChevronRight,
  AlertCircle,
  Clock,
  Sparkles,
  FileCheck2,
  HelpCircle,
  Phone,
  Mail,
  Copy,
  ExternalLink,
  MessageSquare,
  Check
} from 'lucide-react';
import {
  CandidateApplication,
  FacilitatorInitiative,
  ShariaAuditItem,
  MasjidPartner,
  UmkmBinaan,
  Pillar4B,
  InitiativePriority,
  InitiativeMilestone
} from '../types';

interface QuickActionsFloatingMenuProps {
  candidates: CandidateApplication[];
  masjidList: MasjidPartner[];
  umkmList: UmkmBinaan[];
  initiatives: FacilitatorInitiative[];
  onAddInitiative?: (newInit: FacilitatorInitiative) => void;
  onAddAudit?: (newAudit: ShariaAuditItem) => void;
  onNavigate: (viewId: string) => void;
  onSelectFacilitator?: (candidateId: string) => void;
}

export const QuickActionsFloatingMenu: React.FC<QuickActionsFloatingMenuProps> = ({
  candidates,
  masjidList,
  umkmList,
  initiatives,
  onAddInitiative,
  onAddAudit,
  onNavigate,
  onSelectFacilitator
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<'initiative' | 'audit' | 'message' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  // Close floating speed dial on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  // Handle escape key to close menu/modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeModal) {
          setActiveModal(null);
        } else if (isOpen) {
          setIsOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, isOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // -------------------------------------------------------------
  // 1. STATE & HANDLERS: ADD NEW INITIATIVE
  // -------------------------------------------------------------
  const [initForm, setInitForm] = useState({
    title: '',
    pillar: 'Berdakwah' as Pillar4B,
    facilitatorId: candidates[0]?.id || 'cand-01',
    targetEntity: '',
    description: '',
    priority: 'Tinggi' as InitiativePriority,
    startDate: new Date().toISOString().slice(0, 10),
    targetCompletionDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    impactMetricLabel: 'Penerima Manfaat / Jamaah',
    impactMetricValue: '100 Jamaah',
    milestones: [
      { id: 'ms-1', label: 'Koordinasi Awal dengan Pihak Pengurus', completed: true },
      { id: 'ms-2', label: 'Sosialisasi & Pelaksanaan Program Tahap I', completed: false },
      { id: 'ms-3', label: 'Evaluasi & Pendampingan Keberlanjutan Mandiri', completed: false }
    ]
  });

  const handlePillarChangeInInit = (newPillar: Pillar4B) => {
    let defaultMetricLabel = 'Penerima Manfaat';
    let defaultMetricVal = '50 Jamaah';
    let targetSuggestion = '';

    if (newPillar === 'Berdakwah') {
      defaultMetricLabel = 'Jamaah Mengikuti Kajian';
      defaultMetricVal = '120 Jamaah Aktif';
      targetSuggestion = masjidList[0]?.name || 'Majelis Taklim Al-Kautsar';
    } else if (newPillar === 'Bersyariah') {
      defaultMetricLabel = 'Akad Bebas Riba Tuntas';
      defaultMetricVal = '100% Akad Terverifikasi';
      targetSuggestion = umkmList[0]?.businessName || 'Koperasi Syariah Al-Ikhlas';
    } else if (newPillar === 'Berjamaah') {
      defaultMetricLabel = 'Masjid Berjejaring Aktif';
      defaultMetricVal = '5 DKM Terintegrasi';
      targetSuggestion = masjidList[1]?.name || 'Forum DKM Kecamatan';
    } else if (newPillar === 'Bermuamalah') {
      defaultMetricLabel = 'Peningkatan Omzet Halal';
      defaultMetricVal = '+25% Omzet Bulanan';
      targetSuggestion = umkmList[1]?.businessName || 'Sentra Kuliner Halal Binaan';
    }

    setInitForm(prev => ({
      ...prev,
      pillar: newPillar,
      impactMetricLabel: defaultMetricLabel,
      impactMetricValue: defaultMetricVal,
      targetEntity: prev.targetEntity || targetSuggestion
    }));
  };

  const handleAddMilestone = () => {
    const nextId = `ms-${Date.now()}`;
    setInitForm(prev => ({
      ...prev,
      milestones: [...prev.milestones, { id: nextId, label: '', completed: false }]
    }));
  };

  const handleMilestoneTextChange = (id: string, label: string) => {
    setInitForm(prev => ({
      ...prev,
      milestones: prev.milestones.map(m => m.id === id ? { ...m, label } : m)
    }));
  };

  const handleRemoveMilestone = (id: string) => {
    if (initForm.milestones.length <= 1) return;
    setInitForm(prev => ({
      ...prev,
      milestones: prev.milestones.filter(m => m.id !== id)
    }));
  };

  const handleSubmitInitiative = (e: React.FormEvent) => {
    e.preventDefault();
    if (!initForm.title.trim()) return;

    const assignedFacilitator = candidates.find(c => c.id === initForm.facilitatorId) || candidates[0];

    const newInitiative: FacilitatorInitiative = {
      id: `init-${Date.now()}`,
      facilitatorId: assignedFacilitator?.id || 'cand-01',
      facilitatorName: assignedFacilitator?.fullName || 'Fasilitator Lapangan',
      title: initForm.title.trim(),
      pillar: initForm.pillar,
      targetEntity: initForm.targetEntity.trim() || 'Komunitas Muslim Binaan',
      description: initForm.description.trim() || `Inisiatif pemberdayaan pilar ${initForm.pillar} untuk kemaslahatan umat.`,
      status: 'Sedang Berjalan',
      progressPercentage: 25,
      startDate: initForm.startDate,
      targetCompletionDate: initForm.targetCompletionDate,
      priority: initForm.priority,
      impactMetric: {
        label: initForm.impactMetricLabel.trim() || 'Penerima Manfaat',
        value: initForm.impactMetricValue.trim() || '100% Selesai'
      },
      milestones: initForm.milestones
        .filter(m => m.label.trim().length > 0)
        .map(m => ({ ...m, label: m.label.trim() })),
      notes: `Inisiatif baru dibuat melalui Quick Actions Command pada ${new Date().toLocaleDateString('id-ID')}.`,
      lastUpdated: 'Baru saja'
    };

    if (onAddInitiative) {
      onAddInitiative(newInitiative);
    }
    setActiveModal(null);
    showToast(`Inisiatif "${newInitiative.title}" berhasil ditambahkan ke Pilar ${newInitiative.pillar}!`);
  };

  // -------------------------------------------------------------
  // 2. STATE & HANDLERS: QUICK SHARIA AUDIT
  // -------------------------------------------------------------
  const [auditForm, setAuditForm] = useState({
    businessOrEventName: umkmList[0]?.businessName || 'Kedai Berkah Barokah',
    ownerName: umkmList[0]?.ownerName || 'H. Sulaiman',
    category: 'UMKM Makanan/Minuman' as ShariaAuditItem['category'],
    akadType: 'Murabahah' as ShariaAuditItem['akadType'],
    complianceScore: 95,
    checkRiba: true,
    checkGharar: true,
    checkMaysir: true,
    checkHalalSop: true,
    verifierFacilitator: candidates[0]?.fullName || 'Ustadz Hilman Fauzi',
    fatwaReference: 'Fatwa DSN-MUI No. 04/DSN-MUI/IV/2000 (Murabahah)',
    auditNotes: 'Akad transparan, margin disepakati di muka tanpa denda keterlambatan ribawi.'
  });

  const handleAkadChange = (newAkad: ShariaAuditItem['akadType']) => {
    let fatwa = 'Fatwa DSN-MUI Terkait Akad Syariah';
    if (newAkad === 'Murabahah') fatwa = 'Fatwa DSN-MUI No. 04/DSN-MUI/IV/2000 (Murabahah)';
    else if (newAkad === 'Mudharabah') fatwa = 'Fatwa DSN-MUI No. 07/DSN-MUI/IV/2000 (Mudharabah)';
    else if (newAkad === 'Musyarakah') fatwa = 'Fatwa DSN-MUI No. 08/DSN-MUI/IV/2000 (Musyarakah)';
    else if (newAkad === 'Ijarah') fatwa = 'Fatwa DSN-MUI No. 09/DSN-MUI/IV/2000 (Ijarah)';
    else if (newAkad === 'Qardhul Hasan') fatwa = 'Fatwa DSN-MUI No. 19/DSN-MUI/IV/2001 (Al-Qardh)';
    else if (newAkad === 'Wakalah bil Ujrah') fatwa = 'Fatwa DSN-MUI No. 52/DSN-MUI/III/2006 (Wakalah)';

    setAuditForm(prev => ({
      ...prev,
      akadType: newAkad,
      fatwaReference: fatwa
    }));
  };

  const handleSubmitAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!auditForm.businessOrEventName.trim()) return;

    // Calculate score based on checklist
    let score = 70;
    if (auditForm.checkRiba) score += 10;
    if (auditForm.checkGharar) score += 10;
    if (auditForm.checkMaysir) score += 5;
    if (auditForm.checkHalalSop) score += 5;

    const complianceStatus: ShariaAuditItem['complianceStatus'] = 
      score >= 90 ? 'Lolos Kaffah' : score >= 75 ? 'Catatan Perbaikan' : 'Perlu Penyesuaian Akad';

    const newAudit: ShariaAuditItem = {
      id: `audit-${Date.now()}`,
      businessOrEventName: auditForm.businessOrEventName.trim(),
      ownerName: auditForm.ownerName.trim() || 'Pengelola Usaha',
      category: auditForm.category,
      akadType: auditForm.akadType,
      complianceStatus,
      complianceScore: score,
      ribaRisk: auditForm.checkRiba ? 'Nihil (Aman)' : 'Tinggi (Terkoreksi)',
      ghararRisk: auditForm.checkGharar ? 'Transparan' : 'Perlu Rincian',
      fatwaReference: auditForm.fatwaReference,
      auditNotes: auditForm.auditNotes.trim() || 'Verifikasi kepatuhan syariah lapangan selesai dilaksanakan.',
      verifierFacilitator: auditForm.verifierFacilitator,
      date: new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })
    };

    if (onAddAudit) {
      onAddAudit(newAudit);
    }
    setActiveModal(null);
    showToast(`Audit Syariah untuk "${newAudit.businessOrEventName}" berhasil disimpan (Skor: ${newAudit.complianceScore}% - ${newAudit.complianceStatus})!`);
  };

  // -------------------------------------------------------------
  // 3. STATE & HANDLERS: MESSAGE FACILITATOR
  // -------------------------------------------------------------
  const [msgForm, setMsgForm] = useState({
    recipientId: candidates[0]?.id || 'cand-01',
    channel: 'whatsapp' as 'whatsapp' | 'internal' | 'email',
    templateKey: 'reminder',
    messageText: `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\nMohon bantuannya untuk mengupdate progres milestone inisiatif 4B pekan ini pada dasbor Islamicity Facilitator.\n\nJazakumullah Khairan Katsiran.`
  });

  const templates: Record<string, { label: string; text: (name: string) => string }> = {
    reminder: {
      label: 'Pengingat Milestone Inisiatif',
      text: (name) => `Assalamu'alaikum Wr. Wb. Ustadz/Ustadzah ${name},\n\nMohon bantuannya untuk mengupdate milestone inisiatif 4B lapangan dan capaian jamaah/UMKM binaan pekan ini di dasbor ABDICity.\n\nSemoga Allah berkahi ikhtiar dakwah antum. Wassalamu'alaikum.`
    },
    audit: {
      label: 'Jadwal Verifikasi Audit Syariah',
      text: (name) => `Assalamu'alaikum Wr. Wb. Ustadz/Ustadzah ${name},\n\nTerjadwal agenda verifikasi akad syariah dan sertifikasi halal UMKM binaan di wilayah antum. Mohon koordinasi dan konfirmasi jadwal kunjungan lapangannya.\n\nJazakumullah Khairan.`
    },
    congrats: {
      label: 'Apresiasi Capaian KPI Kaffah',
      text: (name) => `Assalamu'alaikum Wr. Wb. Akhi/Ukhti ${name},\n\nBarakallahu fiikum atas tuntasnya inisiatif 4B Kaffah pekan ini dengan skor kepatuhan dan dampak prima! Terus tebarkan manfaat bagi umat.\n\nSalam Kaffah Berdaya!`
    },
    coordination: {
      label: 'Koordinasi Kemitraan DKM Masjid',
      text: (name) => `Assalamu'alaikum Wr. Wb. Ustadz ${name},\n\nAda permohonan kemitraan dan digitalisasi kas masjid dari pengurus DKM setempat. Mohon dapat dijadwalkan silaturahmi tindak lanjut.\n\nSyukran wa jazakumullah.`
    }
  };

  const handleTemplateSelect = (tKey: string) => {
    const selectedFac = candidates.find(c => c.id === msgForm.recipientId) || candidates[0];
    const facName = selectedFac ? selectedFac.fullName : 'Fasilitator';
    const genText = templates[tKey]?.text(facName) || '';
    setMsgForm(prev => ({
      ...prev,
      templateKey: tKey,
      messageText: genText
    }));
  };

  const handleRecipientChange = (newRecId: string) => {
    const selectedFac = candidates.find(c => c.id === newRecId) || candidates[0];
    const facName = selectedFac ? selectedFac.fullName : 'Fasilitator';
    const genText = templates[msgForm.templateKey]?.text(facName) || msgForm.messageText;
    setMsgForm(prev => ({
      ...prev,
      recipientId: newRecId,
      messageText: genText
    }));
  };

  const handleSendMessage = () => {
    const selectedFac = candidates.find(c => c.id === msgForm.recipientId) || candidates[0];
    if (!selectedFac) return;

    if (msgForm.channel === 'whatsapp') {
      let rawPhone = selectedFac.phone.replace(/[^0-9]/g, '');
      if (rawPhone.startsWith('0')) {
        rawPhone = '62' + rawPhone.slice(1);
      } else if (!rawPhone.startsWith('62')) {
        rawPhone = '6281234567890';
      }
      const encodedMsg = encodeURIComponent(msgForm.messageText);
      const waUrl = `https://wa.me/${rawPhone}?text=${encodedMsg}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast(`Pesan WhatsApp disiapkan untuk ${selectedFac.fullName} (${selectedFac.phone})!`);
    } else {
      showToast(`Notifikasi pesan internal berhasil terkirim ke ${selectedFac.fullName}!`);
    }

    setActiveModal(null);
  };

  return (
    <>
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#2C3333] text-white border border-[#5A7D6F] px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 max-w-md">
          <div className="w-7 h-7 rounded-full bg-[#5A7D6F] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-xs font-semibold text-[#FDFCF8] flex-1">{toastMessage}</p>
          <button
            onClick={() => setToastMessage(null)}
            className="text-[#DCD7C9] hover:text-white text-xs font-bold px-2 py-1 rounded-lg hover:bg-white/10"
          >
            ✕
          </button>
        </div>
      )}

      {/* Floating Speed Dial Container */}
      <div 
        ref={menuRef}
        id="quick-actions-floating-container"
        className="fixed bottom-6 right-6 z-40 sm:bottom-8 sm:right-8 flex flex-col items-end gap-3"
      >
        {/* Floating Menu Popover Options (when opened) */}
        {isOpen && (
          <div className="flex flex-col items-end gap-2.5 mb-1 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="bg-white border border-[#DCD7C9] rounded-2xl shadow-2xl p-2 w-72 sm:w-80 space-y-1.5 backdrop-blur-sm">
              <div className="px-3 py-1.5 border-b border-[#DCD7C9]/60 flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#596565] uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#A27B5C]" /> Quick Actions
                </span>
                <span className="text-[10px] text-[#7F8D8D]">Pintasan Ekosistem</span>
              </div>

              {/* Action 1: Add New Initiative */}
              <button
                id="quick-action-add-initiative"
                onClick={() => {
                  setIsOpen(false);
                  setActiveModal('initiative');
                }}
                className="w-full text-left p-2.5 rounded-xl hover:bg-[#FAF8F2] flex items-center gap-3 transition-colors cursor-pointer group border border-transparent hover:border-[#5A7D6F]/30"
              >
                <div className="w-9 h-9 rounded-xl bg-[#5A7D6F]/15 text-[#385046] flex items-center justify-center group-hover:bg-[#5A7D6F] group-hover:text-white transition-all shrink-0">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#2C3333] group-hover:text-[#5A7D6F] transition-colors flex items-center justify-between">
                    Add New Initiative
                    <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-[#5A7D6F]" />
                  </p>
                  <p className="text-[11px] text-[#7F8D8D] truncate">
                    Buat program inisiatif 4B untuk fasilitator
                  </p>
                </div>
              </button>

              {/* Action 2: Quick Audit */}
              <button
                id="quick-action-quick-audit"
                onClick={() => {
                  setIsOpen(false);
                  setActiveModal('audit');
                }}
                className="w-full text-left p-2.5 rounded-xl hover:bg-[#FAF8F2] flex items-center gap-3 transition-colors cursor-pointer group border border-transparent hover:border-[#3F4E4F]/30"
              >
                <div className="w-9 h-9 rounded-xl bg-[#3F4E4F]/15 text-[#2C3333] flex items-center justify-center group-hover:bg-[#3F4E4F] group-hover:text-white transition-all shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#2C3333] group-hover:text-[#3F4E4F] transition-colors flex items-center justify-between">
                    Quick Audit Syariah
                    <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-[#3F4E4F]" />
                  </p>
                  <p className="text-[11px] text-[#7F8D8D] truncate">
                    Verifikasi akad & kepatuhan DSN UMKM/Masjid
                  </p>
                </div>
              </button>

              {/* Action 3: Message Facilitator */}
              <button
                id="quick-action-message-facilitator"
                onClick={() => {
                  setIsOpen(false);
                  setActiveModal('message');
                }}
                className="w-full text-left p-2.5 rounded-xl hover:bg-[#FAF8F2] flex items-center gap-3 transition-colors cursor-pointer group border border-transparent hover:border-[#A27B5C]/30"
              >
                <div className="w-9 h-9 rounded-xl bg-[#A27B5C]/15 text-[#886447] flex items-center justify-center group-hover:bg-[#A27B5C] group-hover:text-white transition-all shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#2C3333] group-hover:text-[#A27B5C] transition-colors flex items-center justify-between">
                    Message Facilitator
                    <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-[#A27B5C]" />
                  </p>
                  <p className="text-[11px] text-[#7F8D8D] truncate">
                    Kirim pesan cepat WhatsApp / Arahan
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Primary Main Floating Action Button */}
        <button
          id="quick-actions-trigger-btn"
          onClick={() => setIsOpen(!isOpen)}
          className={`h-12 px-4 rounded-full flex items-center gap-2.5 shadow-2xl font-bold text-xs transition-all duration-300 cursor-pointer ${
            isOpen
              ? 'bg-[#2C3333] text-white hover:bg-[#1E2323] ring-4 ring-[#5A7D6F]/30'
              : 'bg-[#5A7D6F] text-white hover:bg-[#48665A] ring-4 ring-[#5A7D6F]/20 hover:shadow-emerald-900/30 hover:scale-105'
          }`}
          title="Buka Menu Quick Actions"
        >
          {isOpen ? (
            <>
              <X className="w-5 h-5 transition-transform rotate-90" />
              <span>Tutup Menu</span>
            </>
          ) : (
            <>
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="tracking-wide">Quick Actions</span>
            </>
          )}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: ADD NEW INITIATIVE                                               */}
      {/* ========================================================================= */}
      {activeModal === 'initiative' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-white border border-[#DCD7C9] rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden my-8 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-[#3F4E4F] text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#5A7D6F] flex items-center justify-center text-white shadow-inner">
                  <PlusCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black tracking-tight">Add New 4B Initiative</h3>
                  <p className="text-xs text-[#DCD7C9]">
                    Buat program inisiatif baru untuk dieksekusi fasilitator lapangan
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitInitiative} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Pillar 4B Selection */}
              <div>
                <label className="block text-xs font-bold text-[#2C3333] mb-2">
                  Pilih Pilar 4B Kaffah <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Berdakwah', 'Bersyariah', 'Berjamaah', 'Bermuamalah'] as Pillar4B[]).map(pillar => (
                    <button
                      key={pillar}
                      type="button"
                      onClick={() => handlePillarChangeInInit(pillar)}
                      className={`p-3 rounded-xl text-xs font-bold text-center border transition-all cursor-pointer ${
                        initForm.pillar === pillar
                          ? pillar === 'Berdakwah'
                            ? 'bg-[#5A7D6F] text-white border-[#5A7D6F] shadow-xs'
                            : pillar === 'Bersyariah'
                            ? 'bg-[#3F4E4F] text-white border-[#3F4E4F] shadow-xs'
                            : pillar === 'Berjamaah'
                            ? 'bg-[#8F7D6B] text-white border-[#8F7D6B] shadow-xs'
                            : 'bg-[#A27B5C] text-white border-[#A27B5C] shadow-xs'
                          : 'bg-[#FAF8F2] text-[#596565] border-[#DCD7C9] hover:border-[#7F8D8D]'
                      }`}
                    >
                      {pillar}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title & Target Entity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">
                    Judul Inisiatif <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={initForm.title}
                    onChange={e => setInitForm({ ...initForm, title: e.target.value })}
                    placeholder="Contoh: Digitalisasi Kas & Akuntansi Masjid Al-Ikhlas"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#5A7D6F] bg-[#FAF8F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">
                    Entitas Sasaran / Komunitas Mitra <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={initForm.targetEntity}
                    onChange={e => setInitForm({ ...initForm, targetEntity: e.target.value })}
                    placeholder="Contoh: DKM Masjid Al-Hidayah / UMKM Barokah"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#5A7D6F] bg-[#FAF8F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">
                    Fasilitator Penanggung Jawab <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={initForm.facilitatorId}
                    onChange={e => setInitForm({ ...initForm, facilitatorId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#5A7D6F] bg-[#FAF8F2]"
                  >
                    {candidates.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.fullName} ({c.city} - {c.status})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Priority & Timeline */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Prioritas</label>
                  <select
                    value={initForm.priority}
                    onChange={e => setInitForm({ ...initForm, priority: e.target.value as InitiativePriority })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#5A7D6F] bg-[#FAF8F2]"
                  >
                    <option value="Tinggi">Tinggi (High Impact)</option>
                    <option value="Sedang">Sedang (Standard)</option>
                    <option value="Rendah">Rendah (Maintenance)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Tanggal Mulai</label>
                  <input
                    type="date"
                    value={initForm.startDate}
                    onChange={e => setInitForm({ ...initForm, startDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#5A7D6F] bg-[#FAF8F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Target Selesai</label>
                  <input
                    type="date"
                    value={initForm.targetCompletionDate}
                    onChange={e => setInitForm({ ...initForm, targetCompletionDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#5A7D6F] bg-[#FAF8F2]"
                  />
                </div>
              </div>

              {/* Impact Metric & Description */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Label Metrik Dampak</label>
                  <input
                    type="text"
                    value={initForm.impactMetricLabel}
                    onChange={e => setInitForm({ ...initForm, impactMetricLabel: e.target.value })}
                    placeholder="Contoh: Jamaah Terlatih"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#5A7D6F] bg-[#FAF8F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Target Capaian Metrik</label>
                  <input
                    type="text"
                    value={initForm.impactMetricValue}
                    onChange={e => setInitForm({ ...initForm, impactMetricValue: e.target.value })}
                    placeholder="Contoh: 150 Jamaah"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#5A7D6F] bg-[#FAF8F2]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Deskripsi & Ruang Lingkup Program</label>
                  <textarea
                    rows={2}
                    value={initForm.description}
                    onChange={e => setInitForm({ ...initForm, description: e.target.value })}
                    placeholder="Rincian tujuan dan langkah strategis pelaksanaan di lapangan..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#5A7D6F] bg-[#FAF8F2]"
                  />
                </div>
              </div>

              {/* Milestones Builder */}
              <div className="space-y-2 pt-1 border-t border-[#DCD7C9]">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#2C3333] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#5A7D6F]" /> Tahapan / Milestone Inisiatif
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMilestone}
                    className="text-[11px] font-bold text-[#5A7D6F] hover:text-[#48665A] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Tambah Tahap
                  </button>
                </div>

                <div className="space-y-2">
                  {initForm.milestones.map((ms, index) => (
                    <div key={ms.id} className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#FAF8F2] border border-[#DCD7C9] text-[#7F8D8D] text-[10px] font-bold flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <input
                        type="text"
                        value={ms.label}
                        onChange={e => handleMilestoneTextChange(ms.id, e.target.value)}
                        placeholder={`Tahap ${index + 1}...`}
                        className="flex-1 px-3 py-2 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-1 focus:ring-[#5A7D6F] bg-[#FAF8F2]"
                      />
                      {initForm.milestones.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMilestone(ms.id)}
                          className="text-[#7F8D8D] hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#DCD7C9] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs font-bold text-[#596565] hover:bg-[#FAF8F2] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Simpan Inisiatif</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: QUICK AUDIT SYARIAH                                              */}
      {/* ========================================================================= */}
      {activeModal === 'audit' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-white border border-[#DCD7C9] rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden my-8 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-[#2C3333] text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#3F4E4F] flex items-center justify-center text-white shadow-inner">
                  <ShieldCheck className="w-6 h-6 text-[#5A7D6F]" />
                </div>
                <div>
                  <h3 className="text-lg font-black tracking-tight">Quick Sharia & Akad Audit</h3>
                  <p className="text-xs text-[#DCD7C9]">
                    Verifikasi kepatuhan syariah transaksi UMKM, Masjid, & Koperasi Binaan
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitAudit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">
                    Nama Usaha / Objek Audit <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={auditForm.businessOrEventName}
                    onChange={e => setAuditForm({ ...auditForm, businessOrEventName: e.target.value })}
                    placeholder="Contoh: Katering Barokah Halal / Kas Masjid"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#3F4E4F] bg-[#FAF8F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">
                    Pemilik / Penanggung Jawab
                  </label>
                  <input
                    type="text"
                    value={auditForm.ownerName}
                    onChange={e => setAuditForm({ ...auditForm, ownerName: e.target.value })}
                    placeholder="Nama Pengurus / Pemilik Usaha"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#3F4E4F] bg-[#FAF8F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Kategori Entitas</label>
                  <select
                    value={auditForm.category}
                    onChange={e => setAuditForm({ ...auditForm, category: e.target.value as ShariaAuditItem['category'] })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#3F4E4F] bg-[#FAF8F2]"
                  >
                    <option value="UMKM Makanan/Minuman">UMKM Makanan / Minuman</option>
                    <option value="Jasa & Kerajinan">Jasa & Kerajinan</option>
                    <option value="Koperasi Masjid">Koperasi Masjid / Kas DKM</option>
                    <option value="Pembiayaan Modal Bergulir">Pembiayaan Modal Bergulir</option>
                    <option value="Event Komunitas">Event Komunitas</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Skema Akad Utama</label>
                  <select
                    value={auditForm.akadType}
                    onChange={e => handleAkadChange(e.target.value as ShariaAuditItem['akadType'])}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#3F4E4F] bg-[#FAF8F2]"
                  >
                    <option value="Murabahah">Murabahah (Jual Beli Margin Transparan)</option>
                    <option value="Mudharabah">Mudharabah (Bagi Hasil Usaha Kemitraan)</option>
                    <option value="Musyarakah">Musyarakah (Kerjasama Modal Bersama)</option>
                    <option value="Ijarah">Ijarah (Sewa Menyewa / Jasa Layanan)</option>
                    <option value="Qardhul Hasan">Qardhul Hasan (Pinjaman Kebajikan Tanpa Bunga)</option>
                    <option value="Wakalah bil Ujrah">Wakalah bil Ujrah (Kuasa Jasa Perwakilan)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Rujukan Fatwa DSN-MUI</label>
                  <input
                    type="text"
                    value={auditForm.fatwaReference}
                    onChange={e => setAuditForm({ ...auditForm, fatwaReference: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#3F4E4F] bg-[#FAF8F2]"
                  />
                </div>
              </div>

              {/* Compliance Checklist */}
              <div className="p-4 rounded-2xl bg-[#FAF8F2] border border-[#DCD7C9] space-y-2.5">
                <p className="text-xs font-bold text-[#2C3333] flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-[#5A7D6F]" /> Indikator Kepatuhan Syariah Lapangan (Checklist)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <label className="flex items-start gap-2.5 text-xs text-[#2C3333] cursor-pointer p-2 rounded-xl bg-white border border-[#DCD7C9]">
                    <input
                      type="checkbox"
                      checked={auditForm.checkRiba}
                      onChange={e => setAuditForm({ ...auditForm, checkRiba: e.target.checked })}
                      className="mt-0.5 rounded text-[#5A7D6F] focus:ring-[#5A7D6F]"
                    />
                    <div>
                      <span className="font-bold block text-[11px]">Bebas Riba</span>
                      <span className="text-[10px] text-[#7F8D8D]">Tanpa bunga & denda keterlambatan ribawi</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-[#2C3333] cursor-pointer p-2 rounded-xl bg-white border border-[#DCD7C9]">
                    <input
                      type="checkbox"
                      checked={auditForm.checkGharar}
                      onChange={e => setAuditForm({ ...auditForm, checkGharar: e.target.checked })}
                      className="mt-0.5 rounded text-[#5A7D6F] focus:ring-[#5A7D6F]"
                    />
                    <div>
                      <span className="font-bold block text-[11px]">Kejelasan Objek & Bebas Gharar</span>
                      <span className="text-[10px] text-[#7F8D8D]">Spesifikasi barang/jasa jelas & transparan</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-[#2C3333] cursor-pointer p-2 rounded-xl bg-white border border-[#DCD7C9]">
                    <input
                      type="checkbox"
                      checked={auditForm.checkMaysir}
                      onChange={e => setAuditForm({ ...auditForm, checkMaysir: e.target.checked })}
                      className="mt-0.5 rounded text-[#5A7D6F] focus:ring-[#5A7D6F]"
                    />
                    <div>
                      <span className="font-bold block text-[11px]">Bebas Maysir / Spekulasi</span>
                      <span className="text-[10px] text-[#7F8D8D]">Nisbah bagi hasil disepakati di awal</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-[#2C3333] cursor-pointer p-2 rounded-xl bg-white border border-[#DCD7C9]">
                    <input
                      type="checkbox"
                      checked={auditForm.checkHalalSop}
                      onChange={e => setAuditForm({ ...auditForm, checkHalalSop: e.target.checked })}
                      className="mt-0.5 rounded text-[#5A7D6F] focus:ring-[#5A7D6F]"
                    />
                    <div>
                      <span className="font-bold block text-[11px]">Bahan Baku & SOP Halal</span>
                      <span className="text-[10px] text-[#7F8D8D]">Higienitas & kehalalan terjamin</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Auditor & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Fasilitator Verifikator</label>
                  <select
                    value={auditForm.verifierFacilitator}
                    onChange={e => setAuditForm({ ...auditForm, verifierFacilitator: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#3F4E4F] bg-[#FAF8F2]"
                  >
                    {candidates.map(c => (
                      <option key={c.id} value={c.fullName}>
                        {c.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Catatan & Rekomendasi Audit Lapangan</label>
                  <textarea
                    rows={2}
                    value={auditForm.auditNotes}
                    onChange={e => setAuditForm({ ...auditForm, auditNotes: e.target.value })}
                    placeholder="Catatan hasil verifikasi dan saran tindak lanjut..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#3F4E4F] bg-[#FAF8F2]"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#DCD7C9] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs font-bold text-[#596565] hover:bg-[#FAF8F2] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#2C3333] hover:bg-[#1E2323] text-white text-xs font-bold shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-[#5A7D6F]" />
                  <span>Simpan Hasil Audit</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: MESSAGE FACILITATOR                                              */}
      {/* ========================================================================= */}
      {activeModal === 'message' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-white border border-[#DCD7C9] rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden my-8 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-[#A27B5C] text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#886447] flex items-center justify-center text-white shadow-inner">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black tracking-tight">Message Facilitator</h3>
                  <p className="text-xs text-[#FDFCF8]/90">
                    Kirim arahan, pengingat milestone, atau apresiasi via WhatsApp / Notifikasi
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Recipient Selector */}
              <div>
                <label className="block text-xs font-bold text-[#2C3333] mb-1.5">
                  Pilih Fasilitator Penerima <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-1.5 bg-[#FAF8F2] rounded-2xl border border-[#DCD7C9]">
                  {candidates.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleRecipientChange(c.id)}
                      className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-2.5 ${
                        msgForm.recipientId === c.id
                          ? 'bg-white border-[#A27B5C] shadow-xs ring-2 ring-[#A27B5C]/20'
                          : 'bg-white/70 border-transparent hover:bg-white'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-full bg-[#FAF8F2] border border-[#DCD7C9] text-[#2C3333] flex items-center justify-center font-bold text-[10px] shrink-0">
                        {c.fullName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#2C3333] truncate">{c.fullName}</p>
                        <p className="text-[10px] text-[#7F8D8D] truncate">{c.city} • {c.phone}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery Channel */}
              <div>
                <label className="block text-xs font-bold text-[#2C3333] mb-1.5">Kanal Pengiriman</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMsgForm({ ...msgForm, channel: 'whatsapp' })}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      msgForm.channel === 'whatsapp'
                        ? 'bg-[#25D366]/15 border-[#25D366] text-[#128C7E] shadow-2xs'
                        : 'bg-[#FAF8F2] border-[#DCD7C9] text-[#596565]'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 text-[#25D366]" />
                    <span>WhatsApp Direct API</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMsgForm({ ...msgForm, channel: 'internal' })}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      msgForm.channel === 'internal'
                        ? 'bg-[#5A7D6F]/15 border-[#5A7D6F] text-[#385046] shadow-2xs'
                        : 'bg-[#FAF8F2] border-[#DCD7C9] text-[#596565]'
                    }`}
                  >
                    <Send className="w-4 h-4 text-[#5A7D6F]" />
                    <span>Notifikasi Internal</span>
                  </button>
                </div>
              </div>

              {/* Quick Template Chips */}
              <div>
                <label className="block text-xs font-bold text-[#2C3333] mb-1.5">
                  Pilih Template Pesan Cepat
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(templates).map(tKey => (
                    <button
                      key={tKey}
                      type="button"
                      onClick={() => handleTemplateSelect(tKey)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                        msgForm.templateKey === tKey
                          ? 'bg-[#A27B5C] text-white border-[#A27B5C] shadow-2xs'
                          : 'bg-[#FAF8F2] text-[#596565] border-[#DCD7C9] hover:bg-[#F0ECE1]'
                      }`}
                    >
                      {templates[tKey].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Body Textarea */}
              <div>
                <label className="block text-xs font-bold text-[#2C3333] mb-1.5">
                  Isi Pesan / Arahan <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={msgForm.messageText}
                  onChange={e => setMsgForm({ ...msgForm, messageText: e.target.value })}
                  placeholder="Ketik pesan arahan atau pengingat..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs focus:outline-none focus:ring-2 focus:ring-[#A27B5C] bg-[#FAF8F2] font-sans"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#DCD7C9] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(msgForm.messageText);
                    showToast('Teks pesan berhasil disalin ke clipboard!');
                  }}
                  className="px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] text-[#596565] hover:text-[#2C3333] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Salin Teks
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-5 py-2.5 rounded-xl border border-[#DCD7C9] text-xs font-bold text-[#596565] hover:bg-[#FAF8F2] transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSendMessage}
                    className={`px-6 py-2.5 rounded-xl text-white text-xs font-bold shadow-xs flex items-center gap-2 transition-all cursor-pointer ${
                      msgForm.channel === 'whatsapp'
                        ? 'bg-[#25D366] hover:bg-[#1ebd5a] text-[#075E54]'
                        : 'bg-[#A27B5C] hover:bg-[#886447]'
                    }`}
                  >
                    {msgForm.channel === 'whatsapp' ? (
                      <>
                        <MessageSquare className="w-4 h-4 text-[#075E54]" />
                        <span className="text-white font-black">Buka WhatsApp</span>
                        <ExternalLink className="w-3.5 h-3.5 text-white/80" />
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Kirim Notifikasi</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
