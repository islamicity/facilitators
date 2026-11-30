import {
  CandidateApplication,
  FacilitatorInitiative,
  FacilitatorBadge,
  FacilitatorAchievementSummary,
  Pillar4B
} from '../types';

export function calculateFacilitatorAchievements(
  candidate: CandidateApplication,
  initiatives: FacilitatorInitiative[]
): FacilitatorAchievementSummary {
  // Find candidate initiatives
  const candInits = initiatives.filter(
    i => i.facilitatorId === candidate.id || i.facilitatorName.toLowerCase().includes(candidate.fullName.toLowerCase().split(' ')[0])
  );

  const completedInits = candInits.filter(i => i.status === 'Selesai Kaffah');
  const fitScore = candidate.fitScore || (candidate.assessmentResult?.fitScore ?? 88);

  // Group initiatives by pillar
  const dakwahInits = candInits.filter(i => i.pillar === 'Berdakwah');
  const syariahInits = candInits.filter(i => i.pillar === 'Bersyariah');
  const jamaahInits = candInits.filter(i => i.pillar === 'Berjamaah');
  const muamalahInits = candInits.filter(i => i.pillar === 'Bermuamalah');

  const completedDakwah = dakwahInits.filter(i => i.status === 'Selesai Kaffah');
  const completedSyariah = syariahInits.filter(i => i.status === 'Selesai Kaffah');
  const completedJamaah = jamaahInits.filter(i => i.status === 'Selesai Kaffah');
  const completedMuamalah = muamalahInits.filter(i => i.status === 'Selesai Kaffah');

  // Distinct pillars active
  const activePillarsSet = new Set(candInits.map(i => i.pillar));
  if (candidate.dominantPillar) activePillarsSet.add(candidate.dominantPillar as Pillar4B);
  if (candidate.preferredPillars) candidate.preferredPillars.forEach(p => activePillarsSet.add(p));

  // Define All System Badges
  const badges: FacilitatorBadge[] = [
    // ----------------------------------------------------
    // PILAR BERDAKWAH
    // ----------------------------------------------------
    {
      id: 'badge-dakwah-1',
      title: 'Syiar Perintis',
      pillar: 'Berdakwah',
      tier: 'Perunggu',
      icon: 'BookOpen',
      description: 'Memulai langkah awal menyebarkan literasi dakwah Islamicity di lingkungan masjid binaan.',
      requirement: 'Memulai minimal 1 inisiatif edukasi dakwah atau memiliki preferensi pilar Berdakwah.',
      unlocked: dakwahInits.length > 0 || candidate.dominantPillar === 'Berdakwah' || candidate.preferredPillars?.includes('Berdakwah'),
      unlockedAt: '2026-08-01',
      currentProgress: dakwahInits.length > 0 ? 1 : (candidate.preferredPillars?.includes('Berdakwah') ? 1 : 0),
      maxProgress: 1,
      progressLabel: dakwahInits.length > 0 ? '1/1 Inisiatif Aktif' : '0/1 Inisiatif',
      rewardPerk: 'Akses template silabus khutbah tematik anti-riba'
    },
    {
      id: 'badge-dakwah-2',
      title: 'Dai Transformatif',
      pillar: 'Berdakwah',
      tier: 'Perak',
      icon: 'Sparkles',
      description: 'Berhasil menyelesaikan program pembinaan dakwah tematik secara tuntas dengan respon jamaah positif.',
      requirement: 'Menyelesaikan minimal 1 inisiatif pilar Berdakwah dengan status Selesai Kaffah (100%).',
      unlocked: completedDakwah.length >= 1,
      unlockedAt: completedDakwah[0]?.lastUpdated || (completedDakwah.length >= 1 ? '2026-08-15' : undefined),
      currentProgress: completedDakwah.length,
      maxProgress: 1,
      progressLabel: `${completedDakwah.length}/1 Selesai Kaffah`,
      rewardPerk: 'Lencana Verifikator Modul Khutbah & Kajian'
    },
    {
      id: 'badge-dakwah-3',
      title: 'Khatib & Guru Peradaban',
      pillar: 'Berdakwah',
      tier: 'Emas',
      icon: 'Award',
      description: 'Mencapai standardisasi kurikulum khutbah atau menjangkau ≥200 jamaah/khatib se-wilayah.',
      requirement: 'Menyelesaikan ≥2 inisiatif Berdakwah atau membina jaringan khatib lintas DKM.',
      unlocked: completedDakwah.length >= 2 || (completedDakwah.length >= 1 && (candidate.fitScore || 0) >= 95),
      unlockedAt: completedDakwah.length >= 1 ? '2026-08-16' : undefined,
      currentProgress: Math.min(2, completedDakwah.length + (fitScore >= 95 && completedDakwah.length >= 1 ? 1 : 0)),
      maxProgress: 2,
      progressLabel: `${Math.min(2, completedDakwah.length)}/2 Standar Tercapai`,
      rewardPerk: 'Hak menerbitkan sertifikat kompetensi dai muda'
    },

    // ----------------------------------------------------
    // PILAR BERSYARIAH
    // ----------------------------------------------------
    {
      id: 'badge-syariah-1',
      title: 'Penjaga Akad Lapangan',
      pillar: 'Bersyariah',
      tier: 'Perunggu',
      icon: 'ShieldCheck',
      description: 'Mengidentifikasi struktur akad perniagaan dan tata kelola keuangan bebas riba di masjid.',
      requirement: 'Memulai audit/konsultasi kepatuhan syariah pada minimal 1 unit usaha atau masjid binaan.',
      unlocked: syariahInits.length > 0 || candidate.dominantPillar === 'Bersyariah' || candidate.preferredPillars?.includes('Bersyariah'),
      unlockedAt: '2026-08-05',
      currentProgress: syariahInits.length > 0 ? 1 : 0,
      maxProgress: 1,
      progressLabel: syariahInits.length > 0 ? '1/1 Inisiasi Audit' : '0/1 Inisiasi',
      rewardPerk: 'Akses toolkit checklist telaah fatwa DSN-MUI'
    },
    {
      id: 'badge-syariah-2',
      title: 'Pembersih Riba & Gharar',
      pillar: 'Bersyariah',
      tier: 'Perak',
      icon: 'CheckCircle2',
      description: 'Menuntaskan pembersihan bunga simpanan, restrukturisasi rekening giro Wadiah, atau akad koperasi.',
      requirement: 'Menyelesaikan 1 program pilar Bersyariah dengan kepatuhan 100% tanpa celah riba.',
      unlocked: completedSyariah.length >= 1,
      unlockedAt: completedSyariah[0]?.lastUpdated || (completedSyariah.length >= 1 ? '2026-08-17' : undefined),
      currentProgress: completedSyariah.length,
      maxProgress: 1,
      progressLabel: `${completedSyariah.length}/1 Tuntas Syar'i`,
      rewardPerk: 'Otorisasi penerbitan rekomendasi migrasi rekening syariah'
    },
    {
      id: 'badge-syariah-3',
      title: 'Mufti Muamalah Terpercaya',
      pillar: 'Bersyariah',
      tier: 'Emas',
      icon: 'FileCheck',
      description: 'Memimpin sidang telaah akad mudharabah/musyarakah dan menerbitkan sertifikasi kepatuhan syariah resmi.',
      requirement: 'Menyelesaikan ≥2 inisiatif Bersyariah atau meloloskan audit syariah institusi DKM.',
      unlocked: completedSyariah.length >= 2 || (completedSyariah.length >= 1 && (candidate.dominantPillar === 'Bersyariah' || fitScore >= 95)),
      unlockedAt: completedSyariah.length >= 1 ? '2026-08-18' : undefined,
      currentProgress: Math.min(2, completedSyariah.length + (candidate.dominantPillar === 'Bersyariah' ? 1 : 0)),
      maxProgress: 2,
      progressLabel: `${Math.min(2, completedSyariah.length)}/2 Audit Lolos`,
      rewardPerk: 'Akreditasi sebagai Dewan Pengawas Syariah Fasilitator'
    },

    // ----------------------------------------------------
    // PILAR BERJAMAAH
    // ----------------------------------------------------
    {
      id: 'badge-jamaah-1',
      title: 'Perekat Ukhuwah',
      pillar: 'Berjamaah',
      tier: 'Perunggu',
      icon: 'Users',
      description: 'Menyambung simpul silaturahim antarpengurus DKM, majelis taklim, dan relawan pemuda.',
      requirement: 'Memulai inisiatif konsolidasi komunitas atau pendataan sensus jamaah.',
      unlocked: jamaahInits.length > 0 || candidate.dominantPillar === 'Berjamaah' || candidate.preferredPillars?.includes('Berjamaah'),
      unlockedAt: '2026-08-04',
      currentProgress: jamaahInits.length > 0 ? 1 : 0,
      maxProgress: 1,
      progressLabel: jamaahInits.length > 0 ? '1/1 Komunitas Terhubung' : '0/1 Terhubung',
      rewardPerk: 'Akses sistem peta digital GIS jamaah ABDICity'
    },
    {
      id: 'badge-jamaah-2',
      title: 'Sensus Jamaah & Dhuafa',
      pillar: 'Berjamaah',
      tier: 'Perak',
      icon: 'HeartHandshake',
      description: 'Menuntaskan pemetaan profil mustahik berbasis barcode atau program konsumsi sedekah berkah.',
      requirement: 'Menyelesaikan minimal 1 inisiatif pilar Berjamaah yang memberdayakan masyarakat rentan.',
      unlocked: completedJamaah.length >= 1,
      unlockedAt: completedJamaah[0]?.lastUpdated || (completedJamaah.length >= 1 ? '2026-08-16' : undefined),
      currentProgress: completedJamaah.length,
      maxProgress: 1,
      progressLabel: `${completedJamaah.length}/1 Program Terlaksana`,
      rewardPerk: 'Prioritas alokasi dana program sosial BAZNAS & DKM'
    },
    {
      id: 'badge-jamaah-3',
      title: 'Pilar Solidaritas Umat',
      pillar: 'Berjamaah',
      tier: 'Emas',
      icon: 'Trophy',
      description: 'Mendirikan program gotong royong permanen (Dapur Berkah / Posko Sehat) dengan jangkauan ratusan KK.',
      requirement: 'Menyelesaikan ≥2 inisiatif Berjamaah atau mencakup sensus skala aglomerasi.',
      unlocked: completedJamaah.length >= 2 || (completedJamaah.length >= 1 && (candidate.dominantPillar === 'Berjamaah' || fitScore >= 92)),
      unlockedAt: completedJamaah.length >= 1 ? '2026-08-18' : undefined,
      currentProgress: Math.min(2, completedJamaah.length + (candidate.dominantPillar === 'Berjamaah' ? 1 : 0)),
      maxProgress: 2,
      progressLabel: `${Math.min(2, completedJamaah.length)}/2 Ekosistem Terbentuk`,
      rewardPerk: 'Pin Kehormatan Penggerak Ukhuwah Nasional'
    },

    // ----------------------------------------------------
    // PILAR BERMUAMALAH
    // ----------------------------------------------------
    {
      id: 'badge-muamalah-1',
      title: 'Sahabat UMKM Halal',
      pillar: 'Bermuamalah',
      tier: 'Perunggu',
      icon: 'Store',
      description: 'Mendampingi pelaku usaha kecil jamaah memahami standar sertifikasi halal & transaksi syariah.',
      requirement: 'Menginisiasi pendampingan kurasi halal atau digitalisasi POS kasir syariah.',
      unlocked: muamalahInits.length > 0 || candidate.dominantPillar === 'Bermuamalah' || candidate.preferredPillars?.includes('Bermuamalah'),
      unlockedAt: '2026-08-02',
      currentProgress: muamalahInits.length > 0 ? 1 : 0,
      maxProgress: 1,
      progressLabel: muamalahInits.length > 0 ? '1/1 Binaan Aktif' : '0/1 Binaan',
      rewardPerk: 'Akses cepat pendaftaran pendamping PPH BPJPH'
    },
    {
      id: 'badge-muamalah-2',
      title: 'Inkubator Bisnis Berkah',
      pillar: 'Bermuamalah',
      tier: 'Perak',
      icon: 'TrendingUp',
      description: 'Membimbing sentra kuliner halal masjid mencapai kenaikan omzet dan sertifikasi halal resmi 100%.',
      requirement: 'Menyelesaikan minimal 1 inisiatif pilar Bermuamalah berstatus Selesai Kaffah.',
      unlocked: completedMuamalah.length >= 1,
      unlockedAt: completedMuamalah[0]?.lastUpdated || (completedMuamalah.length >= 1 ? '2026-08-16' : undefined),
      currentProgress: completedMuamalah.length,
      maxProgress: 1,
      progressLabel: `${completedMuamalah.length}/1 Sentra Mandiri`,
      rewardPerk: 'Fasilitas kuota modal bergulir Qardhul Hasan tambahan'
    },
    {
      id: 'badge-muamalah-3',
      title: 'Ksatria Qardhul Hasan',
      pillar: 'Bermuamalah',
      tier: 'Emas',
      icon: 'Zap',
      description: 'Menyalurkan pembiayaan modal usaha bergulir tanpa bunga dengan pengembalian tepat waktu 100%.',
      requirement: 'Menyelesaikan ≥2 inisiatif Bermuamalah atau menyalurkan dana bergulir bebas riba.',
      unlocked: completedMuamalah.length >= 2 || (completedMuamalah.length >= 1 && fitScore >= 95),
      unlockedAt: completedMuamalah.length >= 1 ? '2026-08-19' : undefined,
      currentProgress: Math.min(2, completedMuamalah.length + (fitScore >= 95 && completedMuamalah.length >= 1 ? 1 : 0)),
      maxProgress: 2,
      progressLabel: `${Math.min(2, completedMuamalah.length)}/2 Skema Berjalan`,
      rewardPerk: 'Hak kurator investasi mikro syariah ABDICity'
    },

    // ----------------------------------------------------
    // EKOSISTEM KAFFAH & LEADERSHIP
    // ----------------------------------------------------
    {
      id: 'badge-kaffah-1',
      title: 'Fasilitator 4B Seimbang',
      pillar: 'Ekosistem Kaffah',
      tier: 'Perak',
      icon: 'Scale',
      description: 'Menunjukkan kemampuan multitalenta dengan mengawal program di minimal 3 pilar yang berbeda.',
      requirement: 'Memiliki inisiatif aktif/selesai di sekurang-kurangnya 3 dari 4 pilar (Berdakwah, Bersyariah, Berjamaah, Bermuamalah).',
      unlocked: activePillarsSet.size >= 3,
      unlockedAt: activePillarsSet.size >= 3 ? '2026-08-12' : undefined,
      currentProgress: Math.min(3, activePillarsSet.size),
      maxProgress: 3,
      progressLabel: `${Math.min(3, activePillarsSet.size)}/3 Pilar Tercover`,
      rewardPerk: 'Lencana Lintas Pilar di Direktori Nasional'
    },
    {
      id: 'badge-kaffah-2',
      title: 'Triple Kaffah Finisher',
      pillar: 'Ekosistem Kaffah',
      tier: 'Emas',
      icon: 'Flame',
      description: 'Menuntaskan 3 program inisiatif secara paripurna (100% milestone selesai) tepat waktu.',
      requirement: 'Menyelesaikan ≥3 inisiatif dengan status Selesai Kaffah.',
      unlocked: completedInits.length >= 3,
      unlockedAt: completedInits.length >= 3 ? '2026-08-19' : undefined,
      currentProgress: Math.min(3, completedInits.length),
      maxProgress: 3,
      progressLabel: `${completedInits.length}/3 Inisiatif Kaffah`,
      rewardPerk: 'Trophy Digital & Rekomendasi Promosi Koordinator Wilayah'
    },
    {
      id: 'badge-kaffah-3',
      title: 'Master Kaffah Coach',
      pillar: 'Ekosistem Kaffah',
      tier: 'Kaffah Master',
      icon: 'Crown',
      description: 'Gelar kehormatan tertinggi bagi fasilitator dengan skor kesesuaian AI ≥95 dan rekam jejak eksekusi sempurna.',
      requirement: 'Skor asesmen ≥95 dan menuntaskan minimal 2 inisiatif berstatus Selesai Kaffah.',
      unlocked: fitScore >= 95 && completedInits.length >= 2,
      unlockedAt: fitScore >= 95 && completedInits.length >= 2 ? '2026-08-18' : undefined,
      currentProgress: fitScore >= 95 && completedInits.length >= 2 ? 2 : (completedInits.length >= 2 ? 1 : 0),
      maxProgress: 2,
      progressLabel: fitScore >= 95 && completedInits.length >= 2 ? 'Master Level' : (completedInits.length >= 2 ? '1/2 Syarat (Skor <95)' : `${completedInits.length}/2 Inisiatif`),
      rewardPerk: 'Sertifikasi Kehormatan Master Facilitator & Mentor Utama'
    }
  ];

  const totalBadgesCount = badges.length;
  const unlockedBadgesCount = badges.filter(b => b.unlocked).length;
  const completionRate = Math.round((unlockedBadgesCount / totalBadgesCount) * 100);

  // Highest badge tier unlocked
  let highestBadgeTier: FacilitatorAchievementSummary['highestBadgeTier'] = 'Perunggu';
  if (badges.some(b => b.unlocked && b.tier === 'Kaffah Master')) {
    highestBadgeTier = 'Kaffah Master';
  } else if (badges.some(b => b.unlocked && b.tier === 'Emas')) {
    highestBadgeTier = 'Emas';
  } else if (badges.some(b => b.unlocked && b.tier === 'Perak')) {
    highestBadgeTier = 'Perak';
  }

  // Pillar summaries
  const getPillarSummary = (cat: FacilitatorBadge['pillar']) => {
    const list = badges.filter(b => b.pillar === cat);
    const unl = list.filter(b => b.unlocked).length;
    return {
      unlocked: unl,
      total: list.length,
      progressPercentage: Math.round((unl / list.length) * 100)
    };
  };

  return {
    totalBadgesCount,
    unlockedBadgesCount,
    completionRate,
    highestBadgeTier,
    badges,
    pillarMilestoneSummary: {
      Berdakwah: getPillarSummary('Berdakwah'),
      Bersyariah: getPillarSummary('Bersyariah'),
      Berjamaah: getPillarSummary('Berjamaah'),
      Bermuamalah: getPillarSummary('Bermuamalah'),
      'Ekosistem Kaffah': getPillarSummary('Ekosistem Kaffah')
    }
  };
}
