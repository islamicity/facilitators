import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  Pin,
  Trash2,
  Sparkles,
  ShieldCheck,
  UserCheck,
  Building2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Tag,
  ThumbsUp,
  Flame,
  Plus
} from 'lucide-react';
import { InitiativeComment, FacilitatorInitiative } from '../types';

interface InitiativeCollaborativeNotesProps {
  initiative: FacilitatorInitiative;
  onAddComment: (initiativeId: string, comment: Omit<InitiativeComment, 'id' | 'timestamp'>) => void;
  onDeleteComment: (initiativeId: string, commentId: string) => void;
  onTogglePinComment: (initiativeId: string, commentId: string) => void;
}

type CommentCategory = 'Catatan Lapangan' | 'Review Syariah' | 'Arahan Manajerial' | 'Feedback Positif';
type AuthorRole = 'Manager / Dewan Pembina' | 'Fasilitator' | 'Auditor Syariah' | 'Koordinator Lapangan';

export const InitiativeCollaborativeNotes: React.FC<InitiativeCollaborativeNotesProps> = ({
  initiative,
  onAddComment,
  onDeleteComment,
  onTogglePinComment
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  
  // Composer state
  const [authorRole, setAuthorRole] = useState<AuthorRole>('Manager / Dewan Pembina');
  const [authorName, setAuthorName] = useState<string>('Ustadz H. Lukman Hakim');
  const [category, setCategory] = useState<CommentCategory>('Arahan Manajerial');
  const [commentText, setCommentText] = useState<string>('');
  const [isPinned, setIsPinned] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const comments = initiative.comments || [];

  // Quick preset templates for rapid managerial/field input
  const quickTemplates = [
    {
      label: '⚡ Akselerasi Verifikasi',
      text: 'Mohon koordinasikan dengan sekretaris DKM untuk percepatan verifikasi berkas sebelum akhir pekan.',
      role: 'Manager / Dewan Pembina' as AuthorRole,
      category: 'Arahan Manajerial' as CommentCategory
    },
    {
      label: '🕌 Kesepakatan DKM',
      text: 'Ketua DKM telah menyetujui jadwal sosialisasi dan siap memfasilitasi tempat serta sarana prasarana.',
      role: 'Fasilitator' as AuthorRole,
      category: 'Catatan Lapangan' as CommentCategory
    },
    {
      label: '📑 Fatwa Syariah Sah',
      text: 'Struktur akad dan skema pembagian hasil telah ditelaah dan memenuhi seluruh kaidah fatwa DSN-MUI.',
      role: 'Auditor Syariah' as AuthorRole,
      category: 'Review Syariah' as CommentCategory
    },
    {
      label: '✨ Apresiasi Kaffah',
      text: 'Eksekusi program di lapangan sangat rapi, jamaah menyambut dengan antusias dan tertib.',
      role: 'Manager / Dewan Pembina' as AuthorRole,
      category: 'Feedback Positif' as CommentCategory
    }
  ];

  // When role changes, update suggested author name & default category
  const handleRoleChange = (newRole: AuthorRole) => {
    setAuthorRole(newRole);
    if (newRole === 'Manager / Dewan Pembina') {
      setAuthorName('Ustadz H. Lukman Hakim');
      setCategory('Arahan Manajerial');
    } else if (newRole === 'Fasilitator') {
      setAuthorName(initiative.facilitatorName.split(',')[0] || 'Fasilitator Lapangan');
      setCategory('Catatan Lapangan');
    } else if (newRole === 'Auditor Syariah') {
      setAuthorName('Dewan Pakar Muamalah');
      setCategory('Review Syariah');
    } else {
      setAuthorName('Koordinator Wilayah ABDICity');
      setCategory('Catatan Lapangan');
    }
  };

  const handleApplyTemplate = (tmpl: typeof quickTemplates[0]) => {
    setAuthorRole(tmpl.role);
    handleRoleChange(tmpl.role);
    setCategory(tmpl.category);
    setCommentText(tmpl.text);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSubmitting(true);
    onAddComment(initiative.id, {
      authorId: authorRole === 'Fasilitator' ? initiative.facilitatorId : `user-${Date.now()}`,
      authorName: authorName.trim() || 'Tim Ekosistem',
      authorRole,
      category,
      content: commentText.trim(),
      pinned: isPinned
    });

    setCommentText('');
    setIsPinned(false);
    setIsSubmitting(false);
  };

  // Sort: pinned first, then newest
  const sortedComments = [...comments].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  const filteredComments = sortedComments.filter(c => {
    if (filterCategory === 'all') return true;
    return c.category === filterCategory;
  });

  const getRoleBadge = (role: AuthorRole) => {
    switch (role) {
      case 'Manager / Dewan Pembina':
        return {
          bg: 'bg-[#2C3333] text-white border-[#3F4E4F]',
          icon: <ShieldCheck className="w-3 h-3 text-amber-300" />
        };
      case 'Fasilitator':
        return {
          bg: 'bg-[#5A7D6F] text-white border-[#48665A]',
          icon: <UserCheck className="w-3 h-3 text-emerald-200" />
        };
      case 'Auditor Syariah':
        return {
          bg: 'bg-[#A27B5C] text-white border-[#886447]',
          icon: <CheckCircle2 className="w-3 h-3 text-amber-200" />
        };
      case 'Koordinator Lapangan':
        return {
          bg: 'bg-[#3F4E4F] text-white border-[#2C3333]',
          icon: <Building2 className="w-3 h-3 text-slate-300" />
        };
    }
  };

  const getCategoryColor = (cat?: CommentCategory) => {
    switch (cat) {
      case 'Arahan Manajerial':
        return 'bg-amber-100/80 text-amber-900 border-amber-300';
      case 'Review Syariah':
        return 'bg-emerald-100/80 text-emerald-900 border-emerald-300';
      case 'Feedback Positif':
        return 'bg-teal-100/80 text-teal-900 border-teal-300';
      case 'Catatan Lapangan':
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  return (
    <div className="pt-3 mt-3 border-t border-[#DCD7C9]/80 space-y-3">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-2 text-xs font-black text-[#2C3333] hover:text-[#5A7D6F] transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#5A7D6F]" />
            <span>Catatan Kolaboratif & Diskusi Kontekstual</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF8F2] border border-[#DCD7C9] text-[#596565]">
              {comments.length}
            </span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-[#596565]">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-semibold hidden sm:inline">Sinkronisasi Real-Time</span>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-3 pt-1">
          {/* Filter Pills */}
          {comments.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 text-[10px]">
              <span className="text-[#7F8D8D] font-semibold mr-1">Filter Kategori:</span>
              {['all', 'Arahan Manajerial', 'Catatan Lapangan', 'Review Syariah', 'Feedback Positif'].map(fc => (
                <button
                  key={fc}
                  type="button"
                  onClick={() => setFilterCategory(fc)}
                  className={`px-2 py-0.5 rounded-md font-bold transition-all cursor-pointer ${
                    filterCategory === fc
                      ? 'bg-[#5A7D6F] text-white shadow-2xs'
                      : 'bg-[#FAF8F2] text-[#596565] border border-[#DCD7C9] hover:bg-[#EFECE1]'
                  }`}
                >
                  {fc === 'all' ? 'Semua' : fc}
                </button>
              ))}
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
            {filteredComments.length === 0 ? (
              <div className="p-3 bg-[#FAF8F2]/70 rounded-xl border border-dashed border-[#DCD7C9] text-center space-y-1">
                <p className="text-[11px] font-semibold text-[#596565]">
                  {filterCategory === 'all'
                    ? 'Belum ada catatan kolaboratif pada inisiatif ini.'
                    : `Tidak ada catatan dengan kategori "${filterCategory}".`}
                </p>
                <p className="text-[10px] text-[#7F8D8D]">
                  Manajer, auditor, atau fasilitator dapat menambahkan instruksi atau feedback langsung di bawah ini.
                </p>
              </div>
            ) : (
              filteredComments.map(comment => {
                const roleBadge = getRoleBadge(comment.authorRole);
                return (
                  <div
                    key={comment.id}
                    className={`p-3 rounded-xl border transition-all text-xs space-y-1.5 ${
                      comment.pinned
                        ? 'bg-amber-50/50 border-amber-300/80 shadow-2xs ring-1 ring-amber-400/20'
                        : 'bg-[#FAF8F2] border-[#DCD7C9]'
                    }`}
                  >
                    {/* Comment Header */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {/* Role pill */}
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border shadow-2xs ${roleBadge.bg}`}
                        >
                          {roleBadge.icon}
                          <span>{comment.authorRole}</span>
                        </span>

                        {/* Author name */}
                        <span className="font-bold text-[#2C3333] text-[11px]">
                          {comment.authorName}
                        </span>

                        {/* Category tag */}
                        {comment.category && (
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-semibold border ${getCategoryColor(
                              comment.category
                            )}`}
                          >
                            {comment.category}
                          </span>
                        )}
                      </div>

                      {/* Actions & Timestamp */}
                      <div className="flex items-center gap-1 text-[10px] text-[#7F8D8D]">
                        <Clock className="w-3 h-3" />
                        <span>{comment.timestamp}</span>

                        {/* Pin toggle button */}
                        <button
                          type="button"
                          onClick={() => onTogglePinComment(initiative.id, comment.id)}
                          className={`p-1 rounded-md transition-all cursor-pointer ${
                            comment.pinned
                              ? 'text-amber-600 bg-amber-100 hover:bg-amber-200'
                              : 'text-[#7F8D8D] hover:text-amber-600 hover:bg-amber-50'
                          }`}
                          title={comment.pinned ? 'Lepas Sematan (Unpin)' : 'Sematkan ke Teratas (Pin)'}
                        >
                          <Pin className="w-3 h-3" />
                        </button>

                        {/* Delete button */}
                        <button
                          type="button"
                          onClick={() => onDeleteComment(initiative.id, comment.id)}
                          className="p-1 rounded-md text-[#7F8D8D] hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                          title="Hapus Catatan"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <p className="text-[#3F4E4F] text-[11px] leading-relaxed whitespace-pre-wrap pl-0.5">
                      {comment.content}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick-Insert Templates */}
          <div className="space-y-1 pt-1">
            <span className="text-[10px] font-bold text-[#7F8D8D] uppercase tracking-wider block">
              Template Cepat Arahan & Update:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickTemplates.map((tmpl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyTemplate(tmpl)}
                  className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-white border border-[#DCD7C9] text-[#385046] hover:border-[#5A7D6F] hover:bg-[#FAF8F2] transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                >
                  <span>{tmpl.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Composer Form */}
          <form onSubmit={handleSubmit} className="p-3 bg-[#FAF8F2] rounded-xl border border-[#DCD7C9] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#2C3333] flex items-center gap-1">
                <Plus className="w-3.5 h-3.5 text-[#5A7D6F]" /> Tulis Catatan / Arahan Baru:
              </span>

              {/* Role selector dropdown */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-semibold text-[#596565]">Sebagai:</span>
                <select
                  value={authorRole}
                  onChange={e => handleRoleChange(e.target.value as AuthorRole)}
                  className="text-[10px] font-bold px-2 py-1 rounded-lg border border-[#DCD7C9] bg-white text-[#2C3333] focus:outline-hidden focus:ring-1 focus:ring-[#5A7D6F] cursor-pointer"
                >
                  <option value="Manager / Dewan Pembina">Manager / Dewan Pembina</option>
                  <option value="Fasilitator">Fasilitator ({initiative.facilitatorName.split(',')[0]})</option>
                  <option value="Auditor Syariah">Auditor Syariah</option>
                  <option value="Koordinator Lapangan">Koordinator Lapangan</option>
                </select>
              </div>
            </div>

            {/* Author Name and Category Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-[#596565] mb-0.5">
                  Nama Penulis / Jabatan:
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={e => setAuthorName(e.target.value)}
                  placeholder="Nama pemberi catatan..."
                  className="w-full text-[11px] px-2.5 py-1.5 rounded-lg border border-[#DCD7C9] bg-white text-[#2C3333] focus:outline-hidden focus:ring-1 focus:ring-[#5A7D6F]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-[#596565] mb-0.5">
                  Kategori Catatan:
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as CommentCategory)}
                  className="w-full text-[11px] px-2.5 py-1.5 rounded-lg border border-[#DCD7C9] bg-white text-[#2C3333] focus:outline-hidden focus:ring-1 focus:ring-[#5A7D6F] cursor-pointer"
                >
                  <option value="Arahan Manajerial">Arahan Manajerial</option>
                  <option value="Catatan Lapangan">Catatan Lapangan</option>
                  <option value="Review Syariah">Review Syariah</option>
                  <option value="Feedback Positif">Feedback Positif</option>
                </select>
              </div>
            </div>

            {/* Textarea Input */}
            <div>
              <textarea
                rows={2}
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                onKeyDown={e => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    handleSubmit(e);
                  }
                }}
                placeholder={`Tulis arahan konteksual, catatan kendala lapangan, atau catatan syariah untuk "${initiative.title.slice(0, 35)}..." (Ctrl+Enter untuk kirim)`}
                className="w-full text-xs p-2.5 rounded-lg border border-[#DCD7C9] bg-white text-[#2C3333] placeholder-[#7F8D8D] focus:outline-hidden focus:ring-1 focus:ring-[#5A7D6F] resize-y"
              />
            </div>

            {/* Submit & Pin Toolbar */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label className="flex items-center gap-1.5 text-[10px] text-[#596565] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={e => setIsPinned(e.target.checked)}
                  className="rounded border-[#DCD7C9] text-[#5A7D6F] focus:ring-[#5A7D6F]"
                />
                <span className="flex items-center gap-1 font-semibold">
                  <Pin className="w-3 h-3 text-amber-600" /> Sematkan di posisi teratas
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting || !commentText.trim()}
                className="px-3.5 py-1.5 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Catatan</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
