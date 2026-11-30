import React, { useState } from 'react';
import { 
  ScrollText, 
  Building2, 
  Cpu, 
  MessageSquareHeart, 
  CheckCircle2, 
  HelpCircle, 
  ArrowRight, 
  Play, 
  Send, 
  RefreshCw, 
  Sparkles, 
  TrendingUp, 
  Zap, 
  Bell, 
  Layers, 
  Plus, 
  Check, 
  MessageCircle,
  FileCheck
} from 'lucide-react';
import { 
  MicrolearningModule, 
  LocalPartnerStrategy, 
  DigitalWorkflow, 
  CommunityFeedbackItem 
} from '../types';
import confetti from 'canvas-confetti';

interface CerdasBerdayaEngineProps {
  microlearningList: MicrolearningModule[];
  partnerships: LocalPartnerStrategy[];
  setPartnerships: React.Dispatch<React.SetStateAction<LocalPartnerStrategy[]>>;
  workflows: DigitalWorkflow[];
  setWorkflows: React.Dispatch<React.SetStateAction<DigitalWorkflow[]>>;
  feedbacks: CommunityFeedbackItem[];
  setFeedbacks: React.Dispatch<React.SetStateAction<CommunityFeedbackItem[]>>;
}

export const CerdasBerdayaEngine: React.FC<CerdasBerdayaEngineProps> = ({
  microlearningList,
  partnerships,
  setPartnerships,
  workflows,
  setWorkflows,
  feedbacks,
  setFeedbacks
}) => {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);

  // Microlearning Interactive State
  const [activeModuleId, setActiveModuleId] = useState<string>(microlearningList[0]?.id || '');
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState<boolean>(false);

  // Add Partnership Modal
  const [isAddingPartner, setIsAddingPartner] = useState(false);
  const [newPartner, setNewPartner] = useState({
    stakeholderType: 'Pengurus DKM' as LocalPartnerStrategy['stakeholderType'],
    stakeholderName: '',
    masjidOrArea: '',
    collaborationFocus: '',
    nextMilestone: ''
  });

  // Workflow Trigger Simulator state
  const [simulatingWfId, setSimulatingWfId] = useState<string | null>(null);
  const [lastSimulatedNotice, setLastSimulatedNotice] = useState<string | null>(null);

  // Community Feedback reply state
  const [replyText, setReplyText] = useState<{ [id: string]: string }>({});

  const activeModule = microlearningList.find(m => m.id === activeModuleId) || microlearningList[0];

  const handleQuizSubmit = () => {
    if (selectedQuizOption === null) return;
    setIsQuizSubmitted(true);
    if (selectedQuizOption === activeModule.correctOptionIndex) {
      confetti({ particleCount: 50, spread: 50 });
    }
  };

  const handleTriggerWorkflow = (wfId: string) => {
    setSimulatingWfId(wfId);
    setTimeout(() => {
      setWorkflows(prev =>
        prev.map(w => {
          if (w.id === wfId) {
            return { ...w, executedCount: w.executedCount + 1 };
          }
          return w;
        })
      );
      setSimulatingWfId(null);
      setLastSimulatedNotice(`✓ Alur kerja berhasil dieksekusi & broadcast terkirim otomatis!`);
      setTimeout(() => setLastSimulatedNotice(null), 3500);
    }, 800);
  };

  const handleToggleWorkflow = (wfId: string) => {
    setWorkflows(prev =>
      prev.map(w => (w.id === wfId ? { ...w, isActive: !w.isActive } : w))
    );
  };

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    const item: LocalPartnerStrategy = {
      id: `strat-${Date.now()}`,
      stakeholderType: newPartner.stakeholderType,
      stakeholderName: newPartner.stakeholderName,
      masjidOrArea: newPartner.masjidOrArea,
      collaborationFocus: newPartner.collaborationFocus,
      actionStatus: 'Program Berjalan',
      nextMilestone: newPartner.nextMilestone || 'Pelaksanaan agenda perdana'
    };
    setPartnerships(prev => [item, ...prev]);
    setIsAddingPartner(false);
    setNewPartner({
      stakeholderType: 'Pengurus DKM',
      stakeholderName: '',
      masjidOrArea: '',
      collaborationFocus: '',
      nextMilestone: ''
    });
  };

  const handleSendFeedbackReply = (feedbackId: string) => {
    const text = replyText[feedbackId];
    if (!text) return;

    setFeedbacks(prev =>
      prev.map(f => {
        if (f.id === feedbackId) {
          return {
            ...f,
            facilitatorResponse: text,
            status: 'Selesai'
          };
        }
        return f;
      })
    );

    setReplyText(prev => ({ ...prev, [feedbackId]: '' }));
  };

  return (
    <div className="space-y-6">
      {/* 4 Steps Navigation Ribbon */}
      <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#5A7D6F]/10 text-[#385046] text-xs font-semibold border border-[#5A7D6F]/20 mb-2">
              <Zap className="w-3.5 h-3.5 text-[#5A7D6F]" />
              Engine Akselerasi Islamicity Facilitator
            </div>
            <h2 className="text-xl font-bold text-[#2C3333] tracking-tight">
              4 Langkah Cerdas & Berdaya Mengembangkan ABDICity
            </h2>
            <p className="text-xs text-[#596565] mt-1">
              Panduan implementasi terstruktur untuk mempercepat adopsi teknologi di lingkungan berbasis komunitas tatanan keagamaan.
            </p>
          </div>
        </div>

        {/* Steps Tab Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {[
            {
              step: 1 as const,
              title: '1. Edukasi Berkelanjutan',
              subtitle: 'Literasi Praktis Harian',
              icon: ScrollText
            },
            {
              step: 2 as const,
              title: '2. Integrasi Ekosistem Lokal',
              subtitle: 'Kemitraan DKM & Tokoh',
              icon: Building2
            },
            {
              step: 3 as const,
              title: '3. Optimalisasi Otomasi',
              subtitle: 'Alur Kerja Terintegrasi',
              icon: Cpu
            },
            {
              step: 4 as const,
              title: '4. Umpan Balik Aktif',
              subtitle: 'Serap Aspirasi Komunitas',
              icon: MessageSquareHeart
            }
          ].map(item => {
            const Icon = item.icon;
            const isSelected = activeStep === item.step;
            return (
              <button
                key={item.step}
                onClick={() => setActiveStep(item.step)}
                className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-[#5A7D6F]/10 border-[#5A7D6F] text-[#2C3333] shadow-xs'
                    : 'bg-[#FAF8F2] border-[#DCD7C9] text-[#596565] hover:border-[#5A7D6F]/50 hover:bg-white'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-[#5A7D6F] text-white font-bold' : 'bg-white border border-[#DCD7C9] text-[#596565]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#2C3333] truncate">{item.title}</h4>
                  <p className="text-[10px] text-[#596565] truncate">{item.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. EDUKASI BERKELANJUTAN */}
      {/* ========================================================================= */}
      {activeStep === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Module Selector List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#596565] uppercase tracking-wider px-1">
              Pilihan Modul Microlearning Harian:
            </h3>
            {microlearningList.map(mod => {
              const isSelected = mod.id === activeModule.id;
              return (
                <div
                  key={mod.id}
                  onClick={() => {
                    setActiveModuleId(mod.id);
                    setSelectedQuizOption(null);
                    setIsQuizSubmitted(false);
                  }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all space-y-1.5 ${
                    isSelected
                      ? 'bg-white border-[#5A7D6F] shadow-xs ring-1 ring-[#5A7D6F]/30'
                      : 'bg-white border-[#DCD7C9] hover:bg-[#FAF8F2]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-[#5A7D6F]/10 text-[#385046] font-bold border border-[#5A7D6F]/20">
                      {mod.pillar}
                    </span>
                    <span className="text-[#7F8D8D]">{mod.estimatedMinutes} menit baca</span>
                  </div>
                  <h4 className="text-xs font-bold text-[#2C3333] leading-snug">{mod.title}</h4>
                  <p className="text-[11px] text-[#596565] line-clamp-2">{mod.summary}</p>
                </div>
              );
            })}
          </div>

          {/* Active Learning Experience */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between gap-2 border-b border-[#DCD7C9] pb-3">
                <div>
                  <span className="text-[10px] text-[#5A7D6F] uppercase font-bold tracking-wider">
                    Modul Praktis Fasilitator • Pilar {activeModule.pillar}
                  </span>
                  <h3 className="text-base font-bold text-[#2C3333]">{activeModule.title}</h3>
                </div>
                <span className="text-xs text-[#596565] font-medium">
                  ⏱️ {activeModule.estimatedMinutes} Menit Microlearning
                </span>
              </div>

              <div className="bg-[#FAF8F2] p-4 rounded-xl border border-[#DCD7C9] text-xs text-[#596565] leading-relaxed">
                <strong className="text-[#2C3333] block mb-1">💡 Intisari Konsep:</strong>
                {activeModule.summary}
              </div>

              {/* Practical Action Guide */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#2C3333] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#5A7D6F]" />
                  Langkah Penerapan Praktis Harian:
                </h4>
                <div className="space-y-2 text-xs">
                  {activeModule.practicalSteps.map((step, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#5A7D6F]/20 text-[#385046] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="text-[#2C3333]">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Knowledge Check (Quiz) */}
              <div className="bg-[#FAF8F2] p-5 rounded-2xl border border-[#DCD7C9] space-y-3 pt-4">
                <h4 className="text-xs font-bold text-[#A27B5C] flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4" /> Kuis Pemahaman Cepat:
                </h4>
                <p className="text-xs font-semibold text-[#2C3333]">{activeModule.quizQuestion}</p>

                <div className="space-y-2">
                  {activeModule.quizOptions.map((opt, optIdx) => {
                    const isChosen = selectedQuizOption === optIdx;
                    return (
                      <div
                        key={optIdx}
                        onClick={() => {
                          if (!isQuizSubmitted) setSelectedQuizOption(optIdx);
                        }}
                        className={`p-3 rounded-xl border cursor-pointer transition-all text-xs flex items-center justify-between ${
                          isChosen
                            ? 'bg-white border-[#5A7D6F] text-[#2C3333] font-medium shadow-xs'
                            : 'bg-white border-[#DCD7C9] text-[#596565] hover:bg-[#FAF8F2]'
                        }`}
                      >
                        <span>{opt}</span>
                        {isChosen && <Check className="w-4 h-4 text-[#5A7D6F]" />}
                      </div>
                    );
                  })}
                </div>

                {!isQuizSubmitted ? (
                  <button
                    onClick={handleQuizSubmit}
                    disabled={selectedQuizOption === null}
                    className="px-4 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#476358] disabled:opacity-50 text-white font-bold text-xs shadow-xs cursor-pointer"
                  >
                    Kirim Jawaban
                  </button>
                ) : (
                  <div
                    className={`p-3.5 rounded-xl text-xs space-y-1 ${
                      selectedQuizOption === activeModule.correctOptionIndex
                        ? 'bg-[#5A7D6F]/15 border border-[#5A7D6F]/40 text-[#385046]'
                        : 'bg-[#A27B5C]/15 border border-[#A27B5C]/40 text-[#886447]'
                    }`}
                  >
                    <p className="font-bold">
                      {selectedQuizOption === activeModule.correctOptionIndex
                        ? '🎉 Jawaban Anda Benar!'
                        : '⚠️ Perhatikan Penjelasan Kaidah Syariah:'}
                    </p>
                    <p className="text-[11px] leading-relaxed">{activeModule.explanation}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. INTEGRASI EKOSISTEM LOKAL */}
      {/* ========================================================================= */}
      {activeStep === 2 && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs">
            <div>
              <span className="text-[#5A7D6F] text-xs font-bold uppercase tracking-wider block mb-1">
                Langkah 2: Integrasi Ekosistem Lokal
              </span>
              <h3 className="text-base font-bold text-[#2C3333]">
                Membangun Kemitraan Strategis DKM, Tokoh Masyarakat & Pelaku UMKM Syariah
              </h3>
              <p className="text-xs text-[#596565] mt-1">
                Memetakan simpul ukhuwah dan menyepakati program kerja bersama untuk adopsi berkelanjutan di lingkungan masjid.
              </p>
            </div>

            <button
              onClick={() => setIsAddingPartner(true)}
              className="px-4 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#476358] text-white font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah Kemitraan Baru
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {partnerships.map(p => (
              <div key={p.id} className="bg-white border border-[#DCD7C9] rounded-2xl p-5 space-y-3 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded bg-[#A27B5C]/10 text-[#886447] text-[10px] font-bold border border-[#A27B5C]/20">
                      {p.stakeholderType}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#5A7D6F]/10 text-[#385046] text-[10px] font-bold border border-[#5A7D6F]/20">
                      {p.actionStatus}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-[#2C3333] leading-snug">{p.stakeholderName}</h4>
                  <p className="text-xs text-[#596565] flex items-center gap-1 mt-0.5">
                    📍 {p.masjidOrArea}
                  </p>

                  <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] my-3 text-xs text-[#596565] space-y-1">
                    <span className="text-[10px] text-[#7F8D8D] font-bold uppercase block">Fokus Kolaborasi:</span>
                    <p className="text-[11px] leading-relaxed text-[#2C3333]">{p.collaborationFocus}</p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#DCD7C9] text-[11px] text-[#385046]">
                  <strong>Milestone:</strong> {p.nextMilestone}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. OPTIMALISASI OTOMASI DIGITAL */}
      {/* ========================================================================= */}
      {activeStep === 3 && (
        <div className="space-y-6">
          <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 space-y-2 shadow-xs">
            <span className="text-[#5A7D6F] text-xs font-bold uppercase tracking-wider block">
              Langkah 3: Optimalisasi Otomasi Digital
            </span>
            <h3 className="text-base font-bold text-[#2C3333]">
              Alur Kerja Terintegrasi untuk Pendataan Jamaah & Laporan Transparan
            </h3>
            <p className="text-xs text-[#596565]">
              Mengurangi beban kerja manual pengurus DKM dengan jadwal broadcast otomatis, rekapitulasi infaq real-time, dan notifikasi akad muamalah.
            </p>
          </div>

          {lastSimulatedNotice && (
            <div className="bg-[#5A7D6F]/15 border border-[#5A7D6F]/40 p-3.5 rounded-xl text-xs font-bold text-[#385046] flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-[#5A7D6F]" /> {lastSimulatedNotice}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {workflows.map(wf => (
              <div key={wf.id} className="bg-white border border-[#DCD7C9] rounded-2xl p-5 space-y-3.5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded bg-[#5A7D6F]/10 text-[#385046] text-[10px] font-bold border border-[#5A7D6F]/20">
                      Pilar {wf.pillar}
                    </span>
                    <button
                      onClick={() => handleToggleWorkflow(wf.id)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-all ${
                        wf.isActive
                          ? 'bg-[#5A7D6F]/15 text-[#385046] border border-[#5A7D6F]/30'
                          : 'bg-[#FAF8F2] text-[#7F8D8D] border border-[#DCD7C9]'
                      }`}
                    >
                      {wf.isActive ? '● Aktif' : '○ Nonaktif'}
                    </button>
                  </div>

                  <h4 className="text-sm font-bold text-[#2C3333] leading-snug">{wf.workflowName}</h4>

                  <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] space-y-2 text-xs text-[#596565] my-3">
                    <div>
                      <span className="text-[10px] text-[#7F8D8D] block">Pemicu Otomatis (Trigger):</span>
                      <p className="text-[#886447] text-[11px] font-semibold">{wf.triggerEvent}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#7F8D8D] block">Aksi Sistem (Action):</span>
                      <p className="text-[#2C3333] text-[11px]">{wf.automatedAction}</p>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#596565] flex items-center justify-between">
                    <span>Sasaran: <strong className="text-[#2C3333]">{wf.targetRecipients}</strong></span>
                    <span className="text-[#385046] font-semibold">{wf.executedCount}x Eksekusi</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#DCD7C9]">
                  <button
                    onClick={() => handleTriggerWorkflow(wf.id)}
                    disabled={simulatingWfId === wf.id}
                    className="w-full py-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-bold text-[#2C3333] flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                  >
                    {simulatingWfId === wf.id ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#5A7D6F]" /> Menjalankan Otomasi...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-[#5A7D6F]" /> Uji Jalankan Alur Sekarang
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. UMPAN BALIK AKTIF */}
      {/* ========================================================================= */}
      {activeStep === 4 && (
        <div className="space-y-6">
          <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 space-y-2 shadow-xs">
            <span className="text-[#A27B5C] text-xs font-bold uppercase tracking-wider block">
              Langkah 4: Umpan Balik Aktif Komunitas
            </span>
            <h3 className="text-base font-bold text-[#2C3333]">
              Menyerap Aspirasi Jamaah agar Ekosistem ABDICity Senantiasa Relevan
            </h3>
            <p className="text-xs text-[#596565]">
              Kanal dua arah yang menyatukan masukan kajian, usulan kemitraan UMKM, pertanyaan fiqih muamalah, dan evaluasi kepuasan jamaah.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {feedbacks.map(fb => (
              <div key={fb.id} className="bg-white border border-[#DCD7C9] rounded-2xl p-5 space-y-3 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded bg-[#FAF8F2] border border-[#DCD7C9] text-[#596565] text-[10px] font-semibold">
                      {fb.category}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                        fb.status === 'Selesai'
                          ? 'bg-[#5A7D6F]/15 text-[#385046]'
                          : 'bg-[#A27B5C]/15 text-[#886447]'
                      }`}
                    >
                      {fb.status}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-[#2C3333]">{fb.jamaahName}</h4>
                  <p className="text-[10px] text-[#385046]">{fb.masjidOrRegion}</p>

                  <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] my-3 text-xs text-[#596565]">
                    <p className="italic">"{fb.feedbackText}"</p>
                  </div>

                  {fb.facilitatorResponse && (
                    <div className="p-2.5 rounded-xl bg-[#5A7D6F]/10 border border-[#5A7D6F]/20 text-[11px] text-[#385046] space-y-0.5">
                      <strong className="block text-[10px] uppercase text-[#385046]">Respon Fasilitator:</strong>
                      <p>{fb.facilitatorResponse}</p>
                    </div>
                  )}
                </div>

                {!fb.facilitatorResponse && (
                  <div className="pt-3 border-t border-[#DCD7C9] space-y-2">
                    <input
                      type="text"
                      placeholder="Ketik tanggapan fasilitator..."
                      value={replyText[fb.id] || ''}
                      onChange={e => setReplyText({ ...replyText, [fb.id]: e.target.value })}
                      className="w-full bg-[#FAF8F2] text-xs text-[#2C3333] px-3 py-1.5 rounded-lg border border-[#DCD7C9] focus:outline-none focus:border-[#5A7D6F]"
                    />
                    <button
                      onClick={() => handleSendFeedbackReply(fb.id)}
                      className="w-full py-1.5 rounded-lg bg-[#5A7D6F] hover:bg-[#476358] text-xs font-bold text-white flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3 h-3" /> Tanggapi Jamaah
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Add Partner */}
      {isAddingPartner && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCD7C9] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-[#2C3333]">Tambah Kemitraan Ekosistem Lokal</h3>
            <form onSubmit={handleAddPartner} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Tipe Stakeholder *</label>
                <select
                  value={newPartner.stakeholderType}
                  onChange={e => setNewPartner({ ...newPartner, stakeholderType: e.target.value as any })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                >
                  <option>Pengurus DKM</option>
                  <option>Tokoh Ulama & Asatidz</option>
                  <option>Aparatur Desa / RT RW</option>
                  <option>Asosiasi UMKM Syariah</option>
                  <option>Lembaga Amil Zakat</option>
                </select>
              </div>

              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Nama Organisasi / Tokoh *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: MUI Kecamatan / Paguyuban Warung Jamaah"
                  value={newPartner.stakeholderName}
                  onChange={e => setNewPartner({ ...newPartner, stakeholderName: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                />
              </div>

              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Wilayah / Masjid</label>
                <input
                  type="text"
                  placeholder="Kawasan Coblong & Masjid Mujahidin"
                  value={newPartner.masjidOrArea}
                  onChange={e => setNewPartner({ ...newPartner, masjidOrArea: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                />
              </div>

              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Fokus Kolaborasi</label>
                <textarea
                  rows={2}
                  placeholder="Rencana integrasi dakwah, sertifikasi halal, atau laporan kas..."
                  value={newPartner.collaborationFocus}
                  onChange={e => setNewPartner({ ...newPartner, collaborationFocus: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingPartner(false)}
                  className="px-4 py-2 rounded-lg bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#596565] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#5A7D6F] hover:bg-[#476358] text-white font-bold cursor-pointer"
                >
                  Simpan Kemitraan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
