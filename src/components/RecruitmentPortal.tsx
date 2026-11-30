import React, { useState } from 'react';
import { 
  UserPlus, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Award, 
  MapPin, 
  Phone, 
  Mail, 
  Layers, 
  Calendar, 
  ChevronRight, 
  FileText, 
  RefreshCw,
  SlidersHorizontal,
  GraduationCap
} from 'lucide-react';
import { CandidateApplication, Pillar4B, ScenarioQuestion, CandidateAssessmentResult } from '../types';
import { SCENARIO_QUESTIONS } from '../data/initialData';
import confetti from 'canvas-confetti';

interface RecruitmentPortalProps {
  candidates: CandidateApplication[];
  setCandidates: React.Dispatch<React.SetStateAction<CandidateApplication[]>>;
  onViewCertificate: (candidate: CandidateApplication) => void;
  onNavigateToCommandCenter: (pillar: Pillar4B) => void;
  onSelectFacilitatorDetail?: (candidate: CandidateApplication) => void;
}

export const RecruitmentPortal: React.FC<RecruitmentPortalProps> = ({
  candidates,
  setCandidates,
  onViewCertificate,
  onNavigateToCommandCenter,
  onSelectFacilitatorDetail
}) => {
  const [activeTab, setActiveTab] = useState<'register' | 'assessment' | 'pipeline'>('register');
  
  // Registration Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    district: '',
    targetMasjid: '',
    preferredPillars: ['Berdakwah', 'Bermuamalah'] as Pillar4B[],
    backgroundExperience: '',
    visionStatement: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredCandidateId, setRegisteredCandidateId] = useState<string | null>(null);

  // Assessment State
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(candidates[0]?.id || '');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isAssessing, setIsAssessing] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState<CandidateAssessmentResult | null>(null);

  // Selected candidate detail modal
  const [viewingCandidate, setViewingCandidate] = useState<CandidateApplication | null>(null);

  const pillarsList: { id: Pillar4B; label: string; desc: string; color: string }[] = [
    {
      id: 'Berdakwah',
      label: 'Berdakwah',
      desc: 'Edukasi & Konten Kaffah (Menyusun materi dakwah digital aplikatif)',
      color: 'border-[#5A7D6F] text-[#385046] bg-[#5A7D6F]/10'
    },
    {
      id: 'Bersyariah',
      label: 'Bersyariah',
      desc: 'Verifikasi & Kepatuhan (Memastikan fitur, akad & transaksi syar\'i)',
      color: 'border-[#3F4E4F] text-[#2C3333] bg-[#3F4E4F]/10'
    },
    {
      id: 'Berjamaah',
      label: 'Berjamaah',
      desc: 'Mobilisasi Komunitas (Konsolidasi masjid, majelis, dan jamaah)',
      color: 'border-[#6F4E34] text-[#573C26] bg-[#FAF6F2]'
    },
    {
      id: 'Bermuamalah',
      label: 'Bermuamalah',
      desc: 'Pemberdayaan Ekonomi (Mengaktifkan potensi UMKM halal & bebas riba)',
      color: 'border-[#A27B5C] text-[#886447] bg-[#A27B5C]/10'
    }
  ];

  const handlePillarToggle = (pillar: Pillar4B) => {
    if (formData.preferredPillars.includes(pillar)) {
      if (formData.preferredPillars.length > 1) {
        setFormData({
          ...formData,
          preferredPillars: formData.preferredPillars.filter(p => p !== pillar)
        });
      }
    } else {
      setFormData({
        ...formData,
        preferredPillars: [...formData.preferredPillars, pillar]
      });
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.phone) {
      alert('Mohon lengkapi data kontak utama');
      return;
    }

    setIsSubmitting(true);
    const newCand: CandidateApplication = {
      id: `cand-${Date.now()}`,
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      city: formData.city || 'Kota Bandung',
      district: formData.district || 'Coblong',
      targetMasjid: formData.targetMasjid || 'Masjid Lingkungan Setempat',
      preferredPillars: formData.preferredPillars,
      backgroundExperience: formData.backgroundExperience || 'Aktivis dakwah pemuda masjid',
      visionStatement: formData.visionStatement || 'Mengembangkan ekosistem 4B ABDICity secara kaffah',
      registrationDate: new Date().toISOString().split('T')[0],
      status: 'Asesmen AI',
      fitScore: 85,
      dominantPillar: formData.preferredPillars[0]
    };

    setTimeout(() => {
      setCandidates(prev => [newCand, ...prev]);
      setRegisteredCandidateId(newCand.id);
      setSelectedCandidateId(newCand.id);
      setIsSubmitting(false);
      setActiveTab('assessment');
    }, 600);
  };

  const handleSelectOption = (questionId: string, optionScore: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionScore
    }));
  };

  const handleRunAiAssessment = async () => {
    const candidate = candidates.find(c => c.id === selectedCandidateId);
    if (!candidate) return;

    setIsAssessing(true);
    try {
      const res = await fetch('/api/ai/assess-candidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName: candidate.fullName,
          selectedPillars: candidate.preferredPillars,
          experience: candidate.backgroundExperience,
          answers: answers
        })
      });

      const data = await res.json();
      setAssessmentResult(data);

      // Update candidate state with score
      setCandidates(prev =>
        prev.map(c => {
          if (c.id === candidate.id) {
            return {
              ...c,
              fitScore: data.fitScore || 90,
              dominantPillar: data.dominantPillar || c.preferredPillars[0],
              status: 'Sertifikasi',
              assessmentResult: data,
              assignedRegion: `${c.city} - Kawasan Terpadu ${data.dominantPillar}`
            };
          }
          return c;
        })
      );

      // trigger celebration
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsAssessing(false);
    }
  };

  const updateCandidateStatus = (candidateId: string, newStatus: CandidateApplication['status']) => {
    setCandidates(prev =>
      prev.map(c => {
        if (c.id === candidateId) {
          if (newStatus === 'Sertifikasi' || newStatus === 'Penempatan Wilayah') {
            confetti({ particleCount: 50, spread: 50 });
          }
          return { ...c, status: newStatus };
        }
        return c;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Tab Selector & Intro Card */}
      <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#5A7D6F]/10 text-[#385046] text-xs font-semibold border border-[#5A7D6F]/20 mb-2">
              <GraduationCap className="w-3.5 h-3.5" />
              Siklus Rekrutmen & Sertifikasi Fasilitator Islamicity
            </div>
            <h2 className="text-xl font-bold text-[#2C3333] tracking-tight">
              Gerbang Kaderisasi Islamicity Facilitator ABDICity
            </h2>
            <p className="text-sm text-[#596565] mt-1 max-w-3xl">
              Menyeleksi, menguji skenario riil 4B (Berdakwah, Bersyariah, Berjamaah, Bermuamalah), dan menerbitkan sertifikasi resmi fasilitator cerdas berdaya.
            </p>
          </div>

          <div className="flex items-center bg-[#FAF8F2] p-1.5 rounded-xl border border-[#DCD7C9] shrink-0">
            <button
              onClick={() => setActiveTab('register')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              1. Pendaftaran
            </button>
            <button
              onClick={() => setActiveTab('assessment')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'assessment'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F3EAE1]" />
              2. Asesmen Cerdas 4B
            </button>
            <button
              onClick={() => setActiveTab('pipeline')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'pipeline'
                  ? 'bg-[#5A7D6F] text-white shadow-xs'
                  : 'text-[#596565] hover:text-[#2C3333]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              3. Pipeline & Penempatan
            </button>
          </div>
        </div>
      </div>

      {/* 1. REGISTRATION VIEW */}
      {activeTab === 'register' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs">
            <h3 className="text-base font-bold text-[#2C3333] mb-4 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#5A7D6F]" />
              Formulir Pendaftaran Calon Islamicity Facilitator
            </h3>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#2C3333] mb-1.5">
                    Nama Lengkap & Gelar *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Ust. Salman Al-Farisi, S.E.I"
                    value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-sm text-[#2C3333] px-3.5 py-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2C3333] mb-1.5">
                    Nomor WhatsApp Aktif *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+62 812-xxxx-xxxx"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-sm text-[#2C3333] px-3.5 py-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#2C3333] mb-1.5">
                    Email Resmi *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="salman@gmail.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-sm text-[#2C3333] px-3.5 py-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2C3333] mb-1.5">
                    Kota / Kabupaten
                  </label>
                  <input
                    type="text"
                    placeholder="Bandung / Surabaya / Yogyakarta"
                    value={formData.city}
                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-sm text-[#2C3333] px-3.5 py-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2C3333] mb-1.5">
                    Target Masjid / Kawasan
                  </label>
                  <input
                    type="text"
                    placeholder="Masjid Raya Mujahidin"
                    value={formData.targetMasjid}
                    onChange={e => setFormData({ ...formData, targetMasjid: e.target.value })}
                    className="w-full bg-[#FAF8F2] text-sm text-[#2C3333] px-3.5 py-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                  />
                </div>
              </div>

              {/* Preferred 4B Pillars Selection */}
              <div>
                <label className="block text-xs font-semibold text-[#2C3333] mb-2">
                  Pilihan Minat Fokus Pilar 4B (Bisa Lebih dari 1)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {pillarsList.map(p => {
                    const isSelected = formData.preferredPillars.includes(p.id);
                    return (
                      <div
                        key={p.id}
                        onClick={() => handlePillarToggle(p.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? `${p.color} ring-1 ring-[#5A7D6F]/50`
                            : 'border-[#DCD7C9] bg-[#FAF8F2] text-[#596565] hover:border-[#5A7D6F]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#2C3333] flex items-center gap-1.5">
                            {isSelected ? <CheckCircle2 className="w-3.5 h-3.5 text-[#5A7D6F]" /> : null}
                            Pilar {p.label}
                          </span>
                          <span className="text-[10px] text-[#7F8D8D] font-mono">ABDICity</span>
                        </div>
                        <p className="text-[11px] text-[#596565] mt-1 leading-snug">{p.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Background & Experience */}
              <div>
                <label className="block text-xs font-semibold text-[#2C3333] mb-1.5">
                  Latar Belakang Dakwah / Komunitas / UMKM Syariah
                </label>
                <textarea
                  rows={2}
                  placeholder="Ceritakan pengalaman Anda di DKM masjid, majelis taklim, komunitas pemuda, atau pendampingan usaha mikro syariah..."
                  value={formData.backgroundExperience}
                  onChange={e => setFormData({ ...formData, backgroundExperience: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-sm text-[#2C3333] px-3.5 py-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                />
              </div>

              {/* Vision Statement */}
              <div>
                <label className="block text-xs font-semibold text-[#2C3333] mb-1.5">
                  Komitmen & Visi Menggerakkan Ekosistem ABDICity
                </label>
                <textarea
                  rows={2}
                  placeholder="Bagaimana rencana Anda menerapkan 4 langkah cerdas & berdaya di masjid target..."
                  value={formData.visionStatement}
                  onChange={e => setFormData({ ...formData, visionStatement: e.target.value })}
                  className="w-full bg-[#FAF8F2] text-sm text-[#2C3333] px-3.5 py-2.5 rounded-lg border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white font-bold text-xs transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Menyimpan Data...
                    </>
                  ) : (
                    <>
                      Lanjut ke Asesmen Skenario 4B <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Guidelines Sidebar */}
          <div className="space-y-4">
            <div className="bg-white border border-[#DCD7C9] rounded-2xl p-5 shadow-xs">
              <h4 className="text-xs font-bold text-[#5A7D6F] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> Kriteria Islamicity Facilitator
              </h4>
              <ul className="text-xs text-[#596565] space-y-2.5">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#5A7D6F] shrink-0 mt-0.5" />
                  <span><strong>Komitmen Kaffah:</strong> Memiliki integritas syariah, istiqamah, dan adab islami yang luhur.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#5A7D6F] shrink-0 mt-0.5" />
                  <span><strong>Literasi Digital:</strong> Terbuka dengan pemanfaatan teknologi otomasi dan aplikasi ABDICity.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#5A7D6F] shrink-0 mt-0.5" />
                  <span><strong>Jiwa Pemberdaya:</strong> Berorientasi mengangkat ekonomi umat tanpa riba dan memperkuat shaf jamaah.</span>
                </li>
              </ul>
            </div>

            <div className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-2xl p-5">
              <h4 className="text-xs font-bold text-[#2C3333] mb-2">Manfaat Menjadi Fasilitator Resmi:</h4>
              <div className="space-y-2 text-xs text-[#596565]">
                <p>🔹 E-Sertifikat Resmi Kompetensi 4B ABDICity</p>
                <p>🔹 Akses penuh AI Islamicity Co-Pilot & Toolkit Dakwah</p>
                <p>🔹 Penyaluran Dana Infaq Produktif & Qardhul Hasan untuk UMKM Binaan</p>
                <p>🔹 Jaringan Nasional Fasilitator & DKM se-Indonesia</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SMART ASSESSMENT VIEW */}
      {activeTab === 'assessment' && (
        <div className="space-y-6">
          {/* Candidate Selector Bar */}
          <div className="bg-white border border-[#DCD7C9] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#5A7D6F]/10 border border-[#5A7D6F]/30 flex items-center justify-center text-[#5A7D6F] font-bold">
                AI
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2C3333]">Pilih Kandidat untuk Diuji:</h4>
                <p className="text-[11px] text-[#596565]">Skenario lapangan pilar Berdakwah, Bersyariah, Berjamaah & Bermuamalah</p>
              </div>
            </div>

            <select
              value={selectedCandidateId}
              onChange={e => setSelectedCandidateId(e.target.value)}
              className="bg-[#FAF8F2] text-xs text-[#2C3333] px-4 py-2 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none font-medium"
            >
              {candidates.map(c => (
                <option key={c.id} value={c.id}>
                  {c.fullName} - {c.city} ({c.status})
                </option>
              ))}
            </select>
          </div>

          {/* Scenario Questions List */}
          <div className="space-y-5">
            {SCENARIO_QUESTIONS.map((q, qIndex) => {
              const currentChoice = answers[q.id];
              return (
                <div key={q.id} className="bg-white border border-[#DCD7C9] rounded-2xl p-6 space-y-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-[#5A7D6F]/10 text-[#385046] text-[11px] font-bold border border-[#5A7D6F]/30">
                      Pilar {q.pillar} • Kasus {qIndex + 1}
                    </span>
                    <span className="text-xs text-[#7F8D8D] font-semibold">{q.title}</span>
                  </div>

                  <div className="bg-[#FAF8F2] p-4 rounded-xl border border-[#DCD7C9] text-xs text-[#596565] leading-relaxed">
                    <strong className="text-[#2C3333] block mb-1">📖 Konteks Lapangan:</strong>
                    {q.context}
                  </div>

                  <p className="text-xs font-bold text-[#2C3333]">{q.question}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {q.options.map((opt) => {
                      const isChosen = currentChoice === opt.score;
                      return (
                        <div
                          key={opt.label}
                          onClick={() => handleSelectOption(q.id, opt.score)}
                          className={`p-3.5 rounded-xl border cursor-pointer transition-all text-xs flex items-start gap-2.5 ${
                            isChosen
                              ? 'bg-[#EEF3F0] border-[#5A7D6F] text-[#2C3333] ring-1 ring-[#5A7D6F]/40 shadow-xs'
                              : 'bg-[#FAF8F2] border-[#DCD7C9] text-[#596565] hover:bg-[#F4F0E8] hover:border-[#5A7D6F]'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                              isChosen
                                ? 'bg-[#5A7D6F] text-white'
                                : 'bg-[#DCD7C9] text-[#2C3333]'
                            }`}
                          >
                            {opt.label}
                          </span>
                          <div className="space-y-1">
                            <p className="leading-snug text-[#2C3333]">{opt.text}</p>
                            {isChosen && (
                              <p className="text-[11px] text-[#385046] font-medium italic pt-1 border-t border-[#5A7D6F]/20">
                                ✓ Analisis: {opt.explanation}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Run Assessment CTA */}
          <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 text-center space-y-4 shadow-xs">
            <div>
              <h3 className="text-base font-bold text-[#2C3333]">Selesai Menjawab Skenario?</h3>
              <p className="text-xs text-[#596565]">
                AI Evaluator akan menganalisis profil komprehensif, menentukan pilar dominan, dan menyusun roadmap akselerasi 4B kaffah.
              </p>
            </div>

            <button
              onClick={handleRunAiAssessment}
              disabled={isAssessing}
              className="px-6 py-3 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xs flex items-center gap-2 mx-auto cursor-pointer"
            >
              {isAssessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Menganalisis dengan Gemini 3.7...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#F3EAE1]" />
                  Kalkulasi Skor Fitment & Rekomendasi AI
                </>
              )}
            </button>
          </div>

          {/* AI Assessment Result Card */}
          {assessmentResult && (
            <div className="bg-white border-2 border-[#5A7D6F] rounded-2xl p-6 shadow-sm space-y-5 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#DCD7C9] pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#5A7D6F]/10 border border-[#5A7D6F]/30 flex items-center justify-center text-[#5A7D6F] font-black text-lg">
                    {assessmentResult.fitScore}
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#5A7D6F] tracking-wider">Hasil Asesmen Cerdas</span>
                    <h3 className="text-base font-bold text-[#2C3333]">{assessmentResult.readinessLevel}</h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#596565]">Pilar Dominan:</span>
                  <span className="px-3 py-1 rounded-full bg-[#5A7D6F] text-white text-xs font-bold">
                    {assessmentResult.dominantPillar}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#FAF8F2] p-4 rounded-xl border border-[#DCD7C9] space-y-2">
                  <h4 className="text-xs font-bold text-[#385046] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#5A7D6F]" /> Kekuatan Utama Kandidat:
                  </h4>
                  <ul className="text-xs text-[#596565] space-y-1.5 list-disc list-inside">
                    {assessmentResult.strengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-[#FAF8F2] p-4 rounded-xl border border-[#DCD7C9] space-y-2">
                  <h4 className="text-xs font-bold text-[#886447] flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-[#A27B5C]" /> Area Pembinaan Khusus:
                  </h4>
                  <ul className="text-xs text-[#596565] space-y-1.5 list-disc list-inside">
                    {assessmentResult.developmentAreas.map((d, idx) => (
                      <li key={idx}>{d}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Personalized Action Roadmap */}
              <div className="bg-[#FAF8F2] p-4 rounded-xl border border-[#DCD7C9] space-y-3">
                <h4 className="text-xs font-bold text-[#3F4E4F] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#5A7D6F]" /> Roadmap Akselerasi Penempatan Ekosistem ABDICity:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#596565]">
                  {assessmentResult.personalizedRoadmap.map((step, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-white border border-[#DCD7C9] flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#5A7D6F]/15 text-[#385046] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-[#596565] italic">
                  💡 Rekomendasi Penempatan: {assessmentResult.recommendation}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const cand = candidates.find(c => c.id === selectedCandidateId);
                      if (cand) onViewCertificate(cand);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#A27B5C] hover:bg-[#886447] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" />
                    Terbitkan E-Sertifikat Fasilitator
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. PIPELINE & PENEMPATAN VIEW */}
      {activeTab === 'pipeline' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {(['Pendaftaran', 'Asesmen AI', 'Wawancara', 'Sertifikasi', 'Penempatan Wilayah'] as const).map(
              (stage) => {
                const stageCandidates = candidates.filter(c => c.status === stage);
                return (
                  <div key={stage} className="bg-white border border-[#DCD7C9] rounded-2xl p-4 flex flex-col min-h-[360px] shadow-xs">
                    <div className="flex items-center justify-between pb-3 border-b border-[#DCD7C9] mb-3">
                      <h4 className="text-xs font-bold text-[#2C3333]">{stage}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF8F2] text-[#385046] border border-[#DCD7C9]">
                        {stageCandidates.length}
                      </span>
                    </div>

                    <div className="space-y-3 flex-1 overflow-y-auto">
                      {stageCandidates.map(c => (
                        <div
                          key={c.id}
                          className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-xl p-3 space-y-2 hover:border-[#5A7D6F] transition-all shadow-xs"
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span className="text-xs font-bold text-[#2C3333] line-clamp-1">{c.fullName}</span>
                            {c.fitScore && (
                              <span className="text-[10px] font-bold text-[#385046] bg-[#5A7D6F]/15 px-1.5 py-0.5 rounded">
                                {c.fitScore} pt
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-[#596565] space-y-0.5">
                            <p className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#7F8D8D]" /> {c.city}
                            </p>
                            <p className="text-[10px] text-[#5A7D6F] font-semibold">
                              Pilar: {c.preferredPillars.join(', ')}
                            </p>
                          </div>

                          {/* Quick Stage Progression */}
                          <div className="pt-2 border-t border-[#DCD7C9] flex items-center justify-between text-[10px]">
                            <button
                              onClick={() => setViewingCandidate(c)}
                              className="text-[#596565] hover:text-[#2C3333] font-medium cursor-pointer"
                            >
                              Detail
                            </button>

                            {stage !== 'Penempatan Wilayah' && (
                              <button
                                onClick={() => {
                                  const stages: CandidateApplication['status'][] = [
                                    'Pendaftaran',
                                    'Asesmen AI',
                                    'Wawancara',
                                    'Sertifikasi',
                                    'Penempatan Wilayah'
                                  ];
                                  const nextIdx = stages.indexOf(stage) + 1;
                                  if (nextIdx < stages.length) {
                                    updateCandidateStatus(c.id, stages[nextIdx]);
                                  }
                                }}
                                className="text-[#5A7D6F] hover:text-[#48665A] font-semibold flex items-center gap-0.5 cursor-pointer"
                              >
                                Maju <ChevronRight className="w-3 h-3" />
                              </button>
                            )}

                            {stage === 'Penempatan Wilayah' && (
                              <button
                                onClick={() => onViewCertificate(c)}
                                className="text-[#886447] hover:text-[#6F4E34] font-semibold flex items-center gap-0.5 cursor-pointer"
                              >
                                Sertifikat <Award className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}

                      {stageCandidates.length === 0 && (
                        <div className="text-center py-8 text-xs text-[#7F8D8D]">
                          Kosong
                        </div>
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      )}

      {/* Candidate Detail Modal */}
      {viewingCandidate && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCD7C9] rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between border-b border-[#DCD7C9] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#2C3333]">{viewingCandidate.fullName}</h3>
                <p className="text-xs text-[#596565]">ID: {viewingCandidate.id} • Terdaftar: {viewingCandidate.registrationDate}</p>
              </div>
              <button
                onClick={() => setViewingCandidate(null)}
                className="text-[#7F8D8D] hover:text-[#2C3333] text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9]">
                <span className="text-[#7F8D8D] block mb-1">Kontak & Wilayah:</span>
                <p className="text-[#2C3333] font-medium">{viewingCandidate.phone}</p>
                <p className="text-[#2C3333]">{viewingCandidate.email}</p>
                <p className="text-[#5A7D6F] mt-1 font-semibold">{viewingCandidate.city}, {viewingCandidate.district}</p>
              </div>

              <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9]">
                <span className="text-[#7F8D8D] block mb-1">Fokus Pilar & Target:</span>
                <p className="text-[#2C3333] font-semibold">{viewingCandidate.preferredPillars.join(', ')}</p>
                <p className="text-[#596565] mt-1">Masjid: {viewingCandidate.targetMasjid}</p>
                <p className="text-[#A27B5C] mt-1 font-semibold">Status: {viewingCandidate.status}</p>
              </div>
            </div>

            <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] text-xs">
              <span className="text-[#7F8D8D] block mb-1 font-semibold">Pengalaman & Latar Belakang:</span>
              <p className="text-[#596565]">{viewingCandidate.backgroundExperience}</p>
            </div>

            <div className="bg-[#FAF8F2] p-3 rounded-xl border border-[#DCD7C9] text-xs">
              <span className="text-[#7F8D8D] block mb-1 font-semibold">Visi & Komitmen 4B:</span>
              <p className="text-[#596565]">{viewingCandidate.visionStatement}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex items-center gap-2">
                {onSelectFacilitatorDetail && (
                  <button
                    onClick={() => {
                      onSelectFacilitatorDetail(viewingCandidate);
                      setViewingCandidate(null);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#5A7D6F] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:bg-[#48665A] shadow-xs"
                  >
                    <Layers className="w-3.5 h-3.5" /> Buka Detail & Inisiatif
                  </button>
                )}
                <button
                  onClick={() => onViewCertificate(viewingCandidate)}
                  className="px-3.5 py-2 rounded-lg bg-[#A27B5C] text-white font-bold text-xs flex items-center gap-1 cursor-pointer hover:bg-[#886447]"
                >
                  <Award className="w-3.5 h-3.5" /> Lihat Sertifikat
                </button>
              </div>

              <button
                onClick={() => setViewingCandidate(null)}
                className="px-4 py-2 rounded-lg bg-[#FAF8F2] text-[#2C3333] text-xs font-semibold hover:bg-[#EFECE1] border border-[#DCD7C9] cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
