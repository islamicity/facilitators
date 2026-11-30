import React, { useState, useMemo } from 'react';
import {
  User,
  Users,
  Building2,
  Store,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Filter,
  Calendar,
  MapPin,
  Mail,
  Phone,
  Award,
  Sparkles,
  TrendingUp,
  ChevronRight,
  ArrowRight,
  Edit3,
  Trash2,
  Layers,
  CheckSquare,
  Square,
  MessageSquare,
  FileCheck2,
  Briefcase,
  Target,
  Share2,
  MessageCircle
} from 'lucide-react';
import {
  CandidateApplication,
  FacilitatorInitiative,
  InitiativeMilestone,
  InitiativeStatus,
  InitiativePriority,
  Pillar4B,
  InitiativeComment
} from '../types';
import { ExportSpreadsheetButton } from './ExportSpreadsheetButton';
import { InitiativeCollaborativeNotes } from './InitiativeCollaborativeNotes';
import { FacilitatorBadgesShowcase } from './FacilitatorBadgesShowcase';
import { WhatsAppShareModal } from './WhatsAppShareModal';

interface FacilitatorDetailViewProps {
  candidates: CandidateApplication[];
  selectedCandidateId?: string;
  onSelectCandidate: (candidateId: string) => void;
  initiatives: FacilitatorInitiative[];
  setInitiatives: React.Dispatch<React.SetStateAction<FacilitatorInitiative[]>>;
  onViewCertificate: (candidate: CandidateApplication) => void;
  onNavigate: (viewId: string) => void;
}

export const FacilitatorDetailView: React.FC<FacilitatorDetailViewProps> = ({
  candidates,
  selectedCandidateId,
  onSelectCandidate,
  initiatives,
  setInitiatives,
  onViewCertificate,
  onNavigate
}) => {
  // Current active facilitator
  const currentCandidate = useMemo(() => {
    if (selectedCandidateId) {
      const found = candidates.find(c => c.id === selectedCandidateId);
      if (found) return found;
    }
    return candidates[0] || null;
  }, [candidates, selectedCandidateId]);

  // Search & Filter state for initiatives
  const [pillarFilter, setPillarFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [isAddInitiativeOpen, setIsAddInitiativeOpen] = useState<boolean>(false);
  const [editingInitiative, setEditingInitiative] = useState<FacilitatorInitiative | null>(null);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState<boolean>(false);
  const [whatsAppInitialInitiativeId, setWhatsAppInitialInitiativeId] = useState<string | undefined>(undefined);

  const handleOpenWhatsAppShare = (initiativeId?: string) => {
    setWhatsAppInitialInitiativeId(initiativeId);
    setIsWhatsAppModalOpen(true);
  };

  // New initiative form state
  const [newInitData, setNewInitData] = useState<{
    title: string;
    pillar: Pillar4B;
    targetEntity: string;
    description: string;
    priority: InitiativePriority;
    startDate: string;
    targetCompletionDate: string;
    impactLabel: string;
    impactValue: string;
    notes: string;
    milestones: string[];
  }>({
    title: '',
    pillar: 'Berdakwah',
    targetEntity: '',
    description: '',
    priority: 'Tinggi',
    startDate: new Date().toISOString().split('T')[0],
    targetCompletionDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    impactLabel: 'Target Jamaah / Entitas',
    impactValue: '500 Jamaah',
    notes: '',
    milestones: ['Sosialisasi & koordinasi awal DKM', 'Penyusunan modul / kurikulum', 'Pelaksanaan program lapangan']
  });
  const [newMilestoneInput, setNewMilestoneInput] = useState<string>('');

  // Filtered initiatives for current facilitator
  const facilitatorInitiatives = useMemo(() => {
    if (!currentCandidate) return [];
    return initiatives.filter(init => init.facilitatorId === currentCandidate.id);
  }, [initiatives, currentCandidate]);

  const displayedInitiatives = useMemo(() => {
    return facilitatorInitiatives.filter(init => {
      const matchesPillar = pillarFilter === 'all' || init.pillar === pillarFilter;
      const matchesStatus = statusFilter === 'all' || init.status === statusFilter;
      const matchesSearch =
        init.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        init.targetEntity.toLowerCase().includes(searchQuery.toLowerCase()) ||
        init.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesPillar && matchesStatus && matchesSearch;
    });
  }, [facilitatorInitiatives, pillarFilter, statusFilter, searchQuery]);

  // Summary Metrics for current facilitator
  const totalCount = facilitatorInitiatives.length;
  const completedCount = facilitatorInitiatives.filter(i => i.status === 'Selesai Kaffah').length;
  const ongoingCount = facilitatorInitiatives.filter(i => i.status === 'Sedang Berjalan').length;
  const reviewCount = facilitatorInitiatives.filter(i => i.status === 'Menunggu Verifikasi').length;
  
  const totalCommentsCount = useMemo(() => {
    return facilitatorInitiatives.reduce((acc, curr) => acc + (curr.comments?.length || 0), 0);
  }, [facilitatorInitiatives]);

  const avgProgress = useMemo(() => {
    if (totalCount === 0) return 0;
    const sum = facilitatorInitiatives.reduce((acc, curr) => acc + curr.progressPercentage, 0);
    return Math.round(sum / totalCount);
  }, [facilitatorInitiatives, totalCount]);

  // Toggle milestone completion & automatically recalculate progress percentage
  const handleToggleMilestone = (initiativeId: string, milestoneId: string) => {
    setInitiatives(prev =>
      prev.map(init => {
        if (init.id !== initiativeId) return init;

        const updatedMilestones = init.milestones.map(m =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );

        const totalM = updatedMilestones.length;
        const compM = updatedMilestones.filter(m => m.completed).length;
        const newProgress = totalM > 0 ? Math.round((compM / totalM) * 100) : 0;
        
        let newStatus: InitiativeStatus = init.status;
        if (newProgress === 100) {
          newStatus = 'Selesai Kaffah';
        } else if (newProgress > 0 && init.status === 'Belum Dimulai') {
          newStatus = 'Sedang Berjalan';
        } else if (newProgress < 100 && init.status === 'Selesai Kaffah') {
          newStatus = 'Sedang Berjalan';
        }

        return {
          ...init,
          milestones: updatedMilestones,
          progressPercentage: newProgress,
          status: newStatus,
          lastUpdated: new Date().toISOString().split('T')[0]
        };
      })
    );
  };

  // Change initiative status directly
  const handleChangeStatus = (initiativeId: string, newStatus: InitiativeStatus) => {
    setInitiatives(prev =>
      prev.map(init => {
        if (init.id !== initiativeId) return init;
        let progress = init.progressPercentage;
        let updatedMilestones = [...init.milestones];

        if (newStatus === 'Selesai Kaffah') {
          progress = 100;
          updatedMilestones = updatedMilestones.map(m => ({ ...m, completed: true }));
        } else if (newStatus === 'Belum Dimulai') {
          progress = 0;
          updatedMilestones = updatedMilestones.map(m => ({ ...m, completed: false }));
        }

        return {
          ...init,
          status: newStatus,
          progressPercentage: progress,
          milestones: updatedMilestones,
          lastUpdated: new Date().toISOString().split('T')[0]
        };
      })
    );
  };

  // Delete initiative
  const handleDeleteInitiative = (initiativeId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus inisiatif ini?')) {
      setInitiatives(prev => prev.filter(i => i.id !== initiativeId));
    }
  };

  // Create new initiative
  const handleCreateInitiative = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCandidate) return;
    if (!newInitData.title.trim() || !newInitData.targetEntity.trim()) {
      alert('Mohon isi judul inisiatif dan entitas target.');
      return;
    }

    const createdMilestones: InitiativeMilestone[] = newInitData.milestones
      .filter(m => m.trim().length > 0)
      .map((text, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        label: text,
        completed: false
      }));

    const newInit: FacilitatorInitiative = {
      id: `init-${Date.now()}`,
      facilitatorId: currentCandidate.id,
      facilitatorName: currentCandidate.fullName,
      title: newInitData.title,
      pillar: newInitData.pillar,
      targetEntity: newInitData.targetEntity,
      description: newInitData.description || 'Program penguatan pilar dakwah dan ekonomi kaffah.',
      status: 'Sedang Berjalan',
      progressPercentage: 0,
      startDate: newInitData.startDate,
      targetCompletionDate: newInitData.targetCompletionDate,
      priority: newInitData.priority,
      notes: newInitData.notes,
      lastUpdated: new Date().toISOString().split('T')[0],
      impactMetric: {
        label: newInitData.impactLabel || 'Target Jamaah',
        value: newInitData.impactValue || '500 Jamaah'
      },
      milestones: createdMilestones.length > 0 ? createdMilestones : [
        { id: `m-${Date.now()}-1`, label: 'Sosialisasi & Kick-off DKM', completed: false },
        { id: `m-${Date.now()}-2`, label: 'Pelaksanaan Inisiatif Lapangan', completed: false }
      ]
    };

    setInitiatives(prev => [newInit, ...prev]);
    setIsAddInitiativeOpen(false);

    // Reset form
    setNewInitData({
      title: '',
      pillar: 'Berdakwah',
      targetEntity: '',
      description: '',
      priority: 'Tinggi',
      startDate: new Date().toISOString().split('T')[0],
      targetCompletionDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      impactLabel: 'Target Jamaah / Entitas',
      impactValue: '500 Jamaah',
      notes: '',
      milestones: ['Sosialisasi & koordinasi awal DKM', 'Penyusunan modul / kurikulum', 'Pelaksanaan program lapangan']
    });
  };

  // Collaborative notes / comments handlers
  const handleAddComment = (
    initiativeId: string,
    commentData: Omit<InitiativeComment, 'id' | 'timestamp'>
  ) => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().slice(0, 5);
    const newComment: InitiativeComment = {
      ...commentData,
      id: `c-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: `${dateStr} ${timeStr}`
    };

    setInitiatives(prev =>
      prev.map(init => {
        if (init.id === initiativeId) {
          const existingComments = init.comments || [];
          return {
            ...init,
            comments: [newComment, ...existingComments],
            lastUpdated: dateStr
          };
        }
        return init;
      })
    );
  };

  const handleDeleteComment = (initiativeId: string, commentId: string) => {
    setInitiatives(prev =>
      prev.map(init => {
        if (init.id === initiativeId) {
          const filtered = (init.comments || []).filter(c => c.id !== commentId);
          return {
            ...init,
            comments: filtered
          };
        }
        return init;
      })
    );
  };

  const handleTogglePinComment = (initiativeId: string, commentId: string) => {
    setInitiatives(prev =>
      prev.map(init => {
        if (init.id === initiativeId) {
          const updated = (init.comments || []).map(c => {
            if (c.id === commentId) {
              return { ...c, pinned: !c.pinned };
            }
            return c;
          });
          return {
            ...init,
            comments: updated
          };
        }
        return init;
      })
    );
  };

  const getPillarBadgeStyle = (pillar: Pillar4B) => {
    switch (pillar) {
      case 'Berdakwah':
        return 'bg-[#5A7D6F]/15 text-[#385046] border-[#5A7D6F]/30';
      case 'Bersyariah':
        return 'bg-[#3F4E4F]/15 text-[#2C3333] border-[#3F4E4F]/30';
      case 'Berjamaah':
        return 'bg-[#8F7D6B]/15 text-[#5A4E41] border-[#8F7D6B]/30';
      case 'Bermuamalah':
        return 'bg-[#A27B5C]/15 text-[#886447] border-[#A27B5C]/30';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusBadgeStyle = (status: InitiativeStatus) => {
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

  const getPriorityBadgeStyle = (priority: InitiativePriority) => {
    switch (priority) {
      case 'Tinggi':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Sedang':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Rendah':
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  if (!currentCandidate) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-[#DCD7C9]">
        <Users className="w-12 h-12 text-[#7F8D8D] mx-auto mb-3" />
        <h3 className="text-base font-bold text-[#2C3333]">Belum Ada Data Fasilitator</h3>
        <p className="text-xs text-[#596565] mt-1">Silakan daftarkan calon fasilitator di portal rekrutmen.</p>
        <button
          onClick={() => onNavigate('recruitment')}
          className="mt-4 px-4 py-2 rounded-xl bg-[#5A7D6F] text-white text-xs font-bold"
        >
          Buka Pendaftaran Fasilitator
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Facilitator Switcher Bar */}
      <div className="bg-white border border-[#DCD7C9] rounded-2xl p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#5A7D6F]" />
            <span className="text-xs font-bold text-[#2C3333] uppercase tracking-wider">
              Pilih Profil Fasilitator:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {candidates.map(cand => {
              const isSelected = cand.id === currentCandidate.id;
              const candInitCount = initiatives.filter(i => i.facilitatorId === cand.id).length;
              return (
                <button
                  key={cand.id}
                  onClick={() => onSelectCandidate(cand.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#5A7D6F] text-white shadow-xs'
                      : 'bg-[#FAF8F2] text-[#2C3333] hover:bg-[#EFECE1] border border-[#DCD7C9]'
                  }`}
                >
                  <span>{cand.fullName.split(',')[0]}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#DCD7C9]/60 text-[#596565]'
                    }`}
                  >
                    {candInitCount} Inisiatif
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Facilitator Profile Header Card */}
      <div className="bg-white border border-[#DCD7C9] rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          {/* Avatar and Basic Info */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#FAF8F2] border-2 border-[#5A7D6F] flex items-center justify-center text-[#5A7D6F] text-2xl font-black shrink-0 shadow-xs">
              {currentCandidate.fullName
                .split(' ')
                .slice(0, 2)
                .map(n => n[0])
                .join('')}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-[#2C3333] tracking-tight">
                  {currentCandidate.fullName}
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${getPillarBadgeStyle(
                    (currentCandidate.dominantPillar as Pillar4B) || 'Bermuamalah'
                  )}`}
                >
                  Pilar Dominan: {currentCandidate.dominantPillar || 'Bermuamalah'}
                </span>
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#5A7D6F]/10 text-[#385046] border border-[#5A7D6F]/20">
                  {currentCandidate.status}
                </span>
              </div>

              <p className="text-xs text-[#596565] flex flex-wrap items-center gap-y-1 gap-x-4">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#7F8D8D]" />
                  {currentCandidate.assignedRegion || `${currentCandidate.city}, ${currentCandidate.district}`}
                </span>
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-[#7F8D8D]" />
                  {currentCandidate.targetMasjid}
                </span>
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-[#7F8D8D]" />
                  {currentCandidate.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#7F8D8D]" />
                  {currentCandidate.phone}
                </span>
              </p>

              {/* Bio snippet */}
              <p className="text-xs text-[#596565] italic max-w-3xl pt-1">
                "{currentCandidate.visionStatement}"
              </p>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap lg:flex-col items-stretch gap-2 shrink-0">
            <button
              onClick={() => handleOpenWhatsAppShare()}
              className="px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
              title="Bagikan Ringkasan Inisiatif & Capaian ke WhatsApp DKM / Mitra"
            >
              <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
              <span>Bagikan ke WhatsApp</span>
            </button>

            <button
              onClick={() => onViewCertificate(currentCandidate)}
              className="px-4 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Award className="w-4 h-4" /> Lihat E-Sertifikat
            </button>

            <button
              onClick={() => setIsAddInitiativeOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] text-[#2C3333] border border-[#DCD7C9] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#5A7D6F]" /> Tambah Inisiatif Baru
            </button>

            <button
              onClick={() => onNavigate('ai-advisor')}
              className="px-4 py-2 rounded-xl bg-[#FAF6F2] hover:bg-[#F3EAE1] text-[#886447] border border-[#CCAFA0] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#A27B5C]" /> Co-Pilot Konsultasi
            </button>
          </div>
        </div>

        {/* Progress and KPIs Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#DCD7C9]">
          <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
            <span className="text-[11px] text-[#7F8D8D] font-semibold block">Total Inisiatif</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-[#2C3333]">{totalCount}</span>
              <span className="text-[10px] text-[#596565]">Program 4B</span>
            </div>
          </div>

          <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
            <span className="text-[11px] text-[#7F8D8D] font-semibold block">Selesai Kaffah</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-[#385046]">{completedCount}</span>
              <span className="text-[10px] text-[#5A7D6F] font-bold">Inisiatif</span>
            </div>
          </div>

          <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
            <span className="text-[11px] text-[#7F8D8D] font-semibold block">Sedang Berjalan</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-[#886447]">{ongoingCount}</span>
              <span className="text-[10px] text-[#596565]">({reviewCount} Review)</span>
            </div>
          </div>

          <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
            <span className="text-[11px] text-[#7F8D8D] font-semibold block">Rata-rata Progres</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-[#5A7D6F]">{avgProgress}%</span>
              <span className="text-[10px] text-[#596565]">Tuntas</span>
            </div>
            {/* Visual Bar */}
            <div className="w-full bg-[#DCD7C9] h-1.5 rounded-full overflow-hidden mt-1">
              <div
                className="bg-[#5A7D6F] h-full rounded-full transition-all duration-500"
                style={{ width: `${avgProgress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Facilitator Achievement System & 4B Badges Showcase */}
        <FacilitatorBadgesShowcase
          candidate={currentCandidate}
          initiatives={initiatives}
          onOpenWhatsAppShare={() => handleOpenWhatsAppShare()}
          onNavigateToInitiative={() => {
            const listEl = document.getElementById('initiatives-list-heading');
            if (listEl) {
              listEl.scrollIntoView({ behavior: 'smooth' });
            }
          }}
        />
      </div>

      {/* Initiatives Section Header & Filter Controls */}
      <div className="space-y-4">
        <div id="initiatives-list-heading" className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-[#2C3333] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#5A7D6F]" />
                Daftar Inisiatif & Status Kemajuan ({displayedInitiatives.length})
              </h3>
              {totalCommentsCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#5A7D6F]/10 text-[#385046] border border-[#5A7D6F]/25">
                  <MessageSquare className="w-3 h-3 text-[#5A7D6F]" /> {totalCommentsCount} Catatan Diskusi
                </span>
              )}
            </div>
            <p className="text-xs text-[#596565] mt-0.5">
              Pemantauan rencana aksi, milestone kunci, dan metrik dampak yang dikawal oleh {currentCandidate.fullName}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => handleOpenWhatsAppShare()}
              className="px-3 py-2 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] border border-[#25D366]/30 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
              title="Bagikan Ringkasan Inisiatif ke WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Bagikan WA</span>
            </button>

            <ExportSpreadsheetButton
              initiatives={displayedInitiatives}
              currentPillarFilter={pillarFilter}
              variant="compact"
              label="Ekspor Laporan Fasilitator"
            />
            <button
              onClick={() => setIsAddInitiativeOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Inisiatif Baru
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white border border-[#DCD7C9] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#7F8D8D]" />
            <input
              type="text"
              placeholder="Cari inisiatif, target entitas..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-[#FAF8F2] text-xs text-[#2C3333] pl-9 pr-3 py-2 rounded-xl border border-[#DCD7C9] focus:outline-none focus:border-[#5A7D6F] placeholder-[#7F8D8D]"
            />
          </div>

          {/* Pillar filter pills */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            <span className="text-[11px] font-semibold text-[#7F8D8D] mr-1">Pilar:</span>
            {['all', 'Berdakwah', 'Bersyariah', 'Berjamaah', 'Bermuamalah'].map(p => (
              <button
                key={p}
                onClick={() => setPillarFilter(p)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  pillarFilter === p
                    ? 'bg-[#5A7D6F] text-white font-bold'
                    : 'bg-[#FAF8F2] text-[#596565] hover:bg-[#EFECE1] border border-[#DCD7C9]'
                }`}
              >
                {p === 'all' ? 'Semua' : p}
              </button>
            ))}
          </div>

          {/* Status filter pills */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            <span className="text-[11px] font-semibold text-[#7F8D8D] mr-1">Status:</span>
            {['all', 'Sedang Berjalan', 'Selesai Kaffah', 'Menunggu Verifikasi'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  statusFilter === s
                    ? 'bg-[#3F4E4F] text-white font-bold'
                    : 'bg-[#FAF8F2] text-[#596565] hover:bg-[#EFECE1] border border-[#DCD7C9]'
                }`}
              >
                {s === 'all' ? 'Semua' : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Initiatives Cards List */}
      {displayedInitiatives.length === 0 ? (
        <div className="bg-white border border-[#DCD7C9] rounded-2xl p-8 text-center space-y-3">
          <Layers className="w-10 h-10 text-[#7F8D8D] mx-auto" />
          <h4 className="text-sm font-bold text-[#2C3333]">Tidak Ditemukan Inisiatif</h4>
          <p className="text-xs text-[#596565]">
            Belum ada inisiatif yang cocok dengan filter yang dipilih. Silakan sesuaikan filter atau tambahkan inisiatif baru.
          </p>
          <button
            onClick={() => setIsAddInitiativeOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#5A7D6F] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Inisiatif Sekarang
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {displayedInitiatives.map(init => {
            const totalMilestones = init.milestones.length;
            const completedMilestones = init.milestones.filter(m => m.completed).length;

            return (
              <div
                key={init.id}
                className="bg-white border border-[#DCD7C9] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4 flex flex-col justify-between hover:border-[#5A7D6F] transition-all"
              >
                <div className="space-y-3">
                  {/* Card Header Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${getPillarBadgeStyle(
                          init.pillar
                        )}`}
                      >
                        {init.pillar}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${getPriorityBadgeStyle(
                          init.priority
                        )}`}
                      >
                        Prioritas {init.priority}
                      </span>
                    </div>

                    {/* Status Select dropdown */}
                    <div className="flex items-center gap-1">
                      <select
                        value={init.status}
                        onChange={e => handleChangeStatus(init.id, e.target.value as InitiativeStatus)}
                        className={`text-[10px] font-bold px-2 py-1 rounded-lg border focus:outline-none cursor-pointer ${
                          init.status === 'Selesai Kaffah'
                            ? 'bg-[#5A7D6F] text-white border-[#48665A]'
                            : init.status === 'Sedang Berjalan'
                            ? 'bg-[#FAF8F2] text-[#385046] border-[#5A7D6F]'
                            : 'bg-[#FAF8F2] text-[#886447] border-[#A27B5C]'
                        }`}
                      >
                        <option value="Belum Dimulai">Belum Dimulai</option>
                        <option value="Sedang Berjalan">Sedang Berjalan</option>
                        <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                        <option value="Selesai Kaffah">Selesai Kaffah</option>
                        <option value="Tertunda">Tertunda</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleOpenWhatsAppShare(init.id)}
                        className="p-1 rounded-lg text-[#25D366] hover:bg-[#25D366]/15 transition-all cursor-pointer"
                        title="Bagikan Inisiatif Ini ke WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteInitiative(init.id)}
                        className="p-1 rounded-lg text-[#7F8D8D] hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                        title="Hapus Inisiatif"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Title & Entity */}
                  <div>
                    <h4 className="text-base font-bold text-[#2C3333] tracking-tight leading-snug">
                      {init.title}
                    </h4>
                    <p className="text-xs text-[#596565] flex items-center gap-1 mt-1">
                      <Building2 className="w-3.5 h-3.5 text-[#7F8D8D] shrink-0" />
                      <span className="font-semibold text-[#2C3333]">{init.targetEntity}</span>
                    </p>
                  </div>

                  {/* Dates & Timeline */}
                  <div className="flex items-center gap-4 text-[11px] text-[#7F8D8D]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#5A7D6F]" /> Mulai: {init.startDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#A27B5C]" /> Target: {init.targetCompletionDate}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-[#596565] leading-relaxed">
                    {init.description}
                  </p>

                  {/* Impact Metric Box */}
                  <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-[#5A7D6F]" />
                      <span className="text-xs text-[#596565] font-semibold">{init.impactMetric.label}:</span>
                    </div>
                    <span className="text-xs font-bold text-[#385046]">{init.impactMetric.value}</span>
                  </div>

                  {/* Progress Bar & Milestone Counter */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#2C3333]">
                        Kemajuan Milestone ({completedMilestones}/{totalMilestones})
                      </span>
                      <span className="font-black text-[#5A7D6F]">{init.progressPercentage}%</span>
                    </div>

                    <div className="w-full bg-[#EFECE1] h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          init.progressPercentage === 100 ? 'bg-[#5A7D6F]' : 'bg-[#5A7D6F]'
                        }`}
                        style={{ width: `${init.progressPercentage}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Interactive Milestones List */}
                  <div className="space-y-2 pt-2">
                    <span className="text-[11px] font-bold text-[#7F8D8D] uppercase tracking-wider block">
                      Tahapan Aksi Lapangan (Klik untuk update):
                    </span>
                    <div className="space-y-1.5">
                      {init.milestones.map(m => (
                        <button
                          key={m.id}
                          onClick={() => handleToggleMilestone(init.id, m.id)}
                          className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-start gap-2.5 transition-all cursor-pointer ${
                            m.completed
                              ? 'bg-[#5A7D6F]/10 border-[#5A7D6F]/30 text-[#2C3333]'
                              : 'bg-[#FAF8F2] border-[#DCD7C9] text-[#596565] hover:bg-[#EFECE1]'
                          }`}
                        >
                          {m.completed ? (
                            <CheckSquare className="w-4 h-4 text-[#5A7D6F] shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-[#7F8D8D] shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1 min-w-0">
                            <span className={m.completed ? 'line-through text-[#596565]' : 'font-medium'}>
                              {m.label}
                            </span>
                            {m.dueDate && (
                              <span className="text-[10px] text-[#7F8D8D] block mt-0.5">
                                Target: {m.dueDate}
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Notes snippet */}
                  {init.notes && (
                    <div className="p-2.5 bg-[#FAF6F2] rounded-xl border border-[#CCAFA0]/50 text-[11px] text-[#886447]">
                      <strong>Catatan Lapangan:</strong> {init.notes}
                    </div>
                  )}

                  {/* Real-time Contextual Collaborative Notes Section */}
                  <InitiativeCollaborativeNotes
                    initiative={init}
                    onAddComment={handleAddComment}
                    onDeleteComment={handleDeleteComment}
                    onTogglePinComment={handleTogglePinComment}
                  />
                </div>

                {/* Footer Meta */}
                <div className="pt-3 border-t border-[#DCD7C9] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7F8D8D]">
                  <div className="flex items-center gap-3">
                    <span>Update: {init.lastUpdated || init.startDate}</span>
                    <span className="font-semibold text-[#5A7D6F]">Fasilitator: {currentCandidate.fullName.split(',')[0]}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenWhatsAppShare(init.id)}
                    className="px-2.5 py-1 rounded-lg bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] border border-[#25D366]/30 font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>Kirim Update WA</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Tambah Inisiatif Baru */}
      {isAddInitiativeOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCD7C9] rounded-3xl max-w-xl w-full p-6 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-[#DCD7C9] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#2C3333]">Tambah Inisiatif Baru Fasilitator</h3>
                <p className="text-xs text-[#596565]">
                  Fasilitator Penanggung Jawab: <strong>{currentCandidate.fullName}</strong>
                </p>
              </div>
              <button
                onClick={() => setIsAddInitiativeOpen(false)}
                className="text-[#7F8D8D] hover:text-[#2C3333] text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateInitiative} className="space-y-4 text-xs">
              {/* Title */}
              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Judul Inisiatif / Program *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Digitalisasi Kas & POS Muamalah Bebas Riba"
                  value={newInitData.title}
                  onChange={e => setNewInitData({ ...newInitData, title: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none"
                />
              </div>

              {/* Pillar and Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Pilar 4B *</label>
                  <select
                    value={newInitData.pillar}
                    onChange={e => setNewInitData({ ...newInitData, pillar: e.target.value as Pillar4B })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none cursor-pointer"
                  >
                    <option value="Berdakwah">Berdakwah (Konten Kaffah)</option>
                    <option value="Bersyariah">Bersyariah (Verifikasi Akad)</option>
                    <option value="Berjamaah">Berjamaah (Mobilisasi Masjid)</option>
                    <option value="Bermuamalah">Bermuamalah (Sentra UMKM Halal)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Prioritas *</label>
                  <select
                    value={newInitData.priority}
                    onChange={e => setNewInitData({ ...newInitData, priority: e.target.value as InitiativePriority })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none cursor-pointer"
                  >
                    <option value="Tinggi">Tinggi</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Rendah">Rendah</option>
                  </select>
                </div>
              </div>

              {/* Target Entity */}
              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Entitas Target / Masjid / UMKM Mitra *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Masjid Raya Mujahidin & 14 UMKM Coblong"
                  value={newInitData.targetEntity}
                  onChange={e => setNewInitData({ ...newInitData, targetEntity: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none"
                />
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Tanggal Mulai</label>
                  <input
                    type="date"
                    value={newInitData.startDate}
                    onChange={e => setNewInitData({ ...newInitData, startDate: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Target Selesai</label>
                  <input
                    type="date"
                    value={newInitData.targetCompletionDate}
                    onChange={e => setNewInitData({ ...newInitData, targetCompletionDate: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Deskripsi Singkat Inisiatif</label>
                <textarea
                  rows={2}
                  placeholder="Rincian tujuan program dan pendekatan yang dilakukan fasilitator..."
                  value={newInitData.description}
                  onChange={e => setNewInitData({ ...newInitData, description: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none"
                />
              </div>

              {/* Impact Metric */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Label Metrik Dampak</label>
                  <input
                    type="text"
                    placeholder="Contoh: Jamaah Terlayani"
                    value={newInitData.impactLabel}
                    onChange={e => setNewInitData({ ...newInitData, impactLabel: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Nilai Metrik</label>
                  <input
                    type="text"
                    placeholder="Contoh: 1.850 Jamaah / 10 UMKM"
                    value={newInitData.impactValue}
                    onChange={e => setNewInitData({ ...newInitData, impactValue: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none"
                  />
                </div>
              </div>

              {/* Milestones Management */}
              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Tahapan / Milestone Aksi</label>
                <div className="space-y-1.5 mb-2">
                  {newInitData.milestones.map((m, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#FAF8F2] border border-[#DCD7C9] flex items-center justify-center text-[10px] text-[#596565] font-bold">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={m}
                        onChange={e => {
                          const updated = [...newInitData.milestones];
                          updated[idx] = e.target.value;
                          setNewInitData({ ...newInitData, milestones: updated });
                        }}
                        className="flex-1 bg-[#FAF8F2] text-[#2C3333] p-2 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = newInitData.milestones.filter((_, i) => i !== idx);
                          setNewInitData({ ...newInitData, milestones: updated });
                        }}
                        className="text-[#7F8D8D] hover:text-rose-600 p-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Tambah milestone baru..."
                    value={newMilestoneInput}
                    onChange={e => setNewMilestoneInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (newMilestoneInput.trim()) {
                          setNewInitData({
                            ...newInitData,
                            milestones: [...newInitData.milestones, newMilestoneInput.trim()]
                          });
                          setNewMilestoneInput('');
                        }
                      }
                    }}
                    className="flex-1 bg-[#FAF8F2] text-[#2C3333] p-2 rounded-lg border border-[#DCD7C9]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newMilestoneInput.trim()) {
                        setNewInitData({
                          ...newInitData,
                          milestones: [...newInitData.milestones, newMilestoneInput.trim()]
                        });
                        setNewMilestoneInput('');
                      }
                    }}
                    className="px-3 py-2 bg-[#FAF8F2] hover:bg-[#EFECE1] text-[#2C3333] border border-[#DCD7C9] font-bold rounded-lg cursor-pointer"
                  >
                    + Tambah
                  </button>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Catatan Lapangan Tambahan</label>
                <textarea
                  rows={2}
                  placeholder="Catatan koordinasi, jadwal kunjungan, atau kendala lapangan..."
                  value={newInitData.notes}
                  onChange={e => setNewInitData({ ...newInitData, notes: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DCD7C9]">
                <button
                  type="button"
                  onClick={() => setIsAddInitiativeOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#596565] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white font-bold cursor-pointer"
                >
                  Simpan Inisiatif
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Share Modal for Initiatives & Achievements */}
      {currentCandidate && (
        <WhatsAppShareModal
          isOpen={isWhatsAppModalOpen}
          onClose={() => setIsWhatsAppModalOpen(false)}
          candidate={currentCandidate}
          initiatives={initiatives}
          initialInitiativeId={whatsAppInitialInitiativeId}
        />
      )}
    </div>
  );
};
