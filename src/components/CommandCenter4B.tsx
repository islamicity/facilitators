import React, { useState } from 'react';
import { 
  BookOpen, 
  ShieldCheck, 
  Building2, 
  Store, 
  Sparkles, 
  Copy, 
  Check, 
  Send, 
  Plus, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  FileSpreadsheet, 
  Coins, 
  Users, 
  MapPin, 
  Phone, 
  Calendar, 
  Share2, 
  RefreshCw,
  TrendingUp,
  Tag,
  Target
} from 'lucide-react';
import { 
  Pillar4B, 
  DakwahItem, 
  ShariaAuditItem, 
  MasjidPartner, 
  UmkmBinaan,
  FacilitatorInitiative
} from '../types';
import { PredictiveGrowthPanel } from './PredictiveGrowthPanel';

interface CommandCenter4BProps {
  activePillarTab: Pillar4B;
  setActivePillarTab: (pillar: Pillar4B) => void;
  dakwahList: DakwahItem[];
  setDakwahList: React.Dispatch<React.SetStateAction<DakwahItem[]>>;
  auditList: ShariaAuditItem[];
  setAuditList: React.Dispatch<React.SetStateAction<ShariaAuditItem[]>>;
  masjidList: MasjidPartner[];
  setMasjidList: React.Dispatch<React.SetStateAction<MasjidPartner[]>>;
  umkmList: UmkmBinaan[];
  setUmkmList: React.Dispatch<React.SetStateAction<UmkmBinaan[]>>;
  initiatives?: FacilitatorInitiative[];
  setInitiatives?: React.Dispatch<React.SetStateAction<FacilitatorInitiative[]>>;
  onNavigateToAiAdvisor?: (query?: string, pillar?: Pillar4B) => void;
}

export const CommandCenter4B: React.FC<CommandCenter4BProps> = ({
  activePillarTab,
  setActivePillarTab,
  dakwahList,
  setDakwahList,
  auditList,
  setAuditList,
  masjidList,
  setMasjidList,
  umkmList,
  setUmkmList,
  initiatives = [],
  setInitiatives,
  onNavigateToAiAdvisor
}) => {
  // Dakwah Generator state

  const [dakwahTopic, setDakwahTopic] = useState('');
  const [dakwahAudience, setDakwahAudience] = useState('Jamaah Masjid & Pelaku UMKM');
  const [dakwahFormat, setDakwahFormat] = useState('Kultum 7 Menit & Broadcast WA');
  const [isGeneratingDakwah, setIsGeneratingDakwah] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sharia Audit state
  const [auditScheme, setAuditScheme] = useState('');
  const [auditParties, setAuditParties] = useState('');
  const [auditModel, setAuditModel] = useState('');
  const [auditProduct, setAuditProduct] = useState('');
  const [isAuditing, setIsAuditing] = useState(false);
  const [lastAuditResult, setLastAuditResult] = useState<any>(null);

  // New Masjid Modal
  const [isAddingMasjid, setIsAddingMasjid] = useState(false);
  const [newMasjidData, setNewMasjidData] = useState({
    name: '',
    address: '',
    dkmChairperson: '',
    contactNumber: '',
    totalJamaah: 500,
    digitalAdoptionLevel: 'Sedang (Transisi)' as MasjidPartner['digitalAdoptionLevel'],
    facilitatorInCharge: 'Fasilitator Wilayah'
  });

  // New UMKM Modal
  const [isAddingUmkm, setIsAddingUmkm] = useState(false);
  const [newUmkmData, setNewUmkmData] = useState({
    businessName: '',
    ownerName: '',
    masjidAffiliation: masjidList[0]?.name || 'Masjid Raya',
    productType: '',
    monthlyRevenue: 15000000,
    halalStatus: 'Self Declare' as UmkmBinaan['halalStatus'],
    fundingScheme: 'Qardhul Hasan' as UmkmBinaan['fundingScheme'],
    facilitatorNote: 'UMKM binaan baru siap onboarding ke platform'
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Generate Dakwah via Gemini API
  const handleGenerateDakwah = async () => {
    if (!dakwahTopic) {
      alert('Masukkan topik atau tema dakwah terlebih dahulu');
      return;
    }

    setIsGeneratingDakwah(true);
    try {
      const res = await fetch('/api/ai/generate-dakwah', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: dakwahTopic,
          targetAudience: dakwahAudience,
          format: dakwahFormat
        })
      });

      const data = await res.json();
      const newItem: DakwahItem = {
        id: `dakwah-${Date.now()}`,
        title: data.title || dakwahTopic,
        pillar: 'Berdakwah',
        category: 'Kultum 7 Menit',
        audience: dakwahAudience,
        dalil: `${data.dalilQuran || ''} • ${data.dalilHadits || ''}`,
        keyPoints: data.corePoints || ['Poin 1', 'Poin 2', 'Poin 3'],
        actionGuide: data.practicalAction || 'Amalkan panduan harian ini.',
        broadcastTemplate: data.socialBroadcastText || `📢 *Kajian Tematik*\n${dakwahTopic}`,
        sharesCount: 1,
        date: new Date().toISOString().split('T')[0]
      };

      setDakwahList(prev => [newItem, ...prev]);
      setDakwahTopic('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingDakwah(false);
    }
  };

  // Run Sharia Audit via Gemini API
  const handleRunAudit = async () => {
    if (!auditScheme) {
      alert('Masukkan rincian skema transaksi');
      return;
    }

    setIsAuditing(true);
    try {
      const res = await fetch('/api/ai/audit-syariah', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionScheme: auditScheme,
          partiesInvolved: auditParties || 'UMKM & Jamaah Masjid',
          revenueSharingModel: auditModel || 'Nisbah 60:40 atas laba bersih',
          productDetails: auditProduct || 'Produk Kuliner Halal'
        })
      });

      const data = await res.json();
      setLastAuditResult(data);

      const newAuditItem: ShariaAuditItem = {
        id: `audit-${Date.now()}`,
        businessOrEventName: auditProduct || 'Skema Transaksi Baru',
        ownerName: auditParties || 'Kandidat Mitra Jamaah',
        category: 'UMKM Makanan/Minuman',
        akadType: (data.akadRecommendation?.includes('Mudharabah') ? 'Mudharabah' : 'Murabahah') as any,
        complianceStatus: data.status === 'FULL_COMPLIANT' ? 'Lolos Kaffah' : 'Catatan Perbaikan',
        complianceScore: data.complianceScore || 90,
        ribaRisk: 'Nihil (Aman)',
        ghararRisk: 'Transparan',
        fatwaReference: data.fatwaReference || 'Fatwa DSN-MUI Terkait',
        auditNotes: (data.improvementPoints || []).join('; ') || 'Skema disetujui.',
        verifierFacilitator: 'Islamicity Facilitator Terverifikasi',
        date: new Date().toISOString().split('T')[0]
      };

      setAuditList(prev => [newAuditItem, ...prev]);
      setAuditScheme('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsAuditing(false);
    }
  };

  const handleCreateMasjid = (e: React.FormEvent) => {
    e.preventDefault();
    const newM: MasjidPartner = {
      id: `msj-${Date.now()}`,
      name: newMasjidData.name,
      address: newMasjidData.address,
      dkmChairperson: newMasjidData.dkmChairperson,
      contactNumber: newMasjidData.contactNumber,
      totalJamaah: Number(newMasjidData.totalJamaah),
      digitalAdoptionLevel: newMasjidData.digitalAdoptionLevel,
      activePrograms: ['Sosialisasi Ekosistem ABDICity', 'Pendataan Jamaah Digital'],
      lastVisited: new Date().toISOString().split('T')[0],
      facilitatorInCharge: newMasjidData.facilitatorInCharge,
      status: 'Mitra Aktif'
    };

    setMasjidList(prev => [newM, ...prev]);
    setIsAddingMasjid(false);
    setNewMasjidData({
      name: '',
      address: '',
      dkmChairperson: '',
      contactNumber: '',
      totalJamaah: 500,
      digitalAdoptionLevel: 'Sedang (Transisi)',
      facilitatorInCharge: 'Fasilitator Wilayah'
    });
  };

  const handleCreateUmkm = (e: React.FormEvent) => {
    e.preventDefault();
    const newU: UmkmBinaan = {
      id: `umkm-${Date.now()}`,
      businessName: newUmkmData.businessName,
      ownerName: newUmkmData.ownerName,
      masjidAffiliation: newUmkmData.masjidAffiliation,
      productType: newUmkmData.productType,
      monthlyRevenue: Number(newUmkmData.monthlyRevenue),
      halalStatus: newUmkmData.halalStatus,
      fundingScheme: newUmkmData.fundingScheme,
      facilitatorNote: newUmkmData.facilitatorNote
    };

    setUmkmList(prev => [newU, ...prev]);
    setIsAddingUmkm(false);
    setNewUmkmData({
      businessName: '',
      ownerName: '',
      masjidAffiliation: masjidList[0]?.name || 'Masjid Raya',
      productType: '',
      monthlyRevenue: 15000000,
      halalStatus: 'Self Declare',
      fundingScheme: 'Qardhul Hasan',
      facilitatorNote: 'UMKM binaan baru siap onboarding'
    });
  };

  const handleAddInitiativeFromAi = (partialInit: Partial<FacilitatorInitiative>) => {
    const newInit: FacilitatorInitiative = {
      id: `init-ai-${Date.now()}`,
      facilitatorId: 'cand-1',
      facilitatorName: 'Ahmad Fauzi, S.E.I.',
      title: partialInit.title || 'Inisiatif Strategis 4B Baru',
      pillar: partialInit.pillar || activePillarTab,
      targetEntity: partialInit.targetEntity || 'Ekosistem Masjid & UMKM Binaan',
      description: partialInit.description || 'Inisiatif hasil rekomendasi AI Predictive Growth Insights.',
      status: partialInit.status || 'Sedang Berjalan',
      progressPercentage: partialInit.progressPercentage || 10,
      startDate: new Date().toISOString().split('T')[0],
      targetCompletionDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priority: partialInit.priority || 'Tinggi',
      milestones: partialInit.milestones || [
        { id: 'ms-1', label: 'Koordinasi DKM & Mitra Lapangan', completed: true },
        { id: 'ms-2', label: 'Eksekusi Program & Verifikasi Syariah', completed: false },
        { id: 'ms-3', label: 'Evaluasi Capaian & Pelaporan Transparan', completed: false }
      ],
      impactMetric: partialInit.impactMetric || {
        label: 'Proyeksi Dampak',
        value: '+30% Partisipasi Jamaah'
      },
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    if (setInitiatives) {
      setInitiatives(prev => [newInit, ...prev]);
    }
  };

  return (
    <div className="space-y-6">
      {/* AI Co-Pilot Predictive Growth Insights Panel */}
      <PredictiveGrowthPanel
        masjidList={masjidList}
        umkmList={umkmList}
        auditList={auditList}
        dakwahList={dakwahList}
        initiatives={initiatives}
        onAddInitiative={handleAddInitiativeFromAi}
        onNavigateToAiAdvisor={onNavigateToAiAdvisor}
      />

      {/* 4B Pillar Nav Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

        {[
          {
            id: 'Berdakwah' as Pillar4B,
            label: '1. Berdakwah',
            focus: 'Edukasi & Konten Kaffah',
            icon: BookOpen,
            count: `${dakwahList.length} Materi`
          },
          {
            id: 'Bersyariah' as Pillar4B,
            label: '2. Bersyariah',
            focus: 'Verifikasi & Kepatuhan Akad',
            icon: ShieldCheck,
            count: `${auditList.length} Audit`
          },
          {
            id: 'Berjamaah' as Pillar4B,
            label: '3. Berjamaah',
            focus: 'Mobilisasi Masjid & Komunitas',
            icon: Building2,
            count: `${masjidList.length} Masjid`
          },
          {
            id: 'Bermuamalah' as Pillar4B,
            label: '4. Bermuamalah',
            focus: 'Pemberdayaan Ekonomi UMKM',
            icon: Store,
            count: `${umkmList.length} UMKM`
          }
        ].map(pillar => {
          const Icon = pillar.icon;
          const isSelected = activePillarTab === pillar.id;

          return (
            <button
              key={pillar.id}
              onClick={() => setActivePillarTab(pillar.id)}
              className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden cursor-pointer ${
                isSelected
                  ? 'bg-white border-[#5A7D6F] shadow-xs ring-1 ring-[#5A7D6F]/40'
                  : 'bg-white border-[#DCD7C9] hover:bg-[#FAF8F2]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    isSelected ? 'bg-[#5A7D6F]/15 text-[#5A7D6F]' : 'bg-[#FAF8F2] text-[#596565] border border-[#DCD7C9]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF8F2] text-[#596565] border border-[#DCD7C9]">
                  {pillar.count}
                </span>
              </div>
              <h3 className="text-xs font-bold text-[#2C3333] tracking-tight">{pillar.label}</h3>
              <p className="text-[11px] text-[#596565] mt-0.5 line-clamp-1">{pillar.focus}</p>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* PILAR 1: BERDAKWAH (EDUKASI & KONTEN KAFFAH) */}
      {/* ========================================================================= */}
      {activePillarTab === 'Berdakwah' && (
        <div className="space-y-6">
          {/* AI Dakwah Generator Bar */}
          <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-[#5A7D6F] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" /> AI Digital Dakwah Generator (Gemini 3.7)
            </div>
            <h3 className="text-base font-bold text-[#2C3333]">
              Susun Materi Dakwah Digital yang Aplikatif & Siap Broadcast
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#2C3333] mb-1">Topik / Isu Jamaah</label>
                <input
                  type="text"
                  placeholder="Contoh: Mengapa Riba Menghancurkan Keberkahan Usaha / Adab Bermedia Sosial"
                  value={dakwahTopic}
                  onChange={e => setDakwahTopic(e.target.value)}
                  className="w-full bg-[#FAF8F2] text-xs text-[#2C3333] px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2C3333] mb-1">Target Sasaran</label>
                <select
                  value={dakwahAudience}
                  onChange={e => setDakwahAudience(e.target.value)}
                  className="w-full bg-[#FAF8F2] text-xs text-[#2C3333] px-3.5 py-2.5 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none"
                >
                  <option>Jamaah Masjid & Pelaku UMKM</option>
                  <option>Pemuda & Generasi Z Hijrah</option>
                  <option>Pengurus DKM & Tokoh Masyarakat</option>
                  <option>Majelis Taklim Muslimah & Keluarga</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleGenerateDakwah}
                disabled={isGeneratingDakwah}
                className="px-5 py-2.5 rounded-xl bg-[#5A7D6F] hover:bg-[#476358] text-white font-bold text-xs transition-all flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isGeneratingDakwah ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Merumuskan Materi Kaffah...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#FAF8F2]" /> Terbitkan Konten Dakwah Aplikatif
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Dakwah Library Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dakwahList.map(item => (
              <div
                key={item.id}
                className="bg-white border border-[#DCD7C9] rounded-2xl p-5 space-y-3.5 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#5A7D6F]/10 text-[#385046] text-[10px] font-bold border border-[#5A7D6F]/20">
                      {item.category}
                    </span>
                    <span className="text-[11px] text-[#7F8D8D]">{item.date}</span>
                  </div>

                  <h4 className="text-sm font-bold text-[#2C3333] tracking-tight leading-snug">
                    {item.title}
                  </h4>

                  <p className="text-[11px] text-[#5A7D6F] font-medium italic mt-1">
                    📖 {item.dalil}
                  </p>

                  <div className="mt-3 space-y-1 bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] text-xs text-[#596565]">
                    <span className="font-bold text-[#2C3333] block mb-1 text-[11px]">Poin Kunci Kaffah:</span>
                    {item.keyPoints.map((pt, i) => (
                      <p key={i} className="flex items-start gap-1.5 text-[11px]">
                        <span className="text-[#5A7D6F] font-bold">•</span>
                        <span>{pt}</span>
                      </p>
                    ))}
                  </div>

                  <div className="mt-2.5 p-2.5 bg-[#5A7D6F]/10 rounded-xl border border-[#5A7D6F]/20 text-[11px] text-[#385046]">
                    <strong>Panduan Aksi:</strong> {item.actionGuide}
                  </div>
                </div>

                {/* Broadcast Action */}
                <div className="pt-3 border-t border-[#DCD7C9] flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[#7F8D8D]">
                    Tersiar ke <strong className="text-[#2C3333]">{item.sharesCount}</strong> jamaah
                  </span>

                  <button
                    onClick={() => handleCopy(item.broadcastTemplate, item.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-xs font-semibold text-[#2C3333] flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#5A7D6F]" /> Tersalin!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#5A7D6F]" /> Salin Template WA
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
      {/* PILAR 2: BERSYARIAH (VERIFIKASI & KEPATUHAN) */}
      {/* ========================================================================= */}
      {activePillarTab === 'Bersyariah' && (
        <div className="space-y-6">
          {/* Smart Sharia Verifier Form */}
          <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-[#5A7D6F] text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" /> Smart Sharia Compliance Verifier (DSN-MUI Compliance)
            </div>
            <h3 className="text-base font-bold text-[#2C3333]">
              Audit Kepatuhan Akad Transaksi UMKM & Koperasi Jamaah
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#2C3333] mb-1">Rincian Skema Transaksi *</label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Koperasi masjid memberikan pinjaman modal 5jt untuk warung, pengembalian 5.5jt dicicil 10 bulan..."
                  value={auditScheme}
                  onChange={e => setAuditScheme(e.target.value)}
                  className="w-full bg-[#FAF8F2] text-xs text-[#2C3333] p-3 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                />
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2C3333] mb-1">Nama Usaha / Pihak Terlibat</label>
                  <input
                    type="text"
                    placeholder="Koperasi Jamaah Al-Falah / Warung Sembako Berkah"
                    value={auditParties}
                    onChange={e => setAuditParties(e.target.value)}
                    className="w-full bg-[#FAF8F2] text-xs text-[#2C3333] px-3 py-2 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2C3333] mb-1">Model Bagi Hasil / Margin</label>
                  <input
                    type="text"
                    placeholder="Contoh: Bagi hasil nisbah keuntungan 70% pengelola : 30% pemodal"
                    value={auditModel}
                    onChange={e => setAuditModel(e.target.value)}
                    className="w-full bg-[#FAF8F2] text-xs text-[#2C3333] px-3 py-2 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleRunAudit}
                disabled={isAuditing}
                className="px-5 py-2.5 rounded-xl bg-[#5A7D6F] hover:bg-[#476358] text-white font-bold text-xs transition-all flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isAuditing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Mengaudit Kaidah Syariah...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-[#FAF8F2]" /> Verifikasi Kepatuhan Syariah
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Audit History Table */}
          <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#2C3333] flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#5A7D6F]" />
              Logbook Verifikasi & Kepatuhan Syariah Lapangan
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DCD7C9] text-[#596565]">
                    <th className="pb-3 font-semibold">Usaha / Entitas</th>
                    <th className="pb-3 font-semibold">Akad Rekomendasi</th>
                    <th className="pb-3 font-semibold">Skor Kepatuhan</th>
                    <th className="pb-3 font-semibold">Risiko Riba & Gharar</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold">Fasilitator Verifikator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD7C9]">
                  {auditList.map(audit => (
                    <tr key={audit.id} className="hover:bg-[#FAF8F2] transition-colors">
                      <td className="py-3">
                        <span className="font-bold text-[#2C3333] block">{audit.businessOrEventName}</span>
                        <span className="text-[10px] text-[#7F8D8D]">{audit.ownerName}</span>
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded bg-[#5A7D6F]/10 text-[#385046] font-semibold border border-[#5A7D6F]/20">
                          {audit.akadType}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="font-bold text-[#385046]">{audit.complianceScore}%</span>
                      </td>
                      <td className="py-3">
                        <span className="text-[11px] text-[#596565] block">Riba: {audit.ribaRisk}</span>
                        <span className="text-[10px] text-[#7F8D8D]">Gharar: {audit.ghararRisk}</span>
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            audit.complianceStatus === 'Lolos Kaffah'
                              ? 'bg-[#5A7D6F]/15 text-[#385046] border border-[#5A7D6F]/30'
                              : 'bg-[#A27B5C]/15 text-[#886447] border border-[#A27B5C]/30'
                          }`}
                        >
                          {audit.complianceStatus}
                        </span>
                      </td>
                      <td className="py-3 text-[#596565]">
                        {audit.verifierFacilitator}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PILAR 3: BERJAMAAH (MOBILISASI KOMUNITAS) */}
      {/* ========================================================================= */}
      {activePillarTab === 'Berjamaah' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs">
            <div>
              <span className="text-[#A27B5C] text-xs font-bold uppercase tracking-wider block mb-1">
                Pilar Berjamaah ABDICity
              </span>
              <h3 className="text-base font-bold text-[#2C3333]">
                Konsolidasi Masjid, Majelis Taklim & Komunitas Lokal
              </h3>
              <p className="text-xs text-[#596565] mt-1">
                Mengintegrasikan data jamaah, koordinasi pengurus DKM, dan kegiatan shalat berjamaah.
              </p>
            </div>

            <button
              onClick={() => setIsAddingMasjid(true)}
              className="px-4 py-2 rounded-xl bg-[#5A7D6F] hover:bg-[#476358] text-white font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Daftarkan Masjid Mitra
            </button>
          </div>

          {/* Masjid Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {masjidList.map(m => (
              <div key={m.id} className="bg-white border border-[#DCD7C9] rounded-2xl p-5 space-y-3.5 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-[#2C3333]">{m.name}</h4>
                    <p className="text-[11px] text-[#596565] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#7F8D8D]" /> {m.address}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#5A7D6F]/10 text-[#385046] text-[10px] font-bold border border-[#5A7D6F]/20">
                    {m.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9]">
                  <div>
                    <span className="text-[#7F8D8D] text-[10px] block">Ketua DKM</span>
                    <span className="text-[#2C3333] font-semibold">{m.dkmChairperson}</span>
                  </div>
                  <div>
                    <span className="text-[#7F8D8D] text-[10px] block">Estimasi Jamaah</span>
                    <span className="text-[#385046] font-bold">{m.totalJamaah.toLocaleString()} Jamaah</span>
                  </div>
                  <div>
                    <span className="text-[#7F8D8D] text-[10px] block">Adopsi Digital</span>
                    <span className="text-[#886447] font-medium text-[11px]">{m.digitalAdoptionLevel}</span>
                  </div>
                  <div>
                    <span className="text-[#7F8D8D] text-[10px] block">Fasilitator PJ</span>
                    <span className="text-[#2C3333] font-medium text-[11px]">{m.facilitatorInCharge}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-[#7F8D8D] font-bold uppercase tracking-wider block mb-1.5">
                    Program Berjalan:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {m.activePrograms.map((prog, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-[#FAF8F2] text-[#596565] text-[10px] border border-[#DCD7C9]"
                      >
                        {prog}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PILAR 4: BERMUAMALAH (PEMBERDAYAAN EKONOMI) */}
      {/* ========================================================================= */}
      {activePillarTab === 'Bermuamalah' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs">
            <div>
              <span className="text-[#A27B5C] text-xs font-bold uppercase tracking-wider block mb-1">
                Pilar Bermuamalah ABDICity
              </span>
              <h3 className="text-base font-bold text-[#2C3333]">
                Sentra UMKM Halal Jamaah & Transaksi Bebas Riba
              </h3>
              <p className="text-xs text-[#596565] mt-1">
                Pendampingan sertifikasi halal, skema modal Qardhul Hasan / Mudharabah, dan katalog produk antar-jamaah.
              </p>
            </div>

            <button
              onClick={() => setIsAddingUmkm(true)}
              className="px-4 py-2 rounded-xl bg-[#A27B5C] hover:bg-[#886447] text-white font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah UMKM Binaan
            </button>
          </div>

          {/* UMKM List */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {umkmList.map(u => (
              <div key={u.id} className="bg-white border border-[#DCD7C9] rounded-2xl p-5 space-y-3 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded bg-[#A27B5C]/10 text-[#886447] text-[10px] font-bold border border-[#A27B5C]/20">
                      {u.fundingScheme}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                        u.halalStatus === 'Tersertifikasi Halal'
                          ? 'bg-[#5A7D6F]/15 text-[#385046]'
                          : 'bg-[#FAF8F2] text-[#7F8D8D] border border-[#DCD7C9]'
                      }`}
                    >
                      {u.halalStatus}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-[#2C3333]">{u.businessName}</h4>
                  <p className="text-xs text-[#596565]">{u.productType}</p>
                  <p className="text-[11px] text-[#385046] font-medium mt-1">🕌 {u.masjidAffiliation}</p>

                  <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] my-3 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-[#596565] text-[11px]">Omzet Bulanan:</span>
                      <span className="font-bold text-[#2C3333]">Rp {u.monthlyRevenue.toLocaleString()}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#7F8D8D] italic">
                    "{u.facilitatorNote}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#DCD7C9] flex items-center justify-between text-[11px]">
                  <span className="text-[#596565]">Owner: <strong className="text-[#2C3333]">{u.ownerName}</strong></span>
                  <span className="text-[#385046] font-semibold">Terverifikasi 4B</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Add Masjid */}
      {isAddingMasjid && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCD7C9] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-[#2C3333]">Daftarkan Masjid Mitra Baru</h3>
            <form onSubmit={handleCreateMasjid} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Nama Masjid *</label>
                <input
                  type="text"
                  required
                  placeholder="Masjid Al-Ikhlas"
                  value={newMasjidData.name}
                  onChange={e => setNewMasjidData({ ...newMasjidData, name: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                />
              </div>

              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Alamat Lengkap</label>
                <input
                  type="text"
                  placeholder="Jl. Cempaka No. 12"
                  value={newMasjidData.address}
                  onChange={e => setNewMasjidData({ ...newMasjidData, address: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Ketua DKM</label>
                  <input
                    type="text"
                    placeholder="H. Anwar Sadat"
                    value={newMasjidData.dkmChairperson}
                    onChange={e => setNewMasjidData({ ...newMasjidData, dkmChairperson: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                  />
                </div>
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Total Jamaah</label>
                  <input
                    type="number"
                    value={newMasjidData.totalJamaah}
                    onChange={e => setNewMasjidData({ ...newMasjidData, totalJamaah: Number(e.target.value) })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingMasjid(false)}
                  className="px-4 py-2 rounded-lg bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#596565] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#5A7D6F] hover:bg-[#476358] text-white font-bold cursor-pointer"
                >
                  Simpan Masjid
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Add UMKM */}
      {isAddingUmkm && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCD7C9] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-[#2C3333]">Tambah UMKM Binaan Baru</h3>
            <form onSubmit={handleCreateUmkm} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#2C3333] font-semibold mb-1">Nama Usaha / Brand *</label>
                <input
                  type="text"
                  required
                  placeholder="Kue Balok Syariah Kang Asep"
                  value={newUmkmData.businessName}
                  onChange={e => setNewUmkmData({ ...newUmkmData, businessName: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Pemilik Usaha</label>
                  <input
                    type="text"
                    placeholder="Kang Asep"
                    value={newUmkmData.ownerName}
                    onChange={e => setNewUmkmData({ ...newUmkmData, ownerName: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                  />
                </div>
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Jenis Produk</label>
                  <input
                    type="text"
                    placeholder="Kuliner & Snack"
                    value={newUmkmData.productType}
                    onChange={e => setNewUmkmData({ ...newUmkmData, productType: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Skema Pendanaan</label>
                  <select
                    value={newUmkmData.fundingScheme}
                    onChange={e => setNewUmkmData({ ...newUmkmData, fundingScheme: e.target.value as any })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                  >
                    <option>Qardhul Hasan</option>
                    <option>Infaq Produktif</option>
                    <option>Bagi Hasil Mudharabah</option>
                    <option>Modal Mandiri</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#2C3333] font-semibold mb-1">Status Sertifikasi Halal</label>
                  <select
                    value={newUmkmData.halalStatus}
                    onChange={e => setNewUmkmData({ ...newUmkmData, halalStatus: e.target.value as any })}
                    className="w-full bg-[#FAF8F2] text-[#2C3333] p-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F]"
                  >
                    <option>Tersertifikasi Halal</option>
                    <option>Proses Pendampingan Halal</option>
                    <option>Self Declare</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingUmkm(false)}
                  className="px-4 py-2 rounded-lg bg-[#FAF8F2] hover:bg-[#EFECE1] border border-[#DCD7C9] text-[#596565] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#A27B5C] hover:bg-[#886447] text-white font-bold cursor-pointer"
                >
                  Simpan UMKM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
