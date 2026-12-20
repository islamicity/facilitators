import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  X
} from 'lucide-react';
import {
  CandidateApplication,
  CommunityFeedbackItem,
  DakwahItem,
  DigitalWorkflow,
  FacilitatorInitiative,
  LocalPartnerStrategy,
  MasjidPartner,
  Pillar4B,
  ShariaAuditItem,
  UmkmBinaan
} from '../types';
import { evaluatePillarHealth } from '../utils/pillarHealth';
import { computeSdgMetrics, loadSdgOverrides } from '../utils/sdgsMapping';

type SuggestedActionType = 'navigate' | 'open-pdf' | 'prompt';

interface SuggestedAction {
  label: string;
  actionType: SuggestedActionType;
  target: string;
}

interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  relatedPillar?: Pillar4B | 'Umum';
  suggestedActions?: SuggestedAction[];
  followUpPrompts?: string[];
}

interface VirtualAssistantHubProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  currentView: string;
  candidates: CandidateApplication[];
  initiatives: FacilitatorInitiative[];
  masjidList: MasjidPartner[];
  umkmList: UmkmBinaan[];
  auditList: ShariaAuditItem[];
  dakwahList: DakwahItem[];
  partnerships: LocalPartnerStrategy[];
  workflows: DigitalWorkflow[];
  feedbacks: CommunityFeedbackItem[];
  onNavigate: (viewId: string) => void;
  onOpenPdfReport: () => void;
}

const STORAGE_KEY = 'abdicity_virtual_assistant_history_v1';

const VIEW_LABELS: Record<string, string> = {
  overview: 'Ringkasan Ekosistem',
  analytics: 'Analitik & Dampak 4B',
  'initiatives-dashboard': 'Dasbor Inisiatif 4B',
  'initiatives-calendar': 'Jadwal & Kalender 4B',
  'facilitator-detail': 'Detail & Inisiatif Fasilitator',
  recruitment: 'Pendaftaran Fasilitator',
  assessment: 'Asesmen Cerdas 4B',
  pipeline: 'Pipeline Rekrutmen',
  'pillar-berdakwah': 'Pilar Berdakwah',
  'pillar-bersyariah': 'Pilar Bersyariah',
  'pillar-berjamaah': 'Pilar Berjamaah',
  'pillar-bermuamalah': 'Pilar Bermuamalah',
  'step-edukasi': 'Edukasi Berkelanjutan',
  'step-integrasi': 'Integrasi Ekosistem Lokal',
  'step-otomasi': 'Otomasi Alur Digital',
  'step-feedback': 'Aspirasi & Umpan Balik',
  'ai-advisor': 'AI Islamicity Advisor',
  'sdgs-impact': 'Kontribusi SDGs & Dampak Umat',
  certification: 'E-Sertifikat Kredensial'
};

function renderFormattedInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#2C3333]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderMessageContent(text: string): React.ReactNode {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={index} className="h-1" />;
        }
        const bulletMatch = trimmed.match(/^[-•*]\s+(.+)/);
        if (bulletMatch) {
          return (
            <div key={index} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5A7D6F]" />
              <span className="flex-1">{renderFormattedInline(bulletMatch[1])}</span>
            </div>
          );
        }
        return (
          <p key={index} className="whitespace-pre-wrap break-words">
            {renderFormattedInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

export const VirtualAssistantHub: React.FC<VirtualAssistantHubProps> = ({
  isOpen,
  onOpen,
  onClose,
  currentView,
  candidates,
  initiatives,
  masjidList,
  umkmList,
  auditList,
  dakwahList,
  partnerships,
  workflows,
  feedbacks,
  onNavigate,
  onOpenPdfReport
}) => {
  const [messages, setMessages] = useState<AssistantMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.slice(-24);
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // Ignore storage write errors
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        textareaRef.current?.focus();
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, errorMessage, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const diagnostics = useMemo(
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

  const attentionPillars = useMemo(
    () => diagnostics.filter((d) => d.severity !== 'healthy'),
    [diagnostics]
  );

  const hubContext = useMemo(() => {
    const completedCount = initiatives.filter(
      (i) => i.status === 'Selesai Kaffah'
    ).length;
    const delayedInitiatives = initiatives
      .filter((i) => i.status === 'Tertunda')
      .map((i) => ({
        title: i.title,
        pillar: i.pillar,
        facilitator: i.facilitatorName,
        progress: i.progressPercentage
      }));
    const avgProgress =
      initiatives.length > 0
        ? Math.round(
            initiatives.reduce((acc, i) => acc + i.progressPercentage, 0) /
              initiatives.length
          )
        : 0;
    const completionRate =
      initiatives.length > 0
        ? Math.round((completedCount / initiatives.length) * 100)
        : 0;
    const totalJamaah = masjidList.reduce((acc, m) => acc + m.totalJamaah, 0);
    const totalUmkmRevenue = umkmList.reduce(
      (acc, u) => acc + u.monthlyRevenue,
      0
    );
    const halalCertifiedCount = umkmList.filter(
      (u) => u.halalStatus === 'Tersertifikasi Halal'
    ).length;
    const pendingAudits = auditList
      .filter((a) => a.complianceStatus !== 'Lolos Kaffah')
      .map((a) => ({
        name: a.businessOrEventName,
        status: a.complianceStatus,
        score: a.complianceScore,
        akad: a.akadType
      }));
    const openFeedbacks = feedbacks.filter((f) => f.status !== 'Selesai').length;
    const activeWorkflows = workflows.filter((w) => w.isActive).length;
    const sdgMetrics = computeSdgMetrics(
      initiatives,
      masjidList,
      umkmList,
      auditList,
      loadSdgOverrides()
    );

    return {
      currentPage: VIEW_LABELS[currentView] || currentView,
      summary: {
        activeFacilitators: candidates.length,
        totalInitiatives: initiatives.length,
        completedInitiatives: completedCount,
        completionRatePercent: completionRate,
        averageInitiativeProgressPercent: avgProgress,
        masjidPartners: masjidList.length,
        totalJamaahReach: totalJamaah,
        activeUmkm: umkmList.length,
        halalCertifiedUmkm: halalCertifiedCount,
        totalUmkmMonthlyRevenueIdr: totalUmkmRevenue,
        totalDakwahMaterials: dakwahList.length,
        totalShariaAudits: auditList.length,
        totalPartnerships: partnerships.length,
        activeWorkflows,
        openFeedbacks
      },
      pillarHealth: diagnostics.map((d) => ({
        pillar: d.pillar,
        status: d.shortLabel,
        initiatives: `${d.initiativeCount}/${d.initiativeTarget}`,
        auditMetric: `${d.auditMetricLabel}: ${d.auditCount}/${d.auditTarget}`,
        reasons: d.reasons
      })),
      sdgSummary: sdgMetrics.map((m) => ({
        code: m.goal.code,
        title: m.goal.title,
        initiatives: m.initiativeCount,
        completed: m.completedCount,
        avgProgressPercent: m.avgProgress,
        status: m.status
      })),
      delayedInitiatives,
      pendingAudits,
      facilitators: candidates.slice(0, 8).map((c) => ({
        name: c.fullName,
        city: c.city,
        status: c.status,
        targetMasjid: c.targetMasjid,
        fitScore: c.fitScore
      })),
      masjidPartners: masjidList.slice(0, 8).map((m) => ({
        name: m.name,
        jamaah: m.totalJamaah,
        digitalLevel: m.digitalAdoptionLevel,
        status: m.status
      })),
      umkmBinaan: umkmList.slice(0, 8).map((u) => ({
        businessName: u.businessName,
        masjidAffiliation: u.masjidAffiliation,
        halalStatus: u.halalStatus,
        fundingScheme: u.fundingScheme,
        monthlyRevenue: u.monthlyRevenue
      }))
    };
  }, [
    auditList,
    candidates,
    currentView,
    dakwahList,
    diagnostics,
    feedbacks,
    initiatives,
    masjidList,
    partnerships,
    umkmList,
    workflows
  ]);

  const quickPrompts = useMemo(() => {
    const firstAttention = attentionPillars[0];
    const items = [
      firstAttention
        ? `Mengapa pilar ${firstAttention.pillar} berstatus ${firstAttention.shortLabel} dan apa prioritas tindakannya?`
        : 'Bagaimana keseimbangan kesehatan keempat pilar 4B saat ini?',
      'Buatkan ringkasan KPI utama ekosistem dan status inisiatif 4B saat ini.',
      'Susunkan draf pesan WhatsApp koordinasi singkat untuk pengurus DKM dan fasilitator.',
      'Audit syariah atau UMKM mana saja yang perlu segera ditindaklanjuti?'
    ];
    return items;
  }, [attentionPillars]);

  const handleSendMessage = async (rawText?: string) => {
    const question = (rawText ?? input).trim();
    if (!question || isLoading) return;

    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question,
      timestamp: formatTimeNow()
    };

    const historyPayload = messages.slice(-8).map((m) => ({
      role: m.role,
      content: m.content
    }));

    setMessages((prev) => [...prev, userMsg]);
    if (!rawText) setInput('');
    setErrorMessage(null);
    setLastFailedPrompt(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/virtual-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          messages: historyPayload,
          hubContext
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          typeof data?.error === 'string' && data.error
            ? data.error
            : 'Gagal terhubung ke Virtual Assistant.'
        );
      }

      const assistantMsg: AssistantMessage = {
        id: `asst-${Date.now()}`,
        role: 'assistant',
        content:
          typeof data.reply === 'string' && data.reply.trim()
            ? data.reply.trim()
            : 'Saya belum menerima jawaban yang valid. Silakan ulangi pertanyaan Anda.',
        timestamp: formatTimeNow(),
        relatedPillar: data.relatedPillar || 'Umum',
        suggestedActions: Array.isArray(data.suggestedActions)
          ? data.suggestedActions
          : [],
        followUpPrompts: Array.isArray(data.followUpPrompts)
          ? data.followUpPrompts
          : []
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setErrorMessage(
        err?.message || 'Terjadi kendala saat menghubungi Virtual Assistant.'
      );
      setLastFailedPrompt(question);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActionClick = (action: SuggestedAction) => {
    if (action.actionType === 'navigate') {
      onNavigate(action.target);
      onClose();
    } else if (action.actionType === 'open-pdf') {
      onOpenPdfReport();
      onClose();
    } else if (action.actionType === 'prompt') {
      handleSendMessage(action.target);
    }
  };

  const handleCopyReply = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleReset = () => {
    setMessages([]);
    setErrorMessage(null);
    setLastFailedPrompt(null);
    setInput('');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const lastMessage = messages[messages.length - 1];

  return (
    <>
      {/* Persistent Floating Launcher (bottom-left to avoid overlapping QuickActions on bottom-right) */}
      {!isOpen && (
        <button
          type="button"
          onClick={onOpen}
          className="fixed bottom-6 left-6 sm:bottom-8 sm:left-8 z-40 h-11 px-4 rounded-full bg-[#3F4E4F] hover:bg-[#2C3333] text-white border border-[#5A7D6F]/40 shadow-lg flex items-center gap-2 text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0"
          aria-label="Buka Virtual Assistant Islamicity Facilitator Hub"
          title="Buka Virtual Assistant"
        >
          <Sparkles className="w-4 h-4 text-[#D9C5B2]" />
          <span>Asisten Hub</span>
        </button>
      )}

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2C3333]/35 backdrop-blur-[1px] transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Slide-over Assistant Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Virtual Assistant Islamicity Facilitator Hub"
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-[440px] bg-[#FDFCF8] border-l border-[#DCD7C9] shadow-2xl flex flex-col transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#3F4E4F] text-[#FDFCF8] border-b border-[#2C3333] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#5A7D6F] flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold tracking-tight truncate">
                Virtual Assistant
              </h2>
              <p className="text-[11px] text-[#DCD7C9] truncate">
                Islamicity Facilitator Hub
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="p-2 rounded-lg text-[#DCD7C9] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Mulai percakapan baru"
                aria-label="Mulai percakapan baru"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[#DCD7C9] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Tutup Virtual Assistant (Esc)"
              aria-label="Tutup Virtual Assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Context Summary Bar (unboxed metadata with tabular numerals) */}
        <div className="px-5 py-2.5 bg-[#FAF8F2] border-b border-[#DCD7C9] text-[11px] text-[#596565] flex flex-wrap items-center gap-x-2 gap-y-1 shrink-0 tabular-nums">
          <span>
            <strong className="text-[#2C3333] font-semibold">
              {candidates.length}
            </strong>{' '}
            Fasilitator
          </span>
          <span className="text-[#B8B09E]">·</span>
          <span>
            <strong className="text-[#2C3333] font-semibold">
              {initiatives.length}
            </strong>{' '}
            Inisiatif
          </span>
          <span className="text-[#B8B09E]">·</span>
          <span>
            <strong className="text-[#2C3333] font-semibold">
              {masjidList.length}
            </strong>{' '}
            Masjid
          </span>
          <span className="text-[#B8B09E]">·</span>
          <span>
            <strong className="text-[#2C3333] font-semibold">
              {umkmList.length}
            </strong>{' '}
            UMKM
          </span>
          {attentionPillars.length > 0 && (
            <>
              <span className="text-[#B8B09E]">·</span>
              <span className="text-[#886447] font-semibold">
                {attentionPillars.length} Pilar perlu perhatian
              </span>
            </>
          )}
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {messages.length === 0 && (
            <div className="space-y-5">
              <div className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl p-4 space-y-2.5">
                <p className="text-xs font-semibold text-[#385046] uppercase tracking-wider">
                  Assalamu&apos;alaikum, Fasilitator
                </p>
                <p className="text-[13px] text-[#2C3333] leading-relaxed">
                  Saya siap membantu Anda meninjau data ekosistem saat ini,
                  mengecek kesehatan pilar 4B, menyusun draf koordinasi DKM,
                  serta menavigasi modul hub.
                </p>
                <p className="text-[12px] text-[#596565] leading-relaxed tabular-nums">
                  {attentionPillars.length > 0
                    ? `Saat ini terdeteksi ${attentionPillars.length} pilar memerlukan perhatian: ${attentionPillars
                        .map((p) => `${p.pillar} (${p.shortLabel})`)
                        .join(', ')}.`
                    : 'Seluruh pilar 4B saat ini dalam kondisi sehat dan memenuhi ambang target.'}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-[#7F8D8D] uppercase tracking-wider">
                  Pertanyaan Cepat
                </p>
                <div className="space-y-2">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSendMessage(prompt)}
                      disabled={isLoading}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#FAF8F2] border border-[#DCD7C9] hover:border-[#5A7D6F] text-[12.5px] text-[#2C3333] leading-snug transition-colors cursor-pointer flex items-center justify-between gap-2"
                    >
                      <span>{prompt}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#5A7D6F] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-4 py-3 ${
                    isUser
                      ? 'bg-[#3F4E4F] text-[#FDFCF8]'
                      : 'bg-[#FAF8F2] text-[#2C3333] border border-[#DCD7C9]'
                  }`}
                >
                  {!isUser && msg.relatedPillar && (
                    <div className="flex items-center justify-between gap-3 mb-2 pb-1.5 border-b border-[#DCD7C9]/70">
                      <span className="text-[10.5px] font-semibold text-[#5A7D6F] uppercase tracking-wider">
                        {msg.relatedPillar === 'Umum'
                          ? 'Ekosistem 4B'
                          : `Pilar ${msg.relatedPillar}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyReply(msg.id, msg.content)}
                        className="inline-flex items-center gap-1 text-[10.5px] text-[#7F8D8D] hover:text-[#2C3333] cursor-pointer whitespace-nowrap shrink-0"
                        title="Salin jawaban"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-[#5A7D6F]" />
                            <span className="text-[#5A7D6F]">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {isUser ? (
                    <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">
                      {msg.content}
                    </p>
                  ) : (
                    renderMessageContent(msg.content)
                  )}

                  {!isUser &&
                    msg.suggestedActions &&
                    msg.suggestedActions.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#DCD7C9]/70 flex flex-wrap gap-1.5">
                        {msg.suggestedActions.map((action, idx) => (
                          <button
                            key={`${msg.id}-act-${idx}`}
                            type="button"
                            onClick={() => handleActionClick(action)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#5A7D6F] text-[#385046] hover:text-white border border-[#5A7D6F]/40 text-[11.5px] font-semibold transition-colors cursor-pointer"
                          >
                            {action.actionType === 'open-pdf' ? (
                              <FileText className="w-3 h-3 shrink-0" />
                            ) : (
                              <ArrowUpRight className="w-3 h-3 shrink-0" />
                            )}
                            <span>{action.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                </div>

                <span className="mt-1 px-1 text-[10px] text-[#7F8D8D] tabular-nums">
                  {msg.timestamp}
                </span>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start">
              <div className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs text-[#596565]">
                <Loader2 className="w-4 h-4 text-[#5A7D6F] animate-spin shrink-0" />
                <span>Menyiapkan jawaban berdasarkan data hub...</span>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-800 space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{errorMessage}</p>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => {
                    const retryText = lastFailedPrompt;
                    setMessages((prev) =>
                      prev.length > 0 && prev[prev.length - 1].role === 'user'
                        ? prev.slice(0, -1)
                        : prev
                    );
                    handleSendMessage(retryText);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-red-100 text-red-700 border border-red-200 font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Coba Lagi</span>
                </button>
              )}
            </div>
          )}

          {!isLoading &&
            !errorMessage &&
            lastMessage?.role === 'assistant' &&
            lastMessage.followUpPrompts &&
            lastMessage.followUpPrompts.length > 0 && (
              <div className="pt-1 space-y-1.5">
                <p className="text-[10.5px] font-semibold text-[#7F8D8D] uppercase tracking-wider">
                  Tindak Lanjut
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {lastMessage.followUpPrompts.map((prompt, idx) => (
                    <button
                      key={`followup-${idx}`}
                      type="button"
                      onClick={() => handleSendMessage(prompt)}
                      className="text-left px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#FAF8F2] border border-[#DCD7C9] hover:border-[#5A7D6F] text-[11.5px] text-[#596565] hover:text-[#2C3333] transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

          <div ref={endRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-4 bg-[#FAF8F2] border-t border-[#DCD7C9] shrink-0"
        >
          <div className="flex items-end gap-2 bg-white border border-[#DCD7C9] focus-within:border-[#5A7D6F] rounded-xl p-2 transition-colors">
            <textarea
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Tanyakan KPI hub, pilar 4B, audit, atau draf pesan..."
              maxLength={2000}
              disabled={isLoading}
              className="flex-1 resize-none bg-transparent px-2 py-1 text-[13px] text-[#2C3333] placeholder-[#7F8D8D] focus:outline-none leading-snug"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="h-9 w-9 rounded-lg bg-[#5A7D6F] hover:bg-[#48665A] disabled:bg-[#DCD7C9] disabled:text-[#7F8D8D] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed"
              aria-label="Kirim pesan"
              title="Kirim pesan (Enter)"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10.5px] text-[#7F8D8D]">
            <span>Enter untuk kirim · Shift+Enter baris baru</span>
            <button
              type="button"
              onClick={() => {
                onNavigate('ai-advisor');
                onClose();
              }}
              className="text-[#5A7D6F] hover:text-[#385046] font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Buka Konsultasi Penuh
            </button>
          </div>
        </form>
      </aside>
    </>
  );
};
