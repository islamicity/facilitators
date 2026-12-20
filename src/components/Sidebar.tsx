import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  UserCheck,
  FileCheck2,
  Workflow,
  Sparkles,
  ShieldCheck,
  Building2,
  Store,
  Award,
  BookOpen,
  MessageSquareHeart,
  Search,
  ChevronRight,
  TrendingUp,
  Cpu,
  ScrollText,
  Settings,
  Briefcase,
  BarChart3,
  CalendarDays,
  MoreVertical,
  Star,
  Copy,
  ExternalLink,
  Check,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  X,
  Pin,
  Globe2
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
  description: string;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  setCurrentView,
  searchQuery,
  setSearchQuery
}) => {
  // State for 3-dots menu
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState<boolean>(false);
  const [isWideMode, setIsWideMode] = useState<boolean>(true); // default wide so no text is truncated with titik 3
  const [showBadges, setShowBadges] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([
    'overview',
    'initiatives-dashboard',
    'pillar-bersyariah'
  ]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const menuDropdownRef = useRef<HTMLDivElement>(null);
  const headerMenuRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuDropdownRef.current &&
        !menuDropdownRef.current.contains(event.target as Node)
      ) {
        setActiveMenuId(null);
      }
      if (
        headerMenuRef.current &&
        !headerMenuRef.current.contains(event.target as Node)
      ) {
        setIsHeaderMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavoriteIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showToast(exists ? 'Dihapus dari Akses Cepat Favorit' : 'Ditambahkan ke Akses Cepat Favorit ⭐');
      return next;
    });
    setActiveMenuId(null);
  };

  const handleCopyTitle = (item: NavItem, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${item.label} - ABDICity Platform`);
    setCopiedId(item.id);
    showToast(`Nama menu "${item.label}" berhasil disalin! 📋`);
    setTimeout(() => setCopiedId(null), 2000);
    setActiveMenuId(null);
  };

  const navItems: NavGroup[] = [
    {
      group: 'UTAMA & REKRUTMEN',
      items: [
        {
          id: 'overview',
          label: 'Ringkasan Ekosistem',
          icon: LayoutDashboard,
          badge: 'Live',
          description: 'Dasbor sentral metrik utama 4 pilar, kemitraan masjid, dan performa fasilitator'
        },
        {
          id: 'initiatives-dashboard',
          label: 'Dasbor Inisiatif 4B',
          icon: BarChart3,
          badge: 'Grafik',
          description: 'Pelacakan statistik & milestone program kerja lapangan per pilar'
        },
        {
          id: 'initiatives-calendar',
          label: 'Jadwal & Kalender 4B',
          icon: CalendarDays,
          badge: 'Jadwal',
          description: 'Kalender agenda kegiatan, verifikasi, dan tenggat waktu inisiatif'
        },
        {
          id: 'facilitator-detail',
          label: 'Detail & Inisiatif Fasilitator',
          icon: Briefcase,
          badge: '4B Hub',
          description: 'Profil mendalam, histori pendampingan, dan portfolio kader'
        },
        {
          id: 'recruitment',
          label: 'Pendaftaran Fasilitator',
          icon: UserCheck,
          badge: 'Aktif',
          description: 'Portal registrasi & biodata calon kader fasilitator baru'
        },
        {
          id: 'assessment',
          label: 'Asesmen Cerdas 4B',
          icon: FileCheck2,
          badge: 'AI Fit',
          description: 'Evaluasi kesesuaian profil kandidat berbasis kecerdasan buatan'
        },
        {
          id: 'pipeline',
          label: 'Pipeline Rekrutmen',
          icon: Workflow,
          badge: undefined,
          description: 'Tahapan seleksi berkas, wawancara, dan sertifikasi fasilitator'
        }
      ]
    },
    {
      group: 'PILAR 4B COMMAND CENTER',
      items: [
        {
          id: 'pillar-berdakwah',
          label: 'Berdakwah (Konten Kaffah)',
          icon: BookOpen,
          badge: undefined,
          description: 'Pusat produksi dan kurasi materi dakwah tematik Islam kaffah'
        },
        {
          id: 'pillar-bersyariah',
          label: 'Bersyariah (Verifikasi & Akad)',
          icon: ShieldCheck,
          badge: 'DSN-MUI',
          description: 'Audit kesesuaian akad syariah muamalah bebas riba & gharar'
        },
        {
          id: 'pillar-berjamaah',
          label: 'Berjamaah (Mobilisasi Masjid)',
          icon: Building2,
          badge: undefined,
          description: 'Penguatan manajemen DKM & jejaring jamaah antar-masjid'
        },
        {
          id: 'pillar-bermuamalah',
          label: 'Bermuamalah (Sentra UMKM)',
          icon: Store,
          badge: 'Halal',
          description: 'Sentra pendampingan legalitas, sertifikasi halal, dan pasar mandiri'
        }
      ]
    },
    {
      group: '4 LANGKAH STRATEGIS',
      items: [
        {
          id: 'step-edukasi',
          label: '1. Edukasi Berkelanjutan',
          icon: ScrollText,
          badge: 'Microlearning',
          description: 'Pelatihan bertahap melalui modul singkat untuk fasilitator dan jamaah'
        },
        {
          id: 'step-integrasi',
          label: '2. Integrasi Ekosistem Lokal',
          icon: Building2,
          badge: 'Kemitraan',
          description: 'Penyatuan kekuatan masjid, ormas, dan pelaku usaha muslim setempat'
        },
        {
          id: 'step-otomasi',
          label: '3. Otomasi Alur Digital',
          icon: Cpu,
          badge: 'Workflow',
          description: 'Sistem pencatatan dan pelaporan otomatis program kerja lapangan'
        },
        {
          id: 'step-feedback',
          label: '4. Aspirasi & Umpan Balik',
          icon: MessageSquareHeart,
          badge: 'Aspirasi',
          description: 'Kanal penerimaan masukan, evaluasi, dan kepuasan komunitas binaan'
        }
      ]
    },
    {
      group: 'AI & KREDENSIAL',
      items: [
        {
          id: 'ai-advisor',
          label: 'AI Islamicity Co-Pilot',
          icon: Sparkles,
          badge: 'Gemini 3.7',
          description: 'Asisten AI cerdas untuk konsultasi fatwa, akad, dan strategi dakwah'
        },
        {
          id: 'analytics',
          label: 'Analitik & Dampak 4B',
          icon: TrendingUp,
          badge: undefined,
          description: 'Grafik komparasi target vs realisasi dampak sosial-ekonomi umat'
        },
        {
          id: 'sdgs-impact',
          label: 'Kontribusi SDGs',
          icon: Globe2,
          badge: '10 Goals',
          description: 'Pemetaan kontribusi inisiatif 4B & Maqashid Syariah terhadap SDGs PBB'
        },
        {
          id: 'certification',
          label: 'E-Sertifikat Kredensial',
          icon: Award,
          badge: 'Resmi',
          description: 'Sertifikat digital terverifikasi dengan QR-Code kompetensi'
        }
      ]
    }
  ];

  return (
    <aside
      className={`${
        isWideMode ? 'w-76 lg:w-80' : 'w-64'
      } bg-[#FAF8F2] border-r border-[#DCD7C9] text-[#2C3333] flex flex-col shrink-0 min-h-[calc(100vh-65px)] transition-all duration-200 relative select-none`}
    >
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="absolute top-2 left-2 right-2 z-50 bg-[#2C3333] text-white text-[11px] font-semibold px-3 py-2 rounded-xl shadow-lg border border-[#5A7D6F] flex items-center justify-between animate-in fade-in">
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-[#DCD7C9] hover:text-white ml-2 text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Header with Search & Global 3-Dots Menu Button */}
      <div className="p-3 border-b border-[#DCD7C9] bg-white/70">
        <div className="flex items-center gap-1.5">
          {/* Search Input Box */}
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#7F8D8D]" />
            <input
              type="text"
              placeholder="Cari fitur, modul, pilar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FAF8F2] text-xs text-[#2C3333] pl-8 pr-2.5 py-1.5 rounded-lg border border-[#DCD7C9] focus:outline-none focus:border-[#5A7D6F] focus:ring-1 focus:ring-[#5A7D6F] placeholder-[#7F8D8D]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-2 text-[#7F8D8D] hover:text-[#2C3333]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Global 3-Dots Settings Menu Button */}
          <div className="relative" ref={headerMenuRef}>
            <button
              onClick={() => setIsHeaderMenuOpen(!isHeaderMenuOpen)}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                isHeaderMenuOpen
                  ? 'bg-[#5A7D6F] text-white border-[#5A7D6F]'
                  : 'bg-[#FAF8F2] text-[#596565] border-[#DCD7C9] hover:bg-[#EFECE1]'
              }`}
              title="Menu Titik 3 - Opsi Tampilan Menu"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {/* Dropdown Options for Sidebar 3-dots */}
            {isHeaderMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#DCD7C9] shadow-xl z-50 p-2 space-y-1 animate-in fade-in zoom-in-95 text-[#2C3333]">
                <div className="px-3 py-1.5 border-b border-[#DCD7C9]/60">
                  <p className="text-[11px] font-bold text-[#2C3333] flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#5A7D6F]" /> Opsi Tampilan Menu (Titik 3)
                  </p>
                  <p className="text-[10px] text-[#7F8D8D]">
                    Atur kenyamanan navigasi & tampilan teks
                  </p>
                </div>

                {/* Option 1: Full Text Wide Mode */}
                <button
                  onClick={() => {
                    setIsWideMode(!isWideMode);
                    showToast(
                      !isWideMode
                        ? 'Mode Lebar Aktif: Teks utuh tanpa terpotong titik 3!'
                        : 'Mode Kompak Aktif'
                    );
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FAF8F2] text-xs flex items-center justify-between text-[#2C3333] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    {isWideMode ? (
                      <Minimize2 className="w-3.5 h-3.5 text-[#5A7D6F]" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5 text-[#5A7D6F]" />
                    )}
                    <div>
                      <span className="font-semibold block">
                        {isWideMode ? 'Lebar Penuh (Tanpa Titik 3)' : 'Perlebar Sidebar (Teks Penuh)'}
                      </span>
                      <span className="text-[10px] text-[#7F8D8D]">
                        {isWideMode ? 'Semua label tampil utuh' : 'Cegah teks terpotong elipsis (...) '}
                      </span>
                    </div>
                  </div>
                  {isWideMode && <Check className="w-3.5 h-3.5 text-[#5A7D6F]" />}
                </button>

                {/* Option 2: Toggle Status Badges */}
                <button
                  onClick={() => setShowBadges(!showBadges)}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FAF8F2] text-xs flex items-center justify-between text-[#2C3333] transition-colors cursor-pointer"
                >
                  <div>
                    <span className="font-semibold block">Tampilkan Label Badge</span>
                    <span className="text-[10px] text-[#7F8D8D]">
                      Badge Live, DSN-MUI, Halal, AI Fit
                    </span>
                  </div>
                  {showBadges && <Check className="w-3.5 h-3.5 text-[#5A7D6F]" />}
                </button>

                {/* Reset or Hint */}
                <div className="px-3 py-1.5 bg-[#FAF8F2] rounded-xl text-[10px] text-[#596565] border border-[#DCD7C9]/60">
                  💡 Tip: Klik tombol titik 3 (<MoreVertical className="w-2.5 h-2.5 inline" />) pada setiap item menu untuk akses cepat atau pin favorit!
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5 custom-scrollbar">
        {navItems.map((group, groupIdx) => {
          const filteredItems = group.items.filter((item) =>
            item.label.toLowerCase().includes(searchQuery.toLowerCase())
          );

          if (filteredItems.length === 0) return null;

          return (
            <div key={groupIdx} className="space-y-1">
              <div className="px-3 text-[10px] font-bold tracking-wider text-[#7F8D8D] uppercase flex items-center justify-between">
                <span>{group.group}</span>
                <span className="text-[9px] font-normal text-[#A27B5C]">
                  {filteredItems.length} modul
                </span>
              </div>

              <div className="space-y-0.5 mt-1">
                {filteredItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  const isFavorited = favoriteIds.includes(item.id);
                  const isItemMenuOpen = activeMenuId === item.id;

                  return (
                    <div key={item.id} className="relative group/item">
                      <div
                        onClick={() => setCurrentView(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer select-none ${
                          isActive
                            ? 'bg-[#5A7D6F] text-white shadow-xs font-semibold'
                            : 'text-[#2C3333] hover:bg-[#EFECE1] hover:text-[#2C3333]'
                        }`}
                        title={item.label}
                      >
                        {/* Left: Icon, Star pin & Label without truncation */}
                        <div className="flex items-center gap-2.5 min-w-0 flex-1 mr-1">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-white' : 'text-[#596565]'
                            }`}
                          />
                          <span
                            className={`${
                              isWideMode ? 'whitespace-normal leading-tight' : 'truncate'
                            } text-xs font-medium text-left`}
                          >
                            {item.label}
                          </span>
                          {isFavorited && (
                            <Star
                              className={`w-3 h-3 shrink-0 fill-amber-400 text-amber-400 ${
                                isActive ? 'opacity-90' : 'opacity-80'
                              }`}
                              title="Favorit"
                            />
                          )}
                        </div>

                        {/* Right: Badge and Item 3-Dots Button */}
                        <div className="flex items-center gap-1 shrink-0 ml-1.5">
                          {showBadges && item.badge && (
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 transition-opacity ${
                                isActive
                                  ? 'bg-white/20 text-white'
                                  : item.badge === 'Live' || item.badge === 'Gemini 3.7'
                                  ? 'bg-[#5A7D6F]/15 text-[#385046] border border-[#5A7D6F]/30'
                                  : item.badge === 'DSN-MUI'
                                  ? 'bg-[#3F4E4F]/15 text-[#2C3333] border border-[#3F4E4F]/30'
                                  : item.badge === 'Halal'
                                  ? 'bg-[#A27B5C]/15 text-[#886447] border border-[#A27B5C]/30'
                                  : 'bg-[#EFECE1] text-[#596565]'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}

                          {/* 3-Dots Kebab Menu Button for Item */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(isItemMenuOpen ? null : item.id);
                            }}
                            className={`w-6 h-6 rounded-md flex items-center justify-center transition-all cursor-pointer ${
                              isActive
                                ? 'hover:bg-white/20 text-white opacity-80 hover:opacity-100'
                                : 'hover:bg-[#DCD7C9]/60 text-[#596565] opacity-0 group-hover/item:opacity-100'
                            } ${isItemMenuOpen ? '!opacity-100 bg-[#3F4E4F]/20' : ''}`}
                            title={`Menu titik 3 untuk ${item.label}`}
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Interactive 3-Dots Popover Menu */}
                      {isItemMenuOpen && (
                        <div
                          ref={menuDropdownRef}
                          className="absolute left-8 sm:left-auto right-2 top-full mt-1 w-64 rounded-2xl bg-white border border-[#DCD7C9] shadow-2xl z-50 p-2 space-y-1 animate-in fade-in zoom-in-95 text-[#2C3333]"
                        >
                          <div className="px-3 py-1.5 border-b border-[#DCD7C9]/60 flex items-center justify-between">
                            <span className="text-[11px] font-bold text-[#2C3333] flex items-center gap-1.5 truncate">
                              <Icon className="w-3.5 h-3.5 text-[#5A7D6F] shrink-0" />
                              {item.label}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMenuId(null);
                              }}
                              className="text-[#7F8D8D] hover:text-[#2C3333] p-0.5 rounded"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>

                          <p className="px-3 py-1 text-[10px] text-[#596565] leading-relaxed">
                            {item.description}
                          </p>

                          {/* Action 1: Open Module */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentView(item.id);
                              setActiveMenuId(null);
                            }}
                            className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#FAF8F2] text-xs flex items-center gap-2 text-[#2C3333] font-medium transition-colors cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-[#5A7D6F]" />
                            <span>Buka Modul Ini</span>
                          </button>

                          {/* Action 2: Toggle Favorite */}
                          <button
                            onClick={(e) => toggleFavorite(item.id, e)}
                            className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#FAF8F2] text-xs flex items-center gap-2 text-[#2C3333] font-medium transition-colors cursor-pointer"
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                isFavorited
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-[#7F8D8D]'
                              }`}
                            />
                            <span>
                              {isFavorited
                                ? 'Hapus dari Favorit'
                                : 'Sematkan ke Favorit ⭐'}
                            </span>
                          </button>

                          {/* Action 3: Copy Name */}
                          <button
                            onClick={(e) => handleCopyTitle(item, e)}
                            className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#FAF8F2] text-xs flex items-center gap-2 text-[#2C3333] font-medium transition-colors cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-3.5 h-3.5 text-[#5A7D6F]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-[#7F8D8D]" />
                            )}
                            <span>Salin Nama Modul</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Info with Quick Toggle */}
      <div className="p-3 border-t border-[#DCD7C9] bg-[#F4F0E8] text-[11px] text-[#596565] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#5A7D6F] animate-ping"></div>
          <span className="text-[#2C3333] font-medium">ABDICity System v1.4</span>
        </div>
        <button
          onClick={() => {
            setIsWideMode(!isWideMode);
            showToast(
              !isWideMode
                ? 'Sidebar diperlebar: Semua teks utuh tanpa titik 3!'
                : 'Sidebar mode kompak'
            );
          }}
          className="text-[10px] font-bold text-[#5A7D6F] hover:text-[#385046] flex items-center gap-1 cursor-pointer bg-white px-2 py-0.5 rounded-md border border-[#DCD7C9]"
          title="Alihkan Lebar Teks Penuh"
        >
          {isWideMode ? 'Teks Utuh ✓' : 'Perlebar'}
        </button>
      </div>
    </aside>
  );
};

