import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Square,
  BookOpen,
  ShieldCheck,
  Building2,
  Store,
  Plus,
  Trash2,
  RotateCcw,
  Calendar,
  ArrowUpRight,
  CheckCircle2
} from 'lucide-react';
import { FacilitatorInitiative, Pillar4B } from '../types';
import { QUARTER_OPTIONS, QuarterId } from '../utils/quarterlyKpiTargets';

interface QuarterlyMilestoneChecklistProps {
  selectedQuarter: QuarterId;
  onSelectQuarter: (quarter: QuarterId) => void;
  initiatives: FacilitatorInitiative[];
  onNavigateToInitiatives?: () => void;
}

interface ChecklistMilestoneItem {
  id: string;
  label: string;
  dueDate: string;
  completed: boolean;
  isCustom?: boolean;
}

type QuarterChecklistState = Record<Pillar4B, ChecklistMilestoneItem[]>;
type StoredChecklistsMap = Partial<Record<QuarterId, QuarterChecklistState>>;
type StatusFilter = 'all' | 'pending' | 'completed';

const STORAGE_KEY = 'abdicity_quarterly_pillar_milestones_v1';

const PILLAR_META: {
  pillar: Pillar4B;
  subtitle: string;
  color: string;
  softBg: string;
  borderTint: string;
  textAccent: string;
  icon: React.ElementType;
}[] = [
  {
    pillar: 'Berdakwah',
    subtitle: 'Literasi, Kurikulum & Bank Khutbah',
    color: '#5A7D6F',
    softBg: 'bg-[#5A7D6F]/10',
    borderTint: 'border-[#5A7D6F]/25',
    textAccent: 'text-[#385046]',
    icon: BookOpen
  },
  {
    pillar: 'Bersyariah',
    subtitle: 'Audit Akad DSN-MUI & Sertifikasi Halal',
    color: '#3F4E4F',
    softBg: 'bg-[#3F4E4F]/10',
    borderTint: 'border-[#3F4E4F]/25',
    textAccent: 'text-[#2C3333]',
    icon: ShieldCheck
  },
  {
    pillar: 'Berjamaah',
    subtitle: 'Kemitraan DKM & Digitalisasi Jamaah',
    color: '#8F7D6B',
    softBg: 'bg-[#8F7D6B]/12',
    borderTint: 'border-[#8F7D6B]/25',
    textAccent: 'text-[#5F4E3E]',
    icon: Building2
  },
  {
    pillar: 'Bermuamalah',
    subtitle: 'UMKM Halal, POS Syariah & Qardhul Hasan',
    color: '#A27B5C',
    softBg: 'bg-[#A27B5C]/12',
    borderTint: 'border-[#A27B5C]/25',
    textAccent: 'text-[#886447]',
    icon: Store
  }
];

function buildDefaultMilestones(quarter: QuarterId): QuarterChecklistState {
  const endDates: Record<QuarterId, [string, string, string, string]> = {
    'Q3-2026': ['31 Jul 2026', '20 Agu 2026', '10 Sep 2026', '30 Sep 2026'],
    'Q4-2026': ['31 Okt 2026', '20 Nov 2026', '10 Des 2026', '31 Des 2026'],
    'Q1-2027': ['31 Jan 2027', '20 Feb 2027', '10 Mar 2027', '31 Mar 2027'],
    'Q2-2027': ['30 Apr 2027', '20 Mei 2027', '10 Jun 2027', '30 Jun 2027']
  };
  const d = endDates[quarter];
  const isInitialQ3 = quarter === 'Q3-2026';

  return {
    Berdakwah: [
      {
        id: `${quarter}-bd-1`,
        label: 'Finalisasi kurikulum & silabus dakwah tematik kuartalan',
        dueDate: d[0],
        completed: isInitialQ3
      },
      {
        id: `${quarter}-bd-2`,
        label: 'Publikasi bank materi khutbah Jumat & kultum siap pakai',
        dueDate: d[1],
        completed: isInitialQ3
      },
      {
        id: `${quarter}-bd-3`,
        label: 'Pelaksanaan kajian rutin & siaran dakwah digital terintegrasi',
        dueDate: d[2],
        completed: false
      },
      {
        id: `${quarter}-bd-4`,
        label: 'Evaluasi dampak literasi jamaah & survei umpan balik DKM',
        dueDate: d[3],
        completed: false
      }
    ],
    Bersyariah: [
      {
        id: `${quarter}-bs-1`,
        label: 'Pemetaan & verifikasi awal akad transaksi UMKM binaan',
        dueDate: d[0],
        completed: isInitialQ3
      },
      {
        id: `${quarter}-bs-2`,
        label: 'Penyelesaian audit kepatuhan bebas riba & gharar DSN-MUI',
        dueDate: d[1],
        completed: isInitialQ3
      },
      {
        id: `${quarter}-bs-3`,
        label: 'Pendampingan sertifikasi halal & uji kompetensi fasilitator',
        dueDate: d[2],
        completed: false
      },
      {
        id: `${quarter}-bs-4`,
        label: 'Penerbitan laporan kepatuhan syariah kuartalan untuk pembina',
        dueDate: d[3],
        completed: false
      }
    ],
    Berjamaah: [
      {
        id: `${quarter}-bj-1`,
        label: 'Penyelarasan program kerja bersama DKM masjid mitra',
        dueDate: d[0],
        completed: isInitialQ3
      },
      {
        id: `${quarter}-bj-2`,
        label: 'Digitalisasi basis data jamaah & broadcast jadwal kajian',
        dueDate: d[1],
        completed: false
      },
      {
        id: `${quarter}-bj-3`,
        label: 'Aktivasi pelaporan kas transparan & kotak infak digital',
        dueDate: d[2],
        completed: false
      },
      {
        id: `${quarter}-bj-4`,
        label: 'Konsolidasi lintas masjid & forum koordinasi fasilitator',
        dueDate: d[3],
        completed: false
      }
    ],
    Bermuamalah: [
      {
        id: `${quarter}-bm-1`,
        label: 'Onboarding UMKM halal baru ke dalam direktori ekosistem',
        dueDate: d[0],
        completed: isInitialQ3
      },
      {
        id: `${quarter}-bm-2`,
        label: 'Implementasi pencatatan POS syariah & pemisahan kas usaha',
        dueDate: d[1],
        completed: false
      },
      {
        id: `${quarter}-bm-3`,
        label: 'Penyaluran dan monitoring pembiayaan Qardhul Hasan',
        dueDate: d[2],
        completed: false
      },
      {
        id: `${quarter}-bm-4`,
        label: 'Review pertumbuhan omzet agregat & bazar sentra halal jamaah',
        dueDate: d[3],
        completed: false
      }
    ]
  };
}

function loadChecklists(): StoredChecklistsMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveChecklists(map: StoredChecklistsMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage write errors
  }
}

export const QuarterlyMilestoneChecklist: React.FC<QuarterlyMilestoneChecklistProps> = ({
  selectedQuarter,
  onSelectQuarter,
  initiatives,
  onNavigateToInitiatives
}) => {
  const [storedMap, setStoredMap] = useState<StoredChecklistsMap>(() => loadChecklists());
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [addingPillar, setAddingPillar] = useState<Pillar4B | null>(null);
  const [newLabel, setNewLabel] = useState<string>('');
  const [newDueDate, setNewDueDate] = useState<string>('');

  useEffect(() => {
    saveChecklists(storedMap);
  }, [storedMap]);

  const activeChecklist: QuarterChecklistState = useMemo(() => {
    const saved = storedMap[selectedQuarter];
    const defaults = buildDefaultMilestones(selectedQuarter);
    if (!saved) return defaults;
    return {
      Berdakwah: Array.isArray(saved.Berdakwah) ? saved.Berdakwah : defaults.Berdakwah,
      Bersyariah: Array.isArray(saved.Bersyariah) ? saved.Bersyariah : defaults.Bersyariah,
      Berjamaah: Array.isArray(saved.Berjamaah) ? saved.Berjamaah : defaults.Berjamaah,
      Bermuamalah: Array.isArray(saved.Bermuamalah) ? saved.Bermuamalah : defaults.Bermuamalah
    };
  }, [storedMap, selectedQuarter]);

  // Aggregate live field initiative milestone counts per pillar
  const liveFieldStats = useMemo(() => {
    const map: Record<Pillar4B, { done: number; total: number }> = {
      Berdakwah: { done: 0, total: 0 },
      Bersyariah: { done: 0, total: 0 },
      Berjamaah: { done: 0, total: 0 },
      Bermuamalah: { done: 0, total: 0 }
    };
    initiatives.forEach((init) => {
      if (!init.milestones || !map[init.pillar]) return;
      map[init.pillar].total += init.milestones.length;
      map[init.pillar].done += init.milestones.filter((m) => m.completed).length;
    });
    return map;
  }, [initiatives]);

  const overallStats = useMemo(() => {
    let completed = 0;
    let total = 0;
    (Object.keys(activeChecklist) as Pillar4B[]).forEach((pillar) => {
      const items = activeChecklist[pillar];
      total += items.length;
      completed += items.filter((i) => i.completed).length;
    });
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, pct };
  }, [activeChecklist]);

  const activeQuarterMeta =
    QUARTER_OPTIONS.find((q) => q.id === selectedQuarter) || QUARTER_OPTIONS[0];

  const handleToggleItem = (pillar: Pillar4B, itemId: string) => {
    setStoredMap((prev) => {
      const current = prev[selectedQuarter] || buildDefaultMilestones(selectedQuarter);
      const nextItems = (current[pillar] || []).map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      );
      return {
        ...prev,
        [selectedQuarter]: {
          ...current,
          [pillar]: nextItems
        }
      };
    });
  };

  const handleAddItem = (pillar: Pillar4B) => {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    const item: ChecklistMilestoneItem = {
      id: `${selectedQuarter}-${pillar}-custom-${Date.now()}`,
      label: trimmed,
      dueDate: newDueDate.trim() || activeQuarterMeta.period,
      completed: false,
      isCustom: true
    };
    setStoredMap((prev) => {
      const current = prev[selectedQuarter] || buildDefaultMilestones(selectedQuarter);
      return {
        ...prev,
        [selectedQuarter]: {
          ...current,
          [pillar]: [...(current[pillar] || []), item]
        }
      };
    });
    setNewLabel('');
    setNewDueDate('');
    setAddingPillar(null);
  };

  const handleDeleteItem = (pillar: Pillar4B, itemId: string) => {
    setStoredMap((prev) => {
      const current = prev[selectedQuarter] || buildDefaultMilestones(selectedQuarter);
      return {
        ...prev,
        [selectedQuarter]: {
          ...current,
          [pillar]: (current[pillar] || []).filter((item) => item.id !== itemId)
        }
      };
    });
  };

  const handleResetQuarter = () => {
    setStoredMap((prev) => {
      const next = { ...prev };
      delete next[selectedQuarter];
      return next;
    });
  };

  const isCustomized = Boolean(storedMap[selectedQuarter]);

  return (
    <div className="bg-white border border-[#DCD7C9] rounded-2xl shadow-xs overflow-hidden">
      {/* Header */}
      <div className="bg-linear-to-r from-[#FAF8F2] via-[#F4F0E6] to-[#FAF8F2] border-b border-[#DCD7C9] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#5A7D6F] text-white">
                <CheckSquare className="w-3 h-3" />
                Checklist Kuartalan 4B
              </span>
              <span className="text-[11px] font-semibold text-[#596565]">
                {activeQuarterMeta.label} · {activeQuarterMeta.period}
              </span>
            </div>
            <h2 className="text-lg font-black text-[#2C3333] tracking-tight">
              Checklist Milestone Penyelesaian Pilar 4B
            </h2>
            <p className="text-xs text-[#596565] max-w-2xl">
              Pantau dan centang tonggak pencapaian strategis tiap pilar untuk kuartal aktif, lengkap dengan ringkasan progres milestone inisiatif lapangan.
            </p>
          </div>

          {/* Right Controls: Quarter Select + Status Filter */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 bg-white border border-[#DCD7C9] rounded-xl px-2.5 py-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#5A7D6F]" />
              <select
                value={selectedQuarter}
                onChange={(e) => onSelectQuarter(e.target.value as QuarterId)}
                className="text-xs font-bold text-[#2C3333] bg-transparent focus:outline-hidden cursor-pointer"
                aria-label="Pilih kuartal milestone"
              >
                {QUARTER_OPTIONS.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white border border-[#DCD7C9] rounded-xl p-0.5 flex items-center text-[11px] font-bold">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'pending', label: 'Aktif' },
                  { id: 'completed', label: 'Selesai' }
                ] as { id: StatusFilter; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    statusFilter === opt.id
                      ? 'bg-[#5A7D6F] text-white'
                      : 'text-[#596565] hover:text-[#2C3333] hover:bg-[#FAF8F2]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {isCustomized && (
              <button
                type="button"
                onClick={handleResetQuarter}
                title="Kembalikan checklist kuartal ini ke daftar standar"
                className="px-2.5 py-1.5 rounded-xl bg-white border border-[#DCD7C9] text-[11px] font-bold text-[#596565] hover:text-[#2C3333] hover:border-[#5A7D6F] transition-colors flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Overall Progress Strip */}
        <div className="mt-4 pt-4 border-t border-[#DCD7C9]/70 flex flex-col sm:flex-row sm:items-center gap-3 tabular-nums">
          <div className="flex items-center gap-2 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-[#5A7D6F]" />
            <span className="text-xs font-bold text-[#2C3333]">
              Capaian Keseluruhan {activeQuarterMeta.label}:
            </span>
            <span className="text-xs font-semibold text-[#596565]">
              {overallStats.completed} / {overallStats.total} milestone
            </span>
          </div>
          <div className="flex-1 flex items-center gap-3">
            <div className="flex-1 bg-white h-2.5 rounded-full overflow-hidden border border-[#DCD7C9]">
              <div
                className="h-full bg-[#5A7D6F] rounded-full transition-all duration-300"
                style={{ width: `${overallStats.pct}%` }}
              />
            </div>
            <span className="text-sm font-black text-[#385046] w-11 text-right">
              {overallStats.pct}%
            </span>
          </div>
        </div>
      </div>

      {/* 4B Pillar Checklist Grid */}
      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {PILLAR_META.map((meta) => {
          const Icon = meta.icon;
          const items = activeChecklist[meta.pillar] || [];
          const completedCount = items.filter((i) => i.completed).length;
          const totalCount = items.length;
          const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
          const fieldStat = liveFieldStats[meta.pillar];

          const visibleItems = items.filter((item) => {
            if (statusFilter === 'pending') return !item.completed;
            if (statusFilter === 'completed') return item.completed;
            return true;
          });

          const isAdding = addingPillar === meta.pillar;

          return (
            <div
              key={meta.pillar}
              className="rounded-2xl border border-[#DCD7C9] bg-[#FAF8F2]/50 flex flex-col overflow-hidden"
            >
              {/* Pillar Card Header */}
              <div className="p-4 bg-white border-b border-[#DCD7C9]/70 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl ${meta.softBg} border ${meta.borderTint} flex items-center justify-center shrink-0`}
                    >
                      <Icon className={`w-4 h-4 ${meta.textAccent}`} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-black text-[#2C3333] leading-tight">
                        Pilar {meta.pillar}
                      </h3>
                      <p className="text-[11px] text-[#596565] truncate">{meta.subtitle}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="text-sm font-black text-[#2C3333]">{pct}%</span>
                    <span className="block text-[10px] font-semibold text-[#596565]">
                      {completedCount}/{totalCount} Tuntas
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 rounded-full bg-[#EFECE1] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: meta.color }}
                  />
                </div>
              </div>

              {/* Checklist Rows */}
              <div className="p-3 sm:p-4 space-y-2 flex-1">
                {visibleItems.length === 0 ? (
                  <p className="text-[11px] text-[#7F8D8D] py-4 text-center">
                    {statusFilter === 'completed'
                      ? 'Belum ada milestone yang ditandai selesai.'
                      : statusFilter === 'pending'
                      ? 'Seluruh milestone pada pilar ini sudah selesai!'
                      : 'Belum ada milestone terdaftar untuk pilar ini.'}
                  </p>
                ) : (
                  visibleItems.map((item) => (
                    <div
                      key={item.id}
                      className={`group flex items-start gap-2.5 p-2.5 rounded-xl border transition-colors ${
                        item.completed
                          ? 'bg-white/70 border-[#DCD7C9]/70'
                          : 'bg-white border-[#DCD7C9] hover:border-[#5A7D6F]/50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleItem(meta.pillar, item.id)}
                        className="mt-0.5 shrink-0 cursor-pointer focus:outline-hidden"
                        aria-label={
                          item.completed
                            ? `Tandai belum selesai: ${item.label}`
                            : `Tandai selesai: ${item.label}`
                        }
                      >
                        {item.completed ? (
                          <CheckSquare className="w-4 h-4" style={{ color: meta.color }} />
                        ) : (
                          <Square className="w-4 h-4 text-[#8B9797] group-hover:text-[#5A7D6F]" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleItem(meta.pillar, item.id)}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <span
                          className={`text-xs leading-snug block ${
                            item.completed
                              ? 'line-through text-[#7F8D8D]'
                              : 'text-[#2C3333] font-medium'
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="text-[10px] text-[#7F8D8D] mt-0.5 block tabular-nums">
                          Target: {item.dueDate}
                          {item.isCustom ? ' · Kustom' : ''}
                        </span>
                      </button>

                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(meta.pillar, item.id)}
                          title="Hapus milestone kustom"
                          className="p-1 rounded-lg text-[#9AA5A5] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))
                )}

                {/* Inline Add Milestone Form */}
                {isAdding ? (
                  <div className="p-2.5 rounded-xl bg-white border border-[#5A7D6F]/50 space-y-2">
                    <input
                      type="text"
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddItem(meta.pillar);
                        if (e.key === 'Escape') {
                          setAddingPillar(null);
                          setNewLabel('');
                          setNewDueDate('');
                        }
                      }}
                      placeholder={`Tulis milestone baru Pilar ${meta.pillar}...`}
                      autoFocus
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#DCD7C9] bg-[#FAF8F2] text-[#2C3333] placeholder-[#7F8D8D] focus:outline-hidden focus:ring-1 focus:ring-[#5A7D6F]"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={newDueDate}
                        onChange={(e) => setNewDueDate(e.target.value)}
                        placeholder={`Tenggat (cth. ${activeQuarterMeta.period})`}
                        className="flex-1 min-w-[140px] px-2.5 py-1 text-[11px] rounded-lg border border-[#DCD7C9] bg-[#FAF8F2] text-[#2C3333] placeholder-[#7F8D8D] focus:outline-hidden focus:ring-1 focus:ring-[#5A7D6F]"
                      />
                      <div className="flex items-center gap-1.5 ml-auto">
                        <button
                          type="button"
                          onClick={() => {
                            setAddingPillar(null);
                            setNewLabel('');
                            setNewDueDate('');
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#596565] hover:bg-[#FAF8F2] cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddItem(meta.pillar)}
                          disabled={!newLabel.trim()}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold text-white transition-colors ${
                            newLabel.trim()
                              ? 'bg-[#5A7D6F] hover:bg-[#48665A] cursor-pointer'
                              : 'bg-[#9AA5A5] cursor-not-allowed'
                          }`}
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingPillar(meta.pillar);
                      setNewLabel('');
                      setNewDueDate('');
                    }}
                    className="w-full py-1.5 px-2.5 rounded-xl border border-dashed border-[#DCD7C9] hover:border-[#5A7D6F] text-[11px] font-bold text-[#596565] hover:text-[#385046] hover:bg-white transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Milestone {meta.pillar}</span>
                  </button>
                )}
              </div>

              {/* Card Footer: Live Field Initiative Milestones */}
              <div className="px-4 py-2.5 border-t border-[#DCD7C9]/70 bg-white flex items-center justify-between gap-2 text-[11px] tabular-nums">
                <span className="text-[#596565]">
                  Inisiatif lapangan:{' '}
                  <strong className="text-[#2C3333]">
                    {fieldStat.done}/{fieldStat.total}
                  </strong>{' '}
                  milestone selesai
                </span>
                {onNavigateToInitiatives && (
                  <button
                    type="button"
                    onClick={onNavigateToInitiatives}
                    className="font-bold text-[#5A7D6F] hover:text-[#385046] flex items-center gap-0.5 cursor-pointer shrink-0"
                  >
                    <span>Detail</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
