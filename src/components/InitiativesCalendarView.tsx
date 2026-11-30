import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Store,
  BookOpen,
  ShieldCheck,
  Filter,
  Layers,
  ArrowUpRight,
  Users,
  Target,
  Sparkles,
  CalendarDays,
  ListFilter,
  CheckSquare,
  AlertTriangle,
  Flag
} from 'lucide-react';
import {
  FacilitatorInitiative,
  CandidateApplication,
  Pillar4B,
  InitiativeStatus,
  InitiativePriority
} from '../types';
import { ExportSpreadsheetButton } from './ExportSpreadsheetButton';

interface InitiativesCalendarViewProps {
  initiatives: FacilitatorInitiative[];
  candidates: CandidateApplication[];
  onNavigateToFacilitatorDetail: (facilitatorId: string) => void;
  onNavigateToCommandCenter?: (pillar: Pillar4B) => void;
}

export const InitiativesCalendarView: React.FC<InitiativesCalendarViewProps> = ({
  initiatives,
  candidates,
  onNavigateToFacilitatorDetail,
  onNavigateToCommandCenter
}) => {
  // Current view date anchor (Default to August 2026 as current dataset anchor)
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(7); // 0-indexed: 7 = August
  const [selectedDateStr, setSelectedDateStr] = useState<string>('2026-08-20');
  const [viewMode, setViewMode] = useState<'calendar' | 'timeline' | 'facilitator-schedule'>('calendar');

  // Filters
  const [pillarFilter, setPillarFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [facilitatorFilter, setFacilitatorFilter] = useState<string>('all');
  const [showMilestones, setShowMilestones] = useState<boolean>(true);

  // Selected event modal/drawer state
  const [selectedInitiative, setSelectedInitiative] = useState<FacilitatorInitiative | null>(null);

  // Colors mapping for 4B Pillars
  const pillarColors: Record<Pillar4B, { primary: string; bg: string; border: string; text: string; lightBg: string }> = {
    Berdakwah: {
      primary: '#5A7D6F',
      bg: '#5A7D6F',
      lightBg: '#FAF8F2',
      border: '#5A7D6F',
      text: '#385046'
    },
    Bersyariah: {
      primary: '#3F4E4F',
      bg: '#3F4E4F',
      lightBg: '#FAF8F2',
      border: '#3F4E4F',
      text: '#2C3333'
    },
    Berjamaah: {
      primary: '#8F7D6B',
      bg: '#8F7D6B',
      lightBg: '#FAF8F2',
      border: '#8F7D6B',
      text: '#5A4E41'
    },
    Bermuamalah: {
      primary: '#A27B5C',
      bg: '#A27B5C',
      lightBg: '#FAF8F2',
      border: '#A27B5C',
      text: '#886447'
    }
  };

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  // Navigate months
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const handleGoToToday = () => {
    setCurrentYear(2026);
    setCurrentMonth(7); // August 2026
    setSelectedDateStr('2026-08-20');
  };

  // Filtered initiatives list based on dropdowns
  const filteredInitiatives = useMemo(() => {
    return initiatives.filter(init => {
      const matchPillar = pillarFilter === 'all' || init.pillar === pillarFilter;
      const matchStatus = statusFilter === 'all' || init.status === statusFilter;
      const matchFacilitator = facilitatorFilter === 'all' || init.facilitatorId === facilitatorFilter;
      return matchPillar && matchStatus && matchFacilitator;
    });
  }, [initiatives, pillarFilter, statusFilter, facilitatorFilter]);

  // Map of date string 'YYYY-MM-DD' -> List of items (initiatives + milestones)
  const calendarEventMap = useMemo(() => {
    const map = new Map<string, {
      initiativesDue: FacilitatorInitiative[];
      initiativesStarted: FacilitatorInitiative[];
      milestonesDue: { milestone: any; initiative: FacilitatorInitiative }[];
    }>();

    filteredInitiatives.forEach(init => {
      // 1. Target completion date
      if (init.targetCompletionDate) {
        if (!map.has(init.targetCompletionDate)) {
          map.set(init.targetCompletionDate, { initiativesDue: [], initiativesStarted: [], milestonesDue: [] });
        }
        map.get(init.targetCompletionDate)!.initiativesDue.push(init);
      }

      // 2. Start date
      if (init.startDate) {
        if (!map.has(init.startDate)) {
          map.set(init.startDate, { initiativesDue: [], initiativesStarted: [], milestonesDue: [] });
        }
        map.get(init.startDate)!.initiativesStarted.push(init);
      }

      // 3. Milestone due dates
      if (showMilestones && init.milestones) {
        init.milestones.forEach(m => {
          if (m.dueDate) {
            if (!map.has(m.dueDate)) {
              map.set(m.dueDate, { initiativesDue: [], initiativesStarted: [], milestonesDue: [] });
            }
            map.get(m.dueDate)!.milestonesDue.push({ milestone: m, initiative: init });
          }
        });
      }
    });

    return map;
  }, [filteredInitiatives, showMilestones]);

  // Calendar grid computation for the current month
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const days: {
      dayNum: number;
      dateStr: string;
      isCurrentMonth: boolean;
      isToday: boolean;
      events: {
        initiativesDue: FacilitatorInitiative[];
        initiativesStarted: FacilitatorInitiative[];
        milestonesDue: { milestone: any; initiative: FacilitatorInitiative }[];
      } | null;
    }[] = [];

    // Previous month padding days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const m = currentMonth === 0 ? 12 : currentMonth;
      const y = currentMonth === 0 ? currentYear - 1 : currentYear;
      const mStr = m.toString().padStart(2, '0');
      const dStr = dayNum.toString().padStart(2, '0');
      const dateStr = `${y}-${mStr}-${dStr}`;

      days.push({
        dayNum,
        dateStr,
        isCurrentMonth: false,
        isToday: dateStr === '2026-08-20',
        events: calendarEventMap.get(dateStr) || null
      });
    }

    // Current month days
    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const m = (currentMonth + 1).toString().padStart(2, '0');
      const d = dayNum.toString().padStart(2, '0');
      const dateStr = `${currentYear}-${m}-${d}`;

      days.push({
        dayNum,
        dateStr,
        isCurrentMonth: true,
        isToday: dateStr === '2026-08-20',
        events: calendarEventMap.get(dateStr) || null
      });
    }

    // Next month padding days to complete 35 or 42 grid cells
    const totalCells = days.length > 35 ? 42 : 35;
    const remainingCells = totalCells - days.length;
    for (let dayNum = 1; dayNum <= remainingCells; dayNum++) {
      const m = currentMonth === 11 ? 1 : currentMonth + 2;
      const y = currentMonth === 11 ? currentYear + 1 : currentYear;
      const mStr = m.toString().padStart(2, '0');
      const dStr = dayNum.toString().padStart(2, '0');
      const dateStr = `${y}-${mStr}-${dStr}`;

      days.push({
        dayNum,
        dateStr,
        isCurrentMonth: false,
        isToday: dateStr === '2026-08-20',
        events: calendarEventMap.get(dateStr) || null
      });
    }

    return days;
  }, [currentYear, currentMonth, calendarEventMap]);

  // Chronological timeline view items
  const timelineSchedule = useMemo(() => {
    const items: {
      type: 'target-due' | 'milestone-due';
      date: string;
      initiative: FacilitatorInitiative;
      milestone?: any;
      isPast: boolean;
      isToday: boolean;
    }[] = [];

    filteredInitiatives.forEach(init => {
      if (init.targetCompletionDate) {
        items.push({
          type: 'target-due',
          date: init.targetCompletionDate,
          initiative: init,
          isPast: init.targetCompletionDate < '2026-08-20',
          isToday: init.targetCompletionDate === '2026-08-20'
        });
      }

      if (showMilestones && init.milestones) {
        init.milestones.forEach(m => {
          if (m.dueDate) {
            items.push({
              type: 'milestone-due',
              date: m.dueDate,
              initiative: init,
              milestone: m,
              isPast: m.dueDate < '2026-08-20',
              isToday: m.dueDate === '2026-08-20'
            });
          }
        });
      }
    });

    // Sort by date ascending
    return items.sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredInitiatives, showMilestones]);

  // Selected date events summary
  const selectedDateEvents = useMemo(() => {
    return calendarEventMap.get(selectedDateStr) || {
      initiativesDue: [],
      initiativesStarted: [],
      milestonesDue: []
    };
  }, [calendarEventMap, selectedDateStr]);

  // Helper icons
  const getPillarIcon = (pillar: Pillar4B) => {
    switch (pillar) {
      case 'Berdakwah':
        return BookOpen;
      case 'Bersyariah':
        return ShieldCheck;
      case 'Berjamaah':
        return Building2;
      case 'Bermuamalah':
        return Store;
    }
  };

  const getStatusBadge = (status: InitiativeStatus) => {
    switch (status) {
      case 'Selesai Kaffah':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#5A7D6F] text-white">Selesai Kaffah</span>;
      case 'Sedang Berjalan':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#5A7D6F]/15 text-[#385046] border border-[#5A7D6F]/30">Sedang Berjalan</span>;
      case 'Menunggu Verifikasi':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#A27B5C]/15 text-[#886447] border border-[#A27B5C]/30">Menunggu Verifikasi</span>;
      case 'Tertunda':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">Tertunda</span>;
      case 'Belum Dimulai':
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FAF8F2] text-[#596565] border border-[#DCD7C9]">Belum Dimulai</span>;
    }
  };

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return '-';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const y = parts[0];
    const mIdx = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    return `${d} ${monthNames[mIdx] || ''} ${y}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-white border border-[#DCD7C9] rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#5A7D6F]/15 text-[#5A7D6F] flex items-center justify-center">
                <CalendarDays className="w-5 h-5" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#2C3333] tracking-tight">
                Jadwal & Linimasa Inisiatif 4 Pilar Kaffah
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#596565] max-w-3xl">
              Pantau tenggat waktu target penyelesaian inisiatif dan tahapan milestone lapangan fasilitator di pilar <strong>Berdakwah</strong>, <strong>Bersyariah</strong>, <strong>Berjamaah</strong>, dan <strong>Bermuamalah</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Spreadsheet Export Button */}
            <ExportSpreadsheetButton
              initiatives={filteredInitiatives}
              currentPillarFilter={pillarFilter}
              variant="secondary"
              label="Unduh Jadwal (CSV)"
            />

            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#FAF8F2] p-1 rounded-xl border border-[#DCD7C9]">
              <button
                onClick={() => setViewMode('calendar')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'calendar'
                    ? 'bg-[#5A7D6F] text-white shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333]'
                }`}
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>Kalender Bulanan</span>
              </button>
              <button
                onClick={() => setViewMode('timeline')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'timeline'
                    ? 'bg-[#5A7D6F] text-white shadow-xs'
                    : 'text-[#596565] hover:text-[#2C3333]'
                }`}
              >
                <ListFilter className="w-3.5 h-3.5" />
                <span>Linimasa Tenggat ({timelineSchedule.length})</span>
              </button>
            </div>

            <button
              onClick={handleGoToToday}
              className="px-3 py-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-bold text-[#2C3333] flex items-center gap-1 transition-all cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-[#5A7D6F]" />
              <span>Hari Ini</span>
            </button>
          </div>
        </div>

        {/* Global Filter Bar */}
        <div className="pt-3 border-t border-[#DCD7C9] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {/* Pillar filter */}
            <div className="flex items-center gap-1.5 bg-[#FAF8F2] px-2.5 py-1.5 rounded-xl border border-[#DCD7C9]">
              <Filter className="w-3.5 h-3.5 text-[#7F8D8D]" />
              <span className="text-[#7F8D8D] text-[11px]">Pilar:</span>
              <select
                value={pillarFilter}
                onChange={e => setPillarFilter(e.target.value)}
                className="bg-transparent font-bold text-[#2C3333] focus:outline-none cursor-pointer text-xs"
              >
                <option value="all">Semua Pilar (4B)</option>
                <option value="Berdakwah">Berdakwah</option>
                <option value="Bersyariah">Bersyariah</option>
                <option value="Berjamaah">Berjamaah</option>
                <option value="Bermuamalah">Bermuamalah</option>
              </select>
            </div>

            {/* Status filter */}
            <div className="flex items-center gap-1.5 bg-[#FAF8F2] px-2.5 py-1.5 rounded-xl border border-[#DCD7C9]">
              <span className="text-[#7F8D8D] text-[11px]">Status:</span>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="bg-transparent font-bold text-[#2C3333] focus:outline-none cursor-pointer text-xs"
              >
                <option value="all">Semua Status</option>
                <option value="Sedang Berjalan">Sedang Berjalan</option>
                <option value="Selesai Kaffah">Selesai Kaffah</option>
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
              </select>
            </div>

            {/* Facilitator filter */}
            <div className="flex items-center gap-1.5 bg-[#FAF8F2] px-2.5 py-1.5 rounded-xl border border-[#DCD7C9]">
              <Users className="w-3.5 h-3.5 text-[#7F8D8D]" />
              <span className="text-[#7F8D8D] text-[11px]">Fasilitator:</span>
              <select
                value={facilitatorFilter}
                onChange={e => setFacilitatorFilter(e.target.value)}
                className="bg-transparent font-bold text-[#2C3333] focus:outline-none cursor-pointer text-xs max-w-[140px] truncate"
              >
                <option value="all">Semua Fasilitator</option>
                {candidates.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.fullName.split(',')[0]}
                  </option>
                ))}
              </select>
            </div>

            {/* Milestone toggle checkbox */}
            <label className="flex items-center gap-1.5 bg-[#FAF8F2] px-2.5 py-1.5 rounded-xl border border-[#DCD7C9] cursor-pointer text-[#2C3333] font-medium text-[11px]">
              <input
                type="checkbox"
                checked={showMilestones}
                onChange={e => setShowMilestones(e.target.checked)}
                className="rounded text-[#5A7D6F] focus:ring-[#5A7D6F]"
              />
              <span>Tampilkan Milestone</span>
            </label>
          </div>

          {/* Color Legend */}
          <div className="flex items-center gap-3 text-[11px] font-semibold text-[#596565]">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5A7D6F]"></span> Berdakwah
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3F4E4F]"></span> Bersyariah
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8F7D6B]"></span> Berjamaah
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A27B5C]"></span> Bermuamalah
            </span>
          </div>
        </div>
      </div>

      {/* Main Calendar View Body */}
      {viewMode === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left / Center 2 Columns: The Big Calendar Grid */}
          <div className="lg:col-span-2 bg-white border border-[#DCD7C9] rounded-3xl p-5 sm:p-7 shadow-xs space-y-4">
            {/* Month & Year Navigation Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#DCD7C9]">
              <div className="flex items-center gap-3">
                <h3 className="text-lg sm:text-xl font-black text-[#2C3333]">
                  {monthNames[currentMonth]} {currentYear}
                </h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FAF8F2] border border-[#DCD7C9] text-[#596565] font-semibold">
                  {filteredInitiatives.length} Inisiatif Aktif
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={handlePrevMonth}
                  className="p-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] transition-all cursor-pointer"
                  title="Bulan Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] transition-all cursor-pointer"
                  title="Bulan Berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Day Names Grid */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-bold text-[#7F8D8D] py-1">
              {dayNames.map((d, i) => (
                <div key={d} className={`py-1 ${i === 0 ? 'text-amber-700' : ''}`}>
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar Cells Grid */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {calendarDays.map((cell, idx) => {
                const isSelected = cell.dateStr === selectedDateStr;
                const hasDue = cell.events && cell.events.initiativesDue.length > 0;
                const hasMilestone = cell.events && cell.events.milestonesDue.length > 0;
                const totalEventsCount = (cell.events?.initiativesDue.length || 0) + (cell.events?.milestonesDue.length || 0);

                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedDateStr(cell.dateStr)}
                    className={`min-h-[84px] sm:min-h-[100px] p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'ring-2 ring-[#5A7D6F] border-[#5A7D6F] bg-[#FAF8F2]'
                        : cell.isCurrentMonth
                        ? 'bg-white border-[#DCD7C9] hover:border-[#5A7D6F]/60'
                        : 'bg-[#FAF8F2]/50 border-[#DCD7C9]/40 opacity-40 hover:opacity-80'
                    }`}
                  >
                    {/* Day Number and Badges */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                          cell.isToday
                            ? 'bg-[#5A7D6F] text-white'
                            : isSelected
                            ? 'bg-[#2C3333] text-white'
                            : 'text-[#2C3333]'
                        }`}
                      >
                        {cell.dayNum}
                      </span>

                      {totalEventsCount > 0 && (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-[#5A7D6F]/15 text-[#385046]">
                          {totalEventsCount}
                        </span>
                      )}
                    </div>

                    {/* Events Mini Preview Badges */}
                    <div className="space-y-1 mt-1 overflow-hidden">
                      {/* Target completion badges */}
                      {cell.events?.initiativesDue.slice(0, 2).map((init, i) => {
                        const colorMeta = pillarColors[init.pillar];
                        return (
                          <div
                            key={`init-${i}`}
                            onClick={e => {
                              e.stopPropagation();
                              setSelectedInitiative(init);
                              setSelectedDateStr(cell.dateStr);
                            }}
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded truncate flex items-center gap-1 shadow-2xs hover:opacity-90"
                            style={{
                              backgroundColor: colorMeta.primary,
                              color: '#FFFFFF'
                            }}
                            title={`Target Selesai: ${init.title} (${init.pillar})`}
                          >
                            <Flag className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate">{init.title}</span>
                          </div>
                        );
                      })}

                      {/* Milestones badges */}
                      {cell.events?.milestonesDue.slice(0, 2).map((mObj, i) => {
                        const colorMeta = pillarColors[mObj.initiative.pillar];
                        return (
                          <div
                            key={`ms-${i}`}
                            onClick={e => {
                              e.stopPropagation();
                              setSelectedInitiative(mObj.initiative);
                              setSelectedDateStr(cell.dateStr);
                            }}
                            className="text-[9px] font-medium px-1.5 py-0.5 rounded truncate flex items-center gap-1 border"
                            style={{
                              backgroundColor: `${colorMeta.primary}15`,
                              borderColor: `${colorMeta.primary}40`,
                              color: colorMeta.text
                            }}
                            title={`Milestone: ${mObj.milestone.label}`}
                          >
                            <CheckSquare className="w-2.5 h-2.5 shrink-0 text-[#5A7D6F]" />
                            <span className="truncate">{mObj.milestone.label}</span>
                          </div>
                        );
                      })}

                      {totalEventsCount > 2 && (
                        <div className="text-[9px] text-[#7F8D8D] font-bold pl-1">
                          +{totalEventsCount - 2} lagi
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Date Schedule & Action Drawer */}
          <div className="bg-white border border-[#DCD7C9] rounded-3xl p-6 shadow-xs space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#DCD7C9] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#5A7D6F]/15 text-[#5A7D6F] flex items-center justify-center">
                    <CalendarIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-[#2C3333]">
                      Jadwal Tanggal Terpilih
                    </h4>
                    <p className="text-[11px] text-[#596565] font-semibold">
                      {formatDateDisplay(selectedDateStr)}
                    </p>
                  </div>
                </div>

                {selectedDateStr === '2026-08-20' && (
                  <span className="px-2 py-0.5 rounded-full bg-[#5A7D6F] text-white text-[10px] font-bold">
                    Hari Ini
                  </span>
                )}
              </div>

              {/* Items for selected date */}
              {selectedDateEvents.initiativesDue.length === 0 && selectedDateEvents.milestonesDue.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#FAF8F2] border border-[#DCD7C9] mx-auto flex items-center justify-center text-[#7F8D8D]">
                    <Clock className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-[#2C3333]">Tidak ada tenggat waktu di tanggal ini</p>
                  <p className="text-[11px] text-[#7F8D8D] max-w-xs mx-auto">
                    Pilih tanggal lain yang memiliki penanda kegiatan untuk melihat rincian inisiatif 4B.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
                  {/* 1. Initiatives Due on this date */}
                  {selectedDateEvents.initiativesDue.map(init => {
                    const Icon = getPillarIcon(init.pillar);
                    const colorMeta = pillarColors[init.pillar];

                    return (
                      <div
                        key={init.id}
                        className="bg-[#FAF8F2] border border-[#DCD7C9] hover:border-[#5A7D6F] rounded-2xl p-4 space-y-3 transition-all cursor-pointer"
                        onClick={() => setSelectedInitiative(init)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold text-white"
                              style={{ backgroundColor: colorMeta.primary }}
                            >
                              <Icon className="w-3 h-3" />
                              Tenggat Inisiatif: {init.pillar}
                            </span>
                            <h5 className="text-xs font-bold text-[#2C3333] leading-snug">
                              {init.title}
                            </h5>
                          </div>
                          {getStatusBadge(init.status)}
                        </div>

                        <p className="text-[11px] text-[#596565] line-clamp-2">
                          {init.description}
                        </p>

                        <div className="pt-2 border-t border-[#DCD7C9]/60 flex items-center justify-between text-[10px]">
                          <span className="text-[#2C3333] font-semibold">
                            PIC: {init.facilitatorName.split(',')[0]}
                          </span>
                          <span className="text-[#5A7D6F] font-bold">
                            Progres: {init.progressPercentage}%
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* 2. Milestones Due on this date */}
                  {selectedDateEvents.milestonesDue.map(({ milestone, initiative }, idx) => {
                    const colorMeta = pillarColors[initiative.pillar];

                    return (
                      <div
                        key={`ms-card-${idx}`}
                        className="bg-white border border-[#DCD7C9] rounded-2xl p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span
                            className="px-2 py-0.5 rounded font-bold"
                            style={{ backgroundColor: `${colorMeta.primary}15`, color: colorMeta.text }}
                          >
                            Milestone Pilar {initiative.pillar}
                          </span>
                          <span className="font-semibold text-[#7F8D8D]">
                            {milestone.completed ? (
                              <span className="text-[#5A7D6F] font-bold flex items-center gap-0.5">
                                <CheckCircle2 className="w-3 h-3" /> Tuntas
                              </span>
                            ) : (
                              <span className="text-amber-700 font-bold flex items-center gap-0.5">
                                <Clock className="w-3 h-3" /> Perlu Dikerjakan
                              </span>
                            )}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-[#2C3333]">
                          {milestone.label}
                        </p>

                        <div className="text-[10px] text-[#7F8D8D] flex items-center justify-between">
                          <span>Inisiatif: {initiative.title}</span>
                          <button
                            onClick={() => onNavigateToFacilitatorDetail(initiative.facilitatorId)}
                            className="text-[#5A7D6F] font-bold hover:underline"
                          >
                            Buka Detail PIC &rarr;
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom Quick Action */}
            <div className="pt-3 border-t border-[#DCD7C9] flex items-center justify-between text-xs">
              <span className="text-[11px] text-[#7F8D8D]">Tenggat Terdekat:</span>
              <button
                onClick={() => setViewMode('timeline')}
                className="px-3 py-1.5 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] font-bold text-xs flex items-center gap-1 transition-all cursor-pointer"
              >
                <span>Lihat Seluruh Linimasa</span>
                <ChevronRight className="w-3 h-3 text-[#5A7D6F]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Timeline Schedule View Mode */}
      {viewMode === 'timeline' && (
        <div className="bg-white border border-[#DCD7C9] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#DCD7C9] pb-4">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#2C3333] flex items-center gap-2">
                <ListFilter className="w-5 h-5 text-[#5A7D6F]" />
                Linimasa Kronologis Target 4 Pilar
              </h3>
              <p className="text-xs text-[#596565]">
                Daftar agenda target penyelesaian inisiatif dan milestone lapangan diurutkan secara kronologis.
              </p>
            </div>

            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FAF8F2] border border-[#DCD7C9] text-[#2C3333] self-start sm:self-auto">
              Total {timelineSchedule.length} Agenda Terdata
            </span>
          </div>

          {/* Timeline Stream */}
          <div className="space-y-4 relative before:absolute before:inset-0 before:left-4 sm:before:left-6 before:w-0.5 before:bg-[#DCD7C9]">
            {timelineSchedule.map((item, idx) => {
              const Icon = getPillarIcon(item.initiative.pillar);
              const colorMeta = pillarColors[item.initiative.pillar];

              return (
                <div
                  key={idx}
                  className="relative flex items-start gap-4 sm:gap-6 pl-1 sm:pl-2 group"
                >
                  {/* Timeline dot */}
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white flex items-center justify-center shrink-0 z-10 shadow-xs ${
                      item.isToday
                        ? 'bg-[#5A7D6F] text-white ring-4 ring-[#5A7D6F]/20'
                        : item.isPast
                        ? 'bg-[#3F4E4F] text-white'
                        : 'bg-white border-[#5A7D6F] text-[#5A7D6F]'
                    }`}
                  >
                    {item.type === 'target-due' ? (
                      <Flag className="w-3.5 h-3.5" />
                    ) : (
                      <CheckSquare className="w-3.5 h-3.5" />
                    )}
                  </div>

                  {/* Card content */}
                  <div className="flex-1 bg-[#FAF8F2] border border-[#DCD7C9] hover:border-[#5A7D6F] rounded-2xl p-4 sm:p-5 space-y-3 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="px-2.5 py-0.5 rounded text-[10px] font-bold text-white"
                          style={{ backgroundColor: colorMeta.primary }}
                        >
                          {item.initiative.pillar}
                        </span>

                        <span className="text-xs font-black text-[#2C3333] flex items-center gap-1">
                          <CalendarIcon className="w-3.5 h-3.5 text-[#5A7D6F]" />
                          {formatDateDisplay(item.date)}
                        </span>

                        {item.isToday && (
                          <span className="px-2 py-0.5 rounded-full bg-[#5A7D6F] text-white text-[10px] font-extrabold">
                            Hari Ini
                          </span>
                        )}

                        {item.isPast && (
                          <span className="px-2 py-0.5 rounded-full bg-[#3F4E4F]/15 text-[#2C3333] text-[10px] font-bold">
                            Telah Lewat
                          </span>
                        )}
                      </div>

                      {getStatusBadge(item.initiative.status)}
                    </div>

                    <div>
                      {item.type === 'target-due' ? (
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-[#2C3333]">
                            [Target Selesai] {item.initiative.title}
                          </h4>
                          <p className="text-xs text-[#596565]">
                            {item.initiative.description}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-[#2C3333] flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-[#5A7D6F]" />
                            [Milestone Aksi] {item.milestone.label}
                          </h4>
                          <p className="text-xs text-[#596565]">
                            Bagian dari program inisiatif: <strong>{item.initiative.title}</strong>
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Footer Info */}
                    <div className="pt-2 border-t border-[#DCD7C9]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-3 text-[11px] text-[#596565]">
                        <span>Entitas: <strong>{item.initiative.targetEntity}</strong></span>
                        <span>PIC: <strong>{item.initiative.facilitatorName.split(',')[0]}</strong></span>
                        <span>Progres: <strong className="text-[#5A7D6F]">{item.initiative.progressPercentage}%</strong></span>
                      </div>

                      <button
                        onClick={() => onNavigateToFacilitatorDetail(item.initiative.facilitatorId)}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] font-bold text-xs flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <span>Kelola Inisiatif</span>
                        <ArrowUpRight className="w-3 h-3 text-[#5A7D6F]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal / Dialog Detail Inisiatif */}
      {selectedInitiative && (
        <div className="fixed inset-0 bg-[#2C3333]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white border border-[#DCD7C9] rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-[#DCD7C9] pb-4">
              <div className="space-y-1">
                <span
                  className="px-2.5 py-0.5 rounded text-[10px] font-bold text-white inline-block"
                  style={{ backgroundColor: pillarColors[selectedInitiative.pillar].primary }}
                >
                  Pilar {selectedInitiative.pillar}
                </span>
                <h3 className="text-base sm:text-lg font-black text-[#2C3333]">
                  {selectedInitiative.title}
                </h3>
              </div>

              <button
                onClick={() => setSelectedInitiative(null)}
                className="w-8 h-8 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] flex items-center justify-center text-[#7F8D8D] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Description & Targets */}
            <div className="space-y-3 text-xs">
              <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#DCD7C9] space-y-1.5">
                <span className="text-[10px] text-[#7F8D8D] font-bold uppercase tracking-wider block">
                  Deskripsi Inisiatif
                </span>
                <p className="text-[#2C3333] leading-relaxed">
                  {selectedInitiative.description}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-[#FAF8F2] rounded-xl border border-[#DCD7C9]">
                  <span className="text-[10px] text-[#7F8D8D] font-semibold block">Target Entitas</span>
                  <p className="font-bold text-[#2C3333] mt-0.5">{selectedInitiative.targetEntity}</p>
                </div>
                <div className="p-3 bg-[#FAF8F2] rounded-xl border border-[#DCD7C9]">
                  <span className="text-[10px] text-[#7F8D8D] font-semibold block">Target Selesai</span>
                  <p className="font-bold text-[#2C3333] mt-0.5">{formatDateDisplay(selectedInitiative.targetCompletionDate)}</p>
                </div>
                <div className="p-3 bg-[#FAF8F2] rounded-xl border border-[#DCD7C9]">
                  <span className="text-[10px] text-[#7F8D8D] font-semibold block">Fasilitator PIC</span>
                  <p className="font-bold text-[#2C3333] mt-0.5">{selectedInitiative.facilitatorName.split(',')[0]}</p>
                </div>
              </div>

              {/* Progress & Milestones */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#2C3333]">Kemajuan Program</span>
                  <span className="text-[#5A7D6F]">{selectedInitiative.progressPercentage}%</span>
                </div>
                <div className="w-full bg-[#EFECE1] h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${selectedInitiative.progressPercentage}%`,
                      backgroundColor: pillarColors[selectedInitiative.pillar].primary
                    }}
                  ></div>
                </div>
              </div>

              {/* Milestones list */}
              <div className="space-y-2 pt-2">
                <h5 className="text-xs font-bold text-[#2C3333]">Daftar Tahapan Milestone</h5>
                <div className="space-y-1.5">
                  {selectedInitiative.milestones.map((m, i) => (
                    <div
                      key={i}
                      className="p-2.5 bg-[#FAF8F2] rounded-xl border border-[#DCD7C9] flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        {m.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#5A7D6F]" />
                        ) : (
                          <Clock className="w-4 h-4 text-[#7F8D8D]" />
                        )}
                        <span className={m.completed ? 'text-[#2C3333] font-medium' : 'text-[#596565]'}>
                          {m.label}
                        </span>
                      </div>
                      {m.dueDate && (
                        <span className="text-[10px] text-[#7F8D8D] font-semibold">
                          Tenggat: {formatDateDisplay(m.dueDate)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-3 border-t border-[#DCD7C9] flex items-center justify-between gap-3">
              <button
                onClick={() => setSelectedInitiative(null)}
                className="px-4 py-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-bold text-[#596565] cursor-pointer"
              >
                Tutup
              </button>

              <button
                onClick={() => {
                  const facId = selectedInitiative.facilitatorId;
                  setSelectedInitiative(null);
                  onNavigateToFacilitatorDetail(facId);
                }}
                className="px-4 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>Buka Detail Fasilitator & Inisiatif</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
