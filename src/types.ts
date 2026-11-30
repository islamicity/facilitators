export type Pillar4B = 'Berdakwah' | 'Bersyariah' | 'Berjamaah' | 'Bermuamalah';

export interface CandidateApplication {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  district: string;
  targetMasjid: string;
  preferredPillars: Pillar4B[];
  backgroundExperience: string;
  visionStatement: string;
  registrationDate: string;
  status: 'Pendaftaran' | 'Asesmen AI' | 'Wawancara' | 'Sertifikasi' | 'Penempatan Wilayah';
  fitScore?: number;
  dominantPillar?: string;
  assessmentResult?: CandidateAssessmentResult;
  assignedRegion?: string;
}

export interface CandidateAssessmentResult {
  fitScore: number;
  dominantPillar: string;
  readinessLevel: string;
  strengths: string[];
  developmentAreas: string[];
  recommendation: string;
  personalizedRoadmap: string[];
}

export interface ScenarioQuestion {
  id: string;
  pillar: Pillar4B;
  title: string;
  context: string;
  question: string;
  options: {
    label: string;
    text: string;
    score: number;
    explanation: string;
  }[];
}

export interface DakwahItem {
  id: string;
  title: string;
  pillar: Pillar4B;
  category: 'Kultum 7 Menit' | 'Kajian Tematik' | 'Infografis Kaffah' | 'Broadcast WhatsApp' | 'Panduan Harian';
  audience: string;
  dalil: string;
  keyPoints: string[];
  actionGuide: string;
  broadcastTemplate: string;
  sharesCount: number;
  date: string;
}

export interface ShariaAuditItem {
  id: string;
  businessOrEventName: string;
  ownerName: string;
  category: 'UMKM Makanan/Minuman' | 'Jasa & Kerajinan' | 'Koperasi Masjid' | 'Pembiayaan Modal Bergulir' | 'Event Komunitas';
  akadType: 'Mudharabah' | 'Murabahah' | 'Musyarakah' | 'Ijarah' | 'Wakalah bil Ujrah' | 'Qardhul Hasan';
  complianceStatus: 'Lolos Kaffah' | 'Catatan Perbaikan' | 'Perlu Penyesuaian Akad';
  complianceScore: number;
  ribaRisk: 'Nihil (Aman)' | 'Rendah' | 'Tinggi (Terkoreksi)';
  ghararRisk: 'Transparan' | 'Cukup Jelas' | 'Perlu Rincian';
  fatwaReference: string;
  auditNotes: string;
  verifierFacilitator: string;
  date: string;
}

export interface MasjidPartner {
  id: string;
  name: string;
  address: string;
  dkmChairperson: string;
  contactNumber: string;
  totalJamaah: number;
  digitalAdoptionLevel: 'Tinggi (Automated)' | 'Sedang (Transisi)' | 'Awal (Pendampingan)';
  activePrograms: string[];
  lastVisited: string;
  facilitatorInCharge: string;
  status: 'Mitra Aktif' | 'Proses Mou' | 'Perluasan';
}

export interface UmkmBinaan {
  id: string;
  businessName: string;
  ownerName: string;
  masjidAffiliation: string;
  productType: string;
  monthlyRevenue: number;
  halalStatus: 'Tersertifikasi Halal' | 'Proses Pendampingan Halal' | 'Self Declare';
  fundingScheme: 'Modal Mandiri' | 'Infaq Produktif' | 'Qardhul Hasan' | 'Bagi Hasil Mudharabah';
  facilitatorNote: string;
}

export interface MicrolearningModule {
  id: string;
  title: string;
  pillar: Pillar4B;
  estimatedMinutes: number;
  summary: string;
  practicalSteps: string[];
  quizQuestion: string;
  quizOptions: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface LocalPartnerStrategy {
  id: string;
  stakeholderType: 'Pengurus DKM' | 'Tokoh Ulama & Asatidz' | 'Aparatur Desa / RT RW' | 'Asosiasi UMKM Syariah' | 'Lembaga Amil Zakat';
  stakeholderName: string;
  masjidOrArea: string;
  collaborationFocus: string;
  actionStatus: 'Rencana Kunjungan' | 'MoU Terjalin' | 'Program Berjalan';
  nextMilestone: string;
}

export interface DigitalWorkflow {
  id: string;
  workflowName: string;
  pillar: Pillar4B;
  triggerEvent: string;
  automatedAction: string;
  targetRecipients: string;
  isActive: boolean;
  executedCount: number;
}

export interface CommunityFeedbackItem {
  id: string;
  masjidOrRegion: string;
  jamaahName: string;
  category: 'Aspirasi Kajian' | 'Keluhan Fasilitas' | 'Usulan UMKM' | 'Pertanyaan Fiqih Muamalah' | 'Umpan Balik Aplikasi';
  sentiment: 'Sangat Positif' | 'Konstruktif' | 'Penting Ditindaklanjuti';
  feedbackText: string;
  facilitatorResponse?: string;
  status: 'Diterima' | 'Ditindaklanjuti' | 'Selesai';
  date: string;
}

export interface OfficialCertificate {
  certificateId: string;
  recipientName: string;
  recipientEmail: string;
  roleTitle: string;
  pillarsCertified: Pillar4B[];
  issuedDate: string;
  serialNumber: string;
  qrCodeMock: string;
  score: number;
  assignedTerritory: string;
}

export type InitiativeStatus = 'Belum Dimulai' | 'Sedang Berjalan' | 'Menunggu Verifikasi' | 'Selesai Kaffah' | 'Tertunda';
export type InitiativePriority = 'Tinggi' | 'Sedang' | 'Rendah';

export interface InitiativeMilestone {
  id: string;
  label: string;
  completed: boolean;
  dueDate?: string;
}

export interface InitiativeComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'Manager / Dewan Pembina' | 'Fasilitator' | 'Auditor Syariah' | 'Koordinator Lapangan';
  avatar?: string;
  content: string;
  timestamp: string;
  pinned?: boolean;
  category?: 'Catatan Lapangan' | 'Review Syariah' | 'Arahan Manajerial' | 'Feedback Positif';
}

export interface FacilitatorInitiative {
  id: string;
  facilitatorId: string;
  facilitatorName: string;
  title: string;
  pillar: Pillar4B;
  targetEntity: string;
  description: string;
  status: InitiativeStatus;
  progressPercentage: number;
  startDate: string;
  targetCompletionDate: string;
  milestones: InitiativeMilestone[];
  impactMetric: {
    label: string;
    value: string;
  };
  priority: InitiativePriority;
  notes?: string;
  lastUpdated?: string;
  comments?: InitiativeComment[];
}

export type BadgeTier = 'Perunggu' | 'Perak' | 'Emas' | 'Kaffah Master';
export type BadgeCategory = Pillar4B | 'Ekosistem Kaffah' | 'Kepemimpinan Lapangan';

export interface FacilitatorBadge {
  id: string;
  title: string;
  pillar: BadgeCategory;
  tier: BadgeTier;
  icon: string;
  description: string;
  requirement: string;
  unlocked: boolean;
  unlockedAt?: string;
  currentProgress: number;
  maxProgress: number;
  progressLabel: string;
  rewardPerk: string;
}

export interface FacilitatorAchievementSummary {
  totalBadgesCount: number;
  unlockedBadgesCount: number;
  completionRate: number;
  highestBadgeTier: BadgeTier;
  badges: FacilitatorBadge[];
  pillarMilestoneSummary: {
    Berdakwah: { unlocked: number; total: number; progressPercentage: number };
    Bersyariah: { unlocked: number; total: number; progressPercentage: number };
    Berjamaah: { unlocked: number; total: number; progressPercentage: number };
    Bermuamalah: { unlocked: number; total: number; progressPercentage: number };
    'Ekosistem Kaffah': { unlocked: number; total: number; progressPercentage: number };
  };
}

export interface StrategicActionItem {
  id: string;
  title: string;
  pillar: Pillar4B;
  priority: 'Tinggi (Segera)' | 'Strategis (Menengah)' | 'Cepat (Quick Win)';
  impactScore: number;
  targetPartner: string;
  rationale: string;
  fieldGuideSteps: string[];
  expectedOutcome: string;
}

export interface PredictiveGrowthInsights {
  generatedAt: string;
  overallHealthScore: number;
  predictedGrowthSummary: string;
  trendAnalysis: {
    masjidTrend: {
      totalJamaahReach: number;
      projectedJamaah90d: number;
      digitalAdoptionInsight: string;
      topMasjidOpportunity: string;
    };
    umkmTrend: {
      totalOmzet: number;
      projectedOmzet90d: number;
      halalReadinessRate: number;
      topFinancingInsight: string;
    };
    synergyPotential: {
      score: number;
      crossPillarSynergyNotes: string;
      untappedPotentialArea: string;
    };
  };
  nextBestActions: StrategicActionItem[];
  riskAndMitigation: {
    identifiedRisk: string;
    mitigationStrategy: string;
  };
}
