import React, { useState } from 'react';
import {
  Award,
  Trophy,
  Crown,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Users,
  HeartHandshake,
  Store,
  TrendingUp,
  Zap,
  Scale,
  Flame,
  FileCheck,
  Lock,
  Unlock,
  ChevronRight,
  Star,
  Gift,
  X,
  Compass,
  Check,
  ArrowUpRight,
  MessageCircle
} from 'lucide-react';
import {
  CandidateApplication,
  FacilitatorInitiative,
  FacilitatorBadge,
  BadgeTier,
  BadgeCategory
} from '../types';
import { calculateFacilitatorAchievements } from '../utils/achievementEngine';
import confetti from 'canvas-confetti';

interface FacilitatorBadgesShowcaseProps {
  candidate: CandidateApplication;
  initiatives: FacilitatorInitiative[];
  onNavigateToInitiative?: () => void;
  onOpenWhatsAppShare?: () => void;
}

export const FacilitatorBadgesShowcase: React.FC<FacilitatorBadgesShowcaseProps> = ({
  candidate,
  initiatives,
  onNavigateToInitiative,
  onOpenWhatsAppShare
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPillarFilter, setSelectedPillarFilter] = useState<string>('all');
  const [inspectedBadge, setInspectedBadge] = useState<FacilitatorBadge | null>(null);

  const achievementSummary = calculateFacilitatorAchievements(candidate, initiatives);
  const { badges, unlockedBadgesCount, totalBadgesCount, completionRate, highestBadgeTier } = achievementSummary;

  // Filtered badges for modal
  const filteredBadges = badges.filter(b => {
    if (selectedPillarFilter === 'all') return true;
    if (selectedPillarFilter === 'unlocked') return b.unlocked;
    if (selectedPillarFilter === 'locked') return !b.unlocked;
    return b.pillar === selectedPillarFilter;
  });

  const handleCelebrateBadge = (badge: FacilitatorBadge) => {
    setInspectedBadge(badge);
    if (badge.unlocked) {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.75 }
      });
    }
  };

  // Helper to render icon by name
  const renderBadgeIcon = (iconName: string, className: string = 'w-5 h-5') => {
    switch (iconName) {
      case 'BookOpen':
        return <BookOpen className={className} />;
      case 'Sparkles':
        return <Sparkles className={className} />;
      case 'Award':
        return <Award className={className} />;
      case 'ShieldCheck':
        return <ShieldCheck className={className} />;
      case 'CheckCircle2':
        return <CheckCircle2 className={className} />;
      case 'FileCheck':
        return <FileCheck className={className} />;
      case 'Users':
        return <Users className={className} />;
      case 'HeartHandshake':
        return <HeartHandshake className={className} />;
      case 'Trophy':
        return <Trophy className={className} />;
      case 'Store':
        return <Store className={className} />;
      case 'TrendingUp':
        return <TrendingUp className={className} />;
      case 'Zap':
        return <Zap className={className} />;
      case 'Scale':
        return <Scale className={className} />;
      case 'Flame':
        return <Flame className={className} />;
      case 'Crown':
        return <Crown className={className} />;
      default:
        return <Star className={className} />;
    }
  };

  const getTierColorStyle = (tier: BadgeTier, isUnlocked: boolean) => {
    if (!isUnlocked) {
      return {
        bg: 'bg-slate-100/80',
        border: 'border-slate-200',
        text: 'text-slate-400',
        pill: 'bg-slate-200 text-slate-500',
        glow: ''
      };
    }
    switch (tier) {
      case 'Kaffah Master':
        return {
          bg: 'bg-gradient-to-br from-amber-500/15 via-emerald-500/10 to-[#5A7D6F]/20',
          border: 'border-amber-400/80',
          text: 'text-amber-700',
          pill: 'bg-gradient-to-r from-amber-500 to-emerald-600 text-white font-black',
          glow: 'ring-2 ring-amber-400/30 shadow-md'
        };
      case 'Emas':
        return {
          bg: 'bg-amber-50/90',
          border: 'border-amber-300',
          text: 'text-amber-800',
          pill: 'bg-amber-100 text-amber-900 border border-amber-300',
          glow: 'shadow-2xs'
        };
      case 'Perak':
        return {
          bg: 'bg-slate-50',
          border: 'border-slate-300',
          text: 'text-slate-800',
          pill: 'bg-slate-200 text-slate-800 border border-slate-300',
          glow: 'shadow-2xs'
        };
      case 'Perunggu':
      default:
        return {
          bg: 'bg-amber-900/5',
          border: 'border-amber-800/20',
          text: 'text-amber-900',
          pill: 'bg-amber-900/10 text-amber-900 border border-amber-900/20',
          glow: 'shadow-2xs'
        };
    }
  };

  const getPillarColor = (pillar: BadgeCategory) => {
    switch (pillar) {
      case 'Berdakwah':
        return 'text-[#385046] bg-[#5A7D6F]/15 border-[#5A7D6F]/30';
      case 'Bersyariah':
        return 'text-[#2C3333] bg-[#3F4E4F]/15 border-[#3F4E4F]/30';
      case 'Berjamaah':
        return 'text-[#5A4E41] bg-[#8F7D6B]/15 border-[#8F7D6B]/30';
      case 'Bermuamalah':
        return 'text-[#886447] bg-[#A27B5C]/15 border-[#A27B5C]/30';
      case 'Ekosistem Kaffah':
      default:
        return 'text-amber-900 bg-amber-100/80 border-amber-300';
    }
  };

  const unlockedBadges = badges.filter(b => b.unlocked);
  const nextMilestoneBadges = badges.filter(b => !b.unlocked).slice(0, 2);

  return (
    <div className="pt-4 border-t border-[#DCD7C9] space-y-3.5">
      {/* Header with Title & Level Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-[#2C3333] tracking-tight flex items-center gap-1.5">
                Facilitator Achievement System & Milestone 4B
              </h3>
              <span className="px-2 py-0.2 rounded-full text-[10px] font-black bg-amber-50 text-amber-800 border border-amber-300">
                Tier: {highestBadgeTier}
              </span>
            </div>
            <p className="text-[11px] text-[#596565]">
              Penghargaan lencana atas pencapaian milestone dakwah, kepatuhan syariah, konsolidasi jamaah & UMKM.
            </p>
          </div>
        </div>

        {/* View All Badges & Share Buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onOpenWhatsAppShare && (
            <button
              type="button"
              onClick={onOpenWhatsAppShare}
              className="px-2.5 py-1.5 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/30 text-xs font-bold text-[#128C7E] flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
              title="Bagikan Capaian Lencana & Ringkasan Inisiatif ke WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Bagikan WA</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setIsModalOpen(true);
              setInspectedBadge(badges[0]);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-bold text-[#2C3333] hover:text-[#5A7D6F] flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
          >
            <span>Pusat Lencana ({unlockedBadgesCount}/{totalBadgesCount})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Mini Showcase: 4B Progress Bar & Top Unlocked Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        {/* Left: 4B Pillar Milestone Progress Summary */}
        <div className="lg:col-span-5 bg-[#FAF8F2] p-3 rounded-2xl border border-[#DCD7C9] space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-[#2C3333] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Penguasaan Milestone 4B
            </span>
            <span className="font-black text-[#5A7D6F]">{completionRate}% Lengkap</span>
          </div>

          {/* Pillars micro-bars */}
          <div className="grid grid-cols-4 gap-1.5 pt-0.5">
            {(['Berdakwah', 'Bersyariah', 'Berjamaah', 'Bermuamalah'] as const).map(p => {
              const summary = achievementSummary.pillarMilestoneSummary[p];
              return (
                <div key={p} className="bg-white p-1.5 rounded-lg border border-[#DCD7C9]/80 space-y-1">
                  <div className="flex items-center justify-between text-[9px] font-bold text-[#596565]">
                    <span className="truncate">{p.slice(3)}</span>
                    <span className="text-[#2C3333]">{summary.unlocked}/{summary.total}</span>
                  </div>
                  <div className="w-full bg-[#EFECE1] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#5A7D6F] h-full rounded-full transition-all duration-500"
                      style={{ width: `${summary.progressPercentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Badges Grid Showcase (Unlocked and In-Progress) */}
        <div className="lg:col-span-7 flex flex-wrap items-center gap-2">
          {unlockedBadges.slice(0, 4).map(badge => {
            const style = getTierColorStyle(badge.tier, true);
            return (
              <button
                key={badge.id}
                type="button"
                onClick={() => handleCelebrateBadge(badge)}
                className={`group relative p-2.5 rounded-xl border flex items-center gap-2.5 transition-all hover:scale-102 cursor-pointer ${style.bg} ${style.border} ${style.glow}`}
                title={`Klik untuk detail: ${badge.title}`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold shrink-0 ${
                  badge.tier === 'Kaffah Master' ? 'bg-amber-500 text-white' :
                  badge.tier === 'Emas' ? 'bg-amber-400 text-amber-950' :
                  badge.tier === 'Perak' ? 'bg-slate-300 text-slate-800' :
                  'bg-amber-900/20 text-amber-900'
                }`}>
                  {renderBadgeIcon(badge.icon, 'w-4 h-4')}
                </div>

                <div className="text-left">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-black text-[#2C3333] leading-tight block">
                      {badge.title}
                    </span>
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                  </div>
                  <span className="text-[10px] text-[#596565] block font-semibold">
                    {badge.pillar} • {badge.tier}
                  </span>
                </div>
              </button>
            );
          })}

          {/* Next achievable badge tease */}
          {nextMilestoneBadges.length > 0 && (
            <div
              onClick={() => {
                setIsModalOpen(true);
                setInspectedBadge(nextMilestoneBadges[0]);
              }}
              className="p-2.5 rounded-xl border border-dashed border-[#DCD7C9] bg-[#FAF8F2]/60 hover:bg-[#FAF8F2] flex items-center gap-2 cursor-pointer transition-all text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-200/80 text-slate-500 flex items-center justify-center shrink-0">
                <Lock className="w-3.5 h-3.5 text-slate-500" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#596565] block leading-tight">
                  {nextMilestoneBadges[0].title}
                </span>
                <span className="text-[9px] text-[#7F8D8D] font-semibold">
                  {nextMilestoneBadges[0].progressLabel}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FULL SYSTEM ACHIEVEMENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-[#DCD7C9] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="p-6 bg-[#FAF8F2] border-b border-[#DCD7C9] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 text-amber-700 flex items-center justify-center shadow-xs">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-black text-[#2C3333] tracking-tight">
                      Sistem Lencana & Milestone Fasilitator 4B
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#5A7D6F] text-white">
                      {unlockedBadgesCount} / {totalBadgesCount} Terbuka
                    </span>
                  </div>
                  <p className="text-xs text-[#596565] mt-0.5">
                    Portofolio pencapaian kader: <strong>{candidate.fullName}</strong> ({candidate.targetMasjid})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-[#7F8D8D] hover:text-[#2C3333] hover:bg-[#EFECE1] transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Navigation Pills */}
            <div className="px-6 py-3 bg-white border-b border-[#DCD7C9] flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[#7F8D8D] font-bold mr-1 text-[11px]">Filter Pilar:</span>
              {[
                { id: 'all', label: 'Semua Lencana' },
                { id: 'unlocked', label: `Terbuka (${unlockedBadgesCount})` },
                { id: 'locked', label: `Belum Terbuka (${totalBadgesCount - unlockedBadgesCount})` },
                { id: 'Berdakwah', label: 'Berdakwah' },
                { id: 'Bersyariah', label: 'Bersyariah' },
                { id: 'Berjamaah', label: 'Berjamaah' },
                { id: 'Bermuamalah', label: 'Bermuamalah' },
                { id: 'Ekosistem Kaffah', label: 'Ekosistem Kaffah' }
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedPillarFilter(f.id)}
                  className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${
                    selectedPillarFilter === f.id
                      ? 'bg-[#5A7D6F] text-white shadow-2xs'
                      : 'bg-[#FAF8F2] text-[#596565] hover:bg-[#EFECE1] border border-[#DCD7C9]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Modal Body: Split into Badge Grid and Selected Badge Inspector */}
            <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              {/* Badge Cards Grid */}
              <div className="lg:col-span-7 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredBadges.map(badge => {
                    const style = getTierColorStyle(badge.tier, badge.unlocked);
                    const isInspected = inspectedBadge?.id === badge.id;
                    return (
                      <div
                        key={badge.id}
                        onClick={() => handleCelebrateBadge(badge)}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between space-y-2.5 ${
                          style.bg
                        } ${style.border} ${isInspected ? 'ring-2 ring-[#5A7D6F] shadow-md scale-101' : 'hover:border-[#5A7D6F]/60'}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              badge.unlocked
                                ? (badge.tier === 'Kaffah Master' ? 'bg-amber-500 text-white shadow-xs' :
                                   badge.tier === 'Emas' ? 'bg-amber-400 text-amber-950' :
                                   badge.tier === 'Perak' ? 'bg-slate-300 text-slate-800' :
                                   'bg-amber-900/20 text-amber-900')
                                : 'bg-slate-200 text-slate-400'
                            }`}>
                              {renderBadgeIcon(badge.icon, 'w-4 h-4')}
                            </div>

                            <div>
                              <h4 className="text-xs font-black text-[#2C3333] leading-tight">
                                {badge.title}
                              </h4>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${getPillarColor(badge.pillar)}`}>
                                  {badge.pillar}
                                </span>
                                <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${style.pill}`}>
                                  {badge.tier}
                                </span>
                              </div>
                            </div>
                          </div>

                          {badge.unlocked ? (
                            <span className="p-1 rounded-full bg-emerald-100 text-emerald-700">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          ) : (
                            <span className="p-1 rounded-full bg-slate-200 text-slate-500">
                              <Lock className="w-3 h-3" />
                            </span>
                          )}
                        </div>

                        {/* Progress bar inside card */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="text-[#596565] font-semibold">Status Capaian:</span>
                            <span className="font-bold text-[#2C3333]">{badge.progressLabel}</span>
                          </div>
                          <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                badge.unlocked ? 'bg-emerald-600' : 'bg-[#5A7D6F]'
                              }`}
                              style={{
                                width: `${Math.min(100, (badge.currentProgress / badge.maxProgress) * 100)}%`
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Badge Detail Inspector Panel */}
              <div className="lg:col-span-5 bg-[#FAF8F2] p-5 rounded-3xl border border-[#DCD7C9] flex flex-col justify-between space-y-4">
                {inspectedBadge ? (
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start gap-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                        inspectedBadge.unlocked
                          ? (inspectedBadge.tier === 'Kaffah Master' ? 'bg-gradient-to-br from-amber-500 to-emerald-600 text-white' :
                             inspectedBadge.tier === 'Emas' ? 'bg-amber-400 text-amber-950' :
                             inspectedBadge.tier === 'Perak' ? 'bg-slate-300 text-slate-800' :
                             'bg-amber-900/20 text-amber-900')
                          : 'bg-slate-200 text-slate-400'
                      }`}>
                        {renderBadgeIcon(inspectedBadge.icon, 'w-6 h-6')}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-base font-black text-[#2C3333]">
                            {inspectedBadge.title}
                          </h3>
                          {inspectedBadge.unlocked && (
                            <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              Terbuka
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-[#596565]">
                          Kategori {inspectedBadge.pillar} • Tingkat {inspectedBadge.tier}
                        </p>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="bg-white p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
                      <span className="text-[10px] font-bold text-[#7F8D8D] uppercase tracking-wider block">
                        Deskripsi Milestone
                      </span>
                      <p className="text-xs text-[#2C3333] leading-relaxed">
                        {inspectedBadge.description}
                      </p>
                    </div>

                    {/* Requirements */}
                    <div className="bg-white p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
                      <span className="text-[10px] font-bold text-[#7F8D8D] uppercase tracking-wider block flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5 text-[#5A7D6F]" /> Syarat Pembukaan
                      </span>
                      <p className="text-xs text-[#385046] font-semibold leading-relaxed">
                        {inspectedBadge.requirement}
                      </p>
                    </div>

                    {/* Perks / Privileges */}
                    <div className="bg-white p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1">
                      <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block flex items-center gap-1">
                        <Gift className="w-3.5 h-3.5 text-amber-600" /> Benefit & Otorisasi Lencana
                      </span>
                      <p className="text-xs text-[#2C3333] font-bold leading-relaxed">
                        {inspectedBadge.rewardPerk}
                      </p>
                    </div>

                    {/* Unlocked Date or Action Step */}
                    {inspectedBadge.unlocked ? (
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-semibold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Diraih pada {inspectedBadge.unlockedAt || 'Agustus 2026'} melalui rekam jejak inisiatif lapangan.</span>
                      </div>
                    ) : (
                      <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
                        <span className="font-bold block flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Cara Membuka Lencana Ini:
                        </span>
                        <p className="text-[11px] leading-relaxed">
                          Tambahkan inisiatif atau selesaikan milestone pada pilar <strong>{inspectedBadge.pillar}</strong> untuk otomatis membuka lencana ini.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-[#7F8D8D]">
                    Pilih salah satu lencana di sebelah kiri untuk melihat detail persyaratan dan hak istimewanya.
                  </div>
                )}

                {/* Bottom action inside inspector */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
                  {onOpenWhatsAppShare && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsModalOpen(false);
                        onOpenWhatsAppShare();
                      }}
                      className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
                      <span>Bagikan Capaian WA</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      if (onNavigateToInitiative) onNavigateToInitiative();
                    }}
                    className="flex-1 w-full py-2.5 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                  >
                    <span>Tinjau Inisiatif & Update Milestone</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
