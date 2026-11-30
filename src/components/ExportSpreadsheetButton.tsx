import React, { useState, useRef, useEffect } from 'react';
import { Download, FileSpreadsheet, ChevronDown, Check, BookOpen, ShieldCheck, Building2, Store } from 'lucide-react';
import { FacilitatorInitiative, Pillar4B } from '../types';
import { exportInitiativesToSpreadsheet } from '../utils/exportSpreadsheet';

interface ExportSpreadsheetButtonProps {
  initiatives: FacilitatorInitiative[];
  currentPillarFilter?: string;
  variant?: 'primary' | 'secondary' | 'compact';
  label?: string;
}

export const ExportSpreadsheetButton: React.FC<ExportSpreadsheetButtonProps> = ({
  initiatives,
  currentPillarFilter = 'all',
  variant = 'secondary',
  label = 'Unduh Spreadsheet (CSV)'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExport = (pillar?: Pillar4B | 'all' | 'filtered') => {
    setIsOpen(false);
    if (pillar === 'filtered' && currentPillarFilter !== 'all') {
      exportInitiativesToSpreadsheet(initiatives, currentPillarFilter);
    } else if (pillar && pillar !== 'filtered') {
      exportInitiativesToSpreadsheet(initiatives, pillar);
    } else {
      exportInitiativesToSpreadsheet(initiatives, 'all');
    }
  };

  const getPillarCount = (pillar: Pillar4B) => {
    return initiatives.filter(i => i.pillar === pillar).length;
  };

  // Styling based on variant
  const getButtonClass = () => {
    if (variant === 'primary') {
      return 'px-4 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-all cursor-pointer';
    }
    if (variant === 'compact') {
      return 'px-3 py-1.5 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer';
    }
    return 'px-4 py-2 rounded-xl bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#2C3333] text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs';
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={getButtonClass()}
        title="Unduh data inisiatif ke format spreadsheet (CSV/Excel)"
      >
        <FileSpreadsheet className={`w-4 h-4 ${variant === 'primary' ? 'text-white' : 'text-[#5A7D6F]'}`} />
        <span>{label}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#DCD7C9] shadow-xl z-50 p-2 space-y-1 animate-in fade-in zoom-in-95">
          <div className="px-3 py-2 border-b border-[#DCD7C9] space-y-0.5">
            <p className="text-xs font-bold text-[#2C3333] flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5 text-[#5A7D6F]" />
              Opsi Ekspor Spreadsheet (CSV/Excel)
            </p>
            <p className="text-[10px] text-[#7F8D8D]">
              Format UTF-8 kompatibel dengan Microsoft Excel & Google Sheets.
            </p>
          </div>

          {/* Option: All Pillars */}
          <button
            onClick={() => handleExport('all')}
            className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FAF8F2] text-xs flex items-center justify-between text-[#2C3333] font-medium transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#5A7D6F]/15 text-[#5A7D6F] flex items-center justify-center font-bold text-[10px]">
                4B
              </div>
              <div>
                <p className="font-bold text-[#2C3333]">Semua 4 Pilar</p>
                <p className="text-[10px] text-[#7F8D8D]">Seluruh {initiatives.length} program inisiatif</p>
              </div>
            </div>
            <Download className="w-3.5 h-3.5 text-[#7F8D8D]" />
          </button>

          {/* Individual Pillars */}
          <div className="pt-1 border-t border-[#DCD7C9]/60">
            <span className="px-3 py-1 text-[10px] font-bold text-[#7F8D8D] uppercase tracking-wider block">
              Unduh Per Pilar
            </span>

            <button
              onClick={() => handleExport('Berdakwah')}
              className="w-full text-left px-3 py-1.5 rounded-xl hover:bg-[#FAF8F2] text-xs flex items-center justify-between text-[#2C3333] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-[#5A7D6F]" />
                <span className="font-semibold">Pilar Berdakwah</span>
              </div>
              <span className="text-[10px] text-[#7F8D8D] font-bold bg-[#FAF8F2] px-1.5 py-0.5 rounded border border-[#DCD7C9]">
                {getPillarCount('Berdakwah')}
              </span>
            </button>

            <button
              onClick={() => handleExport('Bersyariah')}
              className="w-full text-left px-3 py-1.5 rounded-xl hover:bg-[#FAF8F2] text-xs flex items-center justify-between text-[#2C3333] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#3F4E4F]" />
                <span className="font-semibold">Pilar Bersyariah</span>
              </div>
              <span className="text-[10px] text-[#7F8D8D] font-bold bg-[#FAF8F2] px-1.5 py-0.5 rounded border border-[#DCD7C9]">
                {getPillarCount('Bersyariah')}
              </span>
            </button>

            <button
              onClick={() => handleExport('Berjamaah')}
              className="w-full text-left px-3 py-1.5 rounded-xl hover:bg-[#FAF8F2] text-xs flex items-center justify-between text-[#2C3333] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5 text-[#8F7D6B]" />
                <span className="font-semibold">Pilar Berjamaah</span>
              </div>
              <span className="text-[10px] text-[#7F8D8D] font-bold bg-[#FAF8F2] px-1.5 py-0.5 rounded border border-[#DCD7C9]">
                {getPillarCount('Berjamaah')}
              </span>
            </button>

            <button
              onClick={() => handleExport('Bermuamalah')}
              className="w-full text-left px-3 py-1.5 rounded-xl hover:bg-[#FAF8F2] text-xs flex items-center justify-between text-[#2C3333] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Store className="w-3.5 h-3.5 text-[#A27B5C]" />
                <span className="font-semibold">Pilar Bermuamalah</span>
              </div>
              <span className="text-[10px] text-[#7F8D8D] font-bold bg-[#FAF8F2] px-1.5 py-0.5 rounded border border-[#DCD7C9]">
                {getPillarCount('Bermuamalah')}
              </span>
            </button>
          </div>

          {currentPillarFilter !== 'all' && (
            <div className="pt-1 border-t border-[#DCD7C9]/60">
              <button
                onClick={() => handleExport('filtered')}
                className="w-full text-left px-3 py-2 rounded-xl bg-[#5A7D6F]/10 hover:bg-[#5A7D6F]/20 text-xs flex items-center justify-between text-[#385046] font-bold transition-colors cursor-pointer"
              >
                <span>Unduh Filter Aktif ({currentPillarFilter})</span>
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
