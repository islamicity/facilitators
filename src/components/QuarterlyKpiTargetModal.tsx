import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  Check,
  Copy,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  X
} from 'lucide-react';
import { Pillar4B } from '../types';
import {
  DEFAULT_QUARTERLY_TARGETS,
  QUARTER_OPTIONS,
  QUARTERLY_KPI_FIELDS,
  QuarterId,
  QuarterlyKpiValues,
  QuarterlyTargetKey
} from '../utils/quarterlyKpiTargets';

interface QuarterlyKpiTargetModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedQuarter: QuarterId;
  onSelectQuarter: (quarter: QuarterId) => void;
  initialPillar: Pillar4B;
  currentTargets: QuarterlyKpiValues;
  previousQuarterTargets?: QuarterlyKpiValues;
  actualValues: Record<QuarterlyTargetKey, number>;
  onSaveTargets: (quarter: QuarterId, values: QuarterlyKpiValues) => void;
  onResetQuarter: (quarter: QuarterId) => void;
}

const PILLAR_META: Record<
  Pillar4B,
  { icon: React.ElementType; color: string; description: string }
> = {
  Berdakwah: {
    icon: BookOpen,
    color: '#5A7D6F',
    description: 'Sasaran inisiatif dakwah, modul kurikulum, jamaah binaan, dan jadwal khutbah.'
  },
  Bersyariah: {
    icon: ShieldCheck,
    color: '#3F4E4F',
    description: 'Sasaran inisiatif syariah, audit skema DSN-MUI, fasilitator tersertifikasi, dan indeks kepatuhan.'
  },
  Berjamaah: {
    icon: Building2,
    color: '#8F7D6B',
    description: 'Sasaran program masjid, kemitraan DKM, integrasi jamaah, dan digitalisasi kas.'
  },
  Bermuamalah: {
    icon: Store,
    color: '#A27B5C',
    description: 'Sasaran inkubasi UMKM halal, omzet bulanan, dan penyaluran modal Qardhul Hasan.'
  }
};

const PILLAR_LIST: Pillar4B[] = ['Berdakwah', 'Bersyariah', 'Berjamaah', 'Bermuamalah'];

export const QuarterlyKpiTargetModal: React.FC<QuarterlyKpiTargetModalProps> = ({
  isOpen,
  onClose,
  selectedQuarter,
  onSelectQuarter,
  initialPillar,
  currentTargets,
  previousQuarterTargets,
  actualValues,
  onSaveTargets,
  onResetQuarter
}) => {
  const [activePillar, setActivePillar] = useState<Pillar4B>(initialPillar);
  const [draft, setDraft] = useState<QuarterlyKpiValues>(currentTargets);

  useEffect(() => {
    if (isOpen) {
      setActivePillar(initialPillar);
      setDraft(currentTargets);
    }
  }, [isOpen, initialPillar, currentTargets, selectedQuarter]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const activeFields = useMemo(
    () => QUARTERLY_KPI_FIELDS.filter((f) => f.pillar === activePillar),
    [activePillar]
  );

  const quarterMeta = QUARTER_OPTIONS.find((q) => q.id === selectedQuarter) || QUARTER_OPTIONS[0];
  const hasUnsavedChanges = useMemo(
    () => QUARTERLY_KPI_FIELDS.some((f) => draft[f.id] !== currentTargets[f.id]),
    [draft, currentTargets]
  );

  const isActivePillarModifiedFromDefault = useMemo(() => {
    const defaults = DEFAULT_QUARTERLY_TARGETS[selectedQuarter];
    return activeFields.some((f) => draft[f.id] !== defaults[f.id]);
  }, [activeFields, draft, selectedQuarter]);

  if (!isOpen) return null;

  const updateField = (id: QuarterlyTargetKey, nextRaw: number) => {
    const field = QUARTERLY_KPI_FIELDS.find((f) => f.id === id);
    if (!field || Number.isNaN(nextRaw)) return;
    let clamped = Math.max(field.min, nextRaw);
    if (field.max !== undefined) {
      clamped = Math.min(field.max, clamped);
    }
    const normalized = field.isDecimal
      ? Math.round(clamped * 10) / 10
      : Math.round(clamped);
    setDraft((prev) => ({
      ...prev,
      [id]: normalized
    }));
  };

  const handleResetActivePillar = () => {
    const defaults = DEFAULT_QUARTERLY_TARGETS[selectedQuarter];
    setDraft((prev) => {
      const next = { ...prev };
      activeFields.forEach((f) => {
        next[f.id] = defaults[f.id];
      });
      return next;
    });
  };

  const handleCopyPreviousQuarter = () => {
    if (!previousQuarterTargets) return;
    setDraft((prev) => {
      const next = { ...prev };
      activeFields.forEach((f) => {
        next[f.id] = previousQuarterTargets[f.id];
      });
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveTargets(selectedQuarter, draft);
    onClose();
  };

  const pillarColor = PILLAR_META[activePillar].color;
  const PillarIcon = PILLAR_META[activePillar].icon;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-[#2C3333]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Pengaturan Target KPI Kuartalan 4 Pilar"
        className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-[#FDFCF8] border-l border-[#DCD7C9] shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#3F4E4F] text-white border-b border-[#2C3333] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#5A7D6F] flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold tracking-tight truncate">
                Atur Target KPI Kuartalan 4B
              </h2>
              <p className="text-[11px] text-[#DCD7C9] truncate">
                {quarterMeta.label} · {quarterMeta.period}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#DCD7C9] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            aria-label="Tutup pengaturan target KPI"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Quarter Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#596565] block">
                Periode Kuartal
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-[#EFECE1] p-1 rounded-xl">
                {QUARTER_OPTIONS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onSelectQuarter(q.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                      selectedQuarter === q.id
                        ? 'bg-white text-[#2C3333] shadow-xs'
                        : 'text-[#596565] hover:text-[#2C3333]'
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Pillar Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#596565] block">
                Pilih Pilar 4B
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {PILLAR_LIST.map((pillar) => {
                  const Icon = PILLAR_META[pillar].icon;
                  const isActive = activePillar === pillar;
                  return (
                    <button
                      key={pillar}
                      type="button"
                      onClick={() => setActivePillar(pillar)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'text-white border-transparent'
                          : 'bg-white text-[#596565] border-[#DCD7C9] hover:bg-[#FAF8F2] hover:text-[#2C3333]'
                      }`}
                      style={
                        isActive ? { backgroundColor: PILLAR_META[pillar].color } : undefined
                      }
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{pillar}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Pillar Context + Utilities */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DCD7C9]">
              <div className="flex items-center gap-2 min-w-0">
                <PillarIcon className="w-4 h-4 shrink-0" style={{ color: pillarColor }} />
                <p className="text-xs text-[#596565] leading-snug">
                  {PILLAR_META[activePillar].description}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {previousQuarterTargets && (
                  <button
                    type="button"
                    onClick={handleCopyPreviousQuarter}
                    className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[11px] font-semibold text-[#2C3333] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Copy className="w-3 h-3 text-[#5A7D6F]" />
                    <span>Salin Kuartal Lalu</span>
                  </button>
                )}
                {isActivePillarModifiedFromDefault && (
                  <button
                    type="button"
                    onClick={handleResetActivePillar}
                    className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[11px] font-semibold text-[#596565] hover:text-[#2C3333] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Pilar</span>
                  </button>
                )}
              </div>
            </div>

            {/* KPI Target Inputs */}
            <div className="space-y-4">
              {activeFields.map((field) => {
                const actual = actualValues[field.id] ?? 0;
                const target = draft[field.id];
                const previewPct = target > 0 ? Math.min(100, Math.round((actual / target) * 100)) : 0;
                const defaultVal = DEFAULT_QUARTERLY_TARGETS[selectedQuarter][field.id];
                const isModified = target !== defaultVal;
                const statusLabel =
                  previewPct >= 100
                    ? 'Tercapai'
                    : previewPct >= 70
                    ? 'On Track'
                    : 'Akselerasi';

                return (
                  <div
                    key={field.id}
                    className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#2C3333]">
                          {field.label}
                        </p>
                        <p className="text-[11px] text-[#7F8D8D] mt-0.5 tabular-nums">
                          Aktual saat ini:{' '}
                          <strong className="text-[#2C3333]">
                            {field.isDecimal ? actual.toFixed(1) : actual.toLocaleString('id-ID')}
                          </strong>{' '}
                          {field.unit}
                          {isModified ? ` · Default: ${defaultVal}` : ''}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                          previewPct >= 100
                            ? 'text-[#385046]'
                            : previewPct >= 70
                            ? 'text-[#5A7D6F]'
                            : 'text-[#886447]'
                        }`}
                      >
                        {previewPct}% · {statusLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateField(field.id, target - field.step)}
                        className="w-9 h-9 rounded-lg bg-white hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] flex items-center justify-center shrink-0 cursor-pointer"
                        aria-label={`Kurangi target ${field.label}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      <div className="relative flex-1">
                        <input
                          type="number"
                          step={field.step}
                          min={field.min}
                          max={field.max}
                          value={target}
                          onChange={(e) => {
                            const parsed = parseFloat(e.target.value);
                            if (!Number.isNaN(parsed)) {
                              updateField(field.id, parsed);
                            }
                          }}
                          className="w-full h-9 px-3 pr-24 rounded-lg bg-white border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none text-xs font-bold text-[#2C3333] tabular-nums"
                          aria-label={`Target ${field.label}`}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#7F8D8D] pointer-events-none">
                          {field.unit}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateField(field.id, target + field.step)}
                        className="w-9 h-9 rounded-lg bg-white hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] flex items-center justify-center shrink-0 cursor-pointer"
                        aria-label={`Tambah target ${field.label}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-[#EFECE1] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${previewPct}%`,
                          backgroundColor: pillarColor
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-[#FAF8F2] border-t border-[#DCD7C9] flex flex-wrap items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetQuarter(selectedQuarter);
                setDraft(DEFAULT_QUARTERLY_TARGETS[selectedQuarter]);
              }}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#596565] hover:text-[#2C3333] hover:bg-[#EFECE1] transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset {quarterMeta.label}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-white hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-semibold text-[#2C3333] cursor-pointer whitespace-nowrap shrink-0"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{hasUnsavedChanges ? 'Simpan Target' : 'Tutup & Terapkan'}</span>
              </button>
            </div>
          </div>
        </form>
      </aside>
    </>
  );
};
