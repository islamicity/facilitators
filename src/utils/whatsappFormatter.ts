import {
  CandidateApplication,
  FacilitatorInitiative,
  FacilitatorBadge
} from '../types';
import { calculateFacilitatorAchievements } from './achievementEngine';

export type WhatsAppAudienceType = 'dkm' | 'mitra' | 'board' | 'jamaah';

export interface WhatsAppFormatOptions {
  audienceType: WhatsAppAudienceType;
  recipientName?: string;
  customNote?: string;
  includeBadges: boolean;
  includeMilestones: boolean;
  includeImpactKPIs: boolean;
  includeContactInfo: boolean;
  selectedInitiativeId?: string; // If sharing a single initiative
}

export function formatWhatsAppMessage(
  candidate: CandidateApplication,
  initiatives: FacilitatorInitiative[],
  options: WhatsAppFormatOptions
): string {
  const achievements = calculateFacilitatorAchievements(candidate, initiatives);
  const candInits = initiatives.filter(
    i => i.facilitatorId === candidate.id || i.facilitatorName.toLowerCase().includes(candidate.fullName.toLowerCase().split(' ')[0])
  );

  const completedInits = candInits.filter(i => i.status === 'Selesai Kaffah');
  const ongoingInits = candInits.filter(i => i.status === 'Sedang Berjalan');
  const reviewInits = candInits.filter(i => i.status === 'Menunggu Verifikasi');
  const unlockedBadges = achievements.badges.filter(b => b.unlocked);

  const totalProgress = candInits.length > 0
    ? Math.round(candInits.reduce((acc, curr) => acc + curr.progressPercentage, 0) / candInits.length)
    : 0;

  // If a single initiative is selected to share
  if (options.selectedInitiativeId) {
    const init = candInits.find(i => i.id === options.selectedInitiativeId) || initiatives.find(i => i.id === options.selectedInitiativeId);
    if (init) {
      return generateSingleInitiativeWhatsApp(candidate, init, options);
    }
  }

  // --- Multi-Initiative / Overall Facilitator Report Generation ---
  let lines: string[] = [];

  // 1. Header & Islamic Greeting based on Audience
  if (options.audienceType === 'dkm') {
    lines.push(`*LAPORAN PROGRES & INISIATIF 4B MASJID BINAAN*`);
    lines.push(`_Program Penguatan Ekosistem Masjid Kaffah ABDICity_`);
    lines.push(``);
    lines.push(`Assalamu'alaikum Warahmatullahi Wabarakatuh.`);
    if (options.recipientName) {
      lines.push(`Yth. *${options.recipientName}* (Pengurus DKM / Takmir Masjid)`);
    } else {
      lines.push(`Yth. Pengurus DKM & Takmir *${candidate.targetMasjid || 'Masjid Binaan'}*`);
    }
    lines.push(``);
    lines.push(`Semoga Bapak/Ibu senantiasa dalam limpahan taufik dan hidayah Allah SWT. Berikut kami sampaikan ringkasan progres pendampingan dan inisiatif ekosistem 4B.`);
  } else if (options.audienceType === 'mitra') {
    lines.push(`*UPDATE KOLABORASI & PEMBERDAYAAN UMKM BINAAN*`);
    lines.push(`_Sinergi Muamalah Syariah & Inkubasi Bisnis Berkah_`);
    lines.push(``);
    lines.push(`Assalamu'alaikum Warahmatullahi Wabarakatuh.`);
    if (options.recipientName) {
      lines.push(`Yth. Sahabat Mitra *${options.recipientName}*`);
    } else {
      lines.push(`Yth. Sahabat Komunitas & Pelaku Usaha UMKM Binaan`);
    }
    lines.push(``);
    lines.push(`Alhamdulillah, kami bagikan rekap kemajuan inisiatif dan pendampingan muamalah syariah yang sedang berjalan bersama.`);
  } else if (options.audienceType === 'board') {
    lines.push(`*EXECUTIVE SUMMARY: PROGRES FASILITATOR WILAYAH*`);
    lines.push(`_Direktorat Pembinaan & Penempatan Kader ABDICity_`);
    lines.push(``);
    lines.push(`Yth. *Dewan Pembina & Koordinator Wilayah*`);
    lines.push(`Wilayah Penempatan: *${candidate.assignedRegion || candidate.city || 'Jawa Barat'}*`);
    lines.push(``);
    lines.push(`Melaporkan rekapitulasi kinerja inisiatif, status milestone 4B, dan capaian lencana fasilitator lapangan.`);
  } else {
    // Jamaah
    lines.push(`*KABAR BAIK PROGRAM MASJID & JAMAAH KAFFAH*`);
    lines.push(`_Sinergi 4B: Berdakwah, Bersyariah, Berjamaah, Bermuamalah_`);
    lines.push(``);
    lines.push(`Assalamu'alaikum Warahmatullahi Wabarakatuh.`);
    lines.push(`Salam silaturahim kepada seluruh jamaah dan keluarga besar *${candidate.targetMasjid || 'Masjid Binaan'}*.`);
  }

  lines.push(``);
  lines.push(`━━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`👤 *PROFIL FASILITATOR LAPANGAN*`);
  lines.push(`• *Nama:* ${candidate.fullName}`);
  lines.push(`• *Masjid Utama:* ${candidate.targetMasjid}`);
  lines.push(`• *Wilayah:* ${candidate.district}, ${candidate.city}`);
  lines.push(`• *Pilar Utama:* ${candidate.dominantPillar || 'Ekosistem Kaffah 4B'}`);
  lines.push(`• *Tingkat Akreditasi:* Tier ${achievements.highestBadgeTier}`);
  lines.push(`━━━━━━━━━━━━━━━━━━━━━`);

  // 2. Custom Note if provided
  if (options.customNote && options.customNote.trim() !== '') {
    lines.push(``);
    lines.push(`📝 *CATATAN PENGANTAR KHUSUS:*`);
    lines.push(`_${options.customNote.trim()}_`);
    lines.push(``);
  }

  // 3. Impact & Progress Overview
  if (options.includeImpactKPIs) {
    lines.push(``);
    lines.push(`📊 *RINGKASAN KINERJA INISIATIF 4B:*`);
    lines.push(`• Total Program: *${candInits.length} Inisiatif*`);
    lines.push(`• Selesai Kaffah: *${completedInits.length} Program* ✅`);
    lines.push(`• Sedang Berjalan: *${ongoingInits.length} Program* ⏳`);
    if (reviewInits.length > 0) {
      lines.push(`• Menunggu Verifikasi DKM: *${reviewInits.length} Program* 📋`);
    }
    lines.push(`• Rata-rata Tuntas: *${totalProgress}%*`);
    lines.push(``);
    lines.push(`*Progres Capaian Pilar 4B:*`);
    const pSum = achievements.pillarMilestoneSummary;
    lines.push(`  1️⃣ *Berdakwah:* ${pSum.Berdakwah.unlocked}/${pSum.Berdakwah.total} Lencana (${pSum.Berdakwah.progressPercentage}%)`);
    lines.push(`  2️⃣ *Bersyariah:* ${pSum.Bersyariah.unlocked}/${pSum.Bersyariah.total} Lencana (${pSum.Bersyariah.progressPercentage}%)`);
    lines.push(`  3️⃣ *Berjamaah:* ${pSum.Berjamaah.unlocked}/${pSum.Berjamaah.total} Lencana (${pSum.Berjamaah.progressPercentage}%)`);
    lines.push(`  4️⃣ *Bermuamalah:* ${pSum.Bermuamalah.unlocked}/${pSum.Bermuamalah.total} Lencana (${pSum.Bermuamalah.progressPercentage}%)`);
  }

  // 4. Achievement Badges Milestone
  if (options.includeBadges && unlockedBadges.length > 0) {
    lines.push(``);
    lines.push(`━━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`🏆 *LENCANA & MILESTONE YANG DIRAIH:*`);
    lines.push(`_Total: ${unlockedBadges.length} Lencana Kompetensi Terbuka_`);
    lines.push(``);
    unlockedBadges.forEach((b, idx) => {
      const tierBadge = b.tier === 'Kaffah Master' ? '👑' : b.tier === 'Emas' ? '🥇' : b.tier === 'Perak' ? '🥈' : '🥉';
      lines.push(`${idx + 1}. ${tierBadge} *${b.title}* [${b.pillar} - ${b.tier}]`);
      lines.push(`   └ _${b.description}_`);
    });
  }

  // 5. Initiatives List
  lines.push(``);
  lines.push(`━━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`📋 *DAFTAR INISIATIF & STATUS LAPANGAN:*`);
  lines.push(``);

  if (candInits.length === 0) {
    lines.push(`_Belum ada inisiatif yang terdaftar saat ini._`);
  } else {
    candInits.forEach((init, idx) => {
      const statusEmoji = init.status === 'Selesai Kaffah' ? '✅' : init.status === 'Sedang Berjalan' ? '⏳' : '📋';
      lines.push(`*${idx + 1}. ${init.title}*`);
      lines.push(`   • Pilar: *${init.pillar}* | Sasaran: *${init.targetEntity}*`);
      lines.push(`   • Status: ${statusEmoji} *${init.status}* (${init.progressPercentage}%)`);
      lines.push(`   • Target Selesai: ${init.targetCompletionDate}`);
      if (init.impactMetric && init.impactMetric.label && init.impactMetric.value) {
        lines.push(`   • Target Dampak: *${init.impactMetric.value}* (${init.impactMetric.label})`);
      }

      // Milestones checklist if enabled
      if (options.includeMilestones && init.milestones && init.milestones.length > 0) {
        lines.push(`   • _Tahapan Aksi:_`);
        init.milestones.forEach(m => {
          lines.push(`     ${m.completed ? '  ☑' : '  ☐'} ${m.label}`);
        });
      }

      if (init.notes) {
        lines.push(`   • _Catatan Lapangan:_ "${init.notes}"`);
      }
      lines.push(``);
    });
  }

  // 6. Action Closing & Contact Information
  lines.push(`━━━━━━━━━━━━━━━━━━━━━`);
  if (options.audienceType === 'dkm') {
    lines.push(`🤝 *SINERGI & TINDAK LANJUT BERSAMA DKM:*`);
    lines.push(`Mohon arahan dan masukan dari Bapak/Ibu Dewan Kemakmuran Masjid untuk agenda inisiatif pekan ini. Kami siap berkunjung dan berdiskusi langsung di sekretariat DKM.`);
  } else if (options.audienceType === 'mitra') {
    lines.push(`🌟 *KONSULTASI & PENDAMPINGAN USAHA:*`);
    lines.push(`Bagi pelaku UMKM jamaah yang membutuhkan kurasi halal, sertifikasi, atau permodalan Qardhul Hasan, silakan berkoordinasi langsung dengan fasilitator.`);
  } else {
    lines.push(`Jazakumullah Khairan Katsiran atas amanah dan kolaborasinya.`);
  }

  if (options.includeContactInfo) {
    lines.push(``);
    lines.push(`📞 *KONTAK KOORDINATOR LAPANGAN:*`);
    lines.push(`• *Fasilitator:* ${candidate.fullName}`);
    if (candidate.phone) lines.push(`• *WhatsApp:* https://wa.me/${formatCleanPhoneNumber(candidate.phone)}`);
    if (candidate.email) lines.push(`• *Email:* ${candidate.email}`);
    lines.push(`• *Platform:* Ekosistem Masjid ABDICity (https://ai.studio/build)`);
  }

  lines.push(``);
  lines.push(`_Wassalamu'alaikum Warahmatullahi Wabarakatuh._`);

  return lines.join('\n');
}

/**
 * Generate a concise WhatsApp message for a single specific initiative
 */
export function generateSingleInitiativeWhatsApp(
  candidate: CandidateApplication,
  init: FacilitatorInitiative,
  options: WhatsAppFormatOptions
): string {
  const statusEmoji = init.status === 'Selesai Kaffah' ? '✅' : init.status === 'Sedang Berjalan' ? '⏳' : '📋';
  let lines: string[] = [];

  lines.push(`*UPDATE INISIATIF: ${init.title.toUpperCase()}*`);
  lines.push(`_Pilar: ${init.pillar} | Ekosistem Masjid ABDICity_`);
  lines.push(``);
  lines.push(`Assalamu'alaikum Warahmatullahi Wabarakatuh.`);
  if (options.recipientName) {
    lines.push(`Yth. *${options.recipientName}*,`);
  } else {
    lines.push(`Yth. Pengurus & Mitra Terkait,`);
  }
  lines.push(``);
  lines.push(`Berikut update pelaksanaan program aksi lapangan:`);
  lines.push(``);
  lines.push(`📌 *Rincian Inisiatif:*`);
  lines.push(`• *Nama Program:* ${init.title}`);
  lines.push(`• *Pilar 4B:* ${init.pillar}`);
  lines.push(`• *Sasaran Wilayah/Entitas:* ${init.targetEntity}`);
  lines.push(`• *Status Kemajuan:* ${statusEmoji} *${init.status}* (${init.progressPercentage}%)`);
  lines.push(`• *Prioritas:* ${init.priority}`);
  lines.push(`• *Jadwal:* ${init.startDate} s.d. ${init.targetCompletionDate}`);

  if (init.impactMetric && init.impactMetric.label && init.impactMetric.value) {
    lines.push(`• *Target Capaian Dampak:* *${init.impactMetric.value}* (${init.impactMetric.label})`);
  }

  if (options.customNote && options.customNote.trim() !== '') {
    lines.push(``);
    lines.push(`📝 *Catatan Tambahan:*`);
    lines.push(`_${options.customNote.trim()}_`);
  }

  if (init.notes) {
    lines.push(``);
    lines.push(`📋 *Catatan Pelaksanaan Lapangan:*`);
    lines.push(`"${init.notes}"`);
  }

  if (options.includeMilestones && init.milestones && init.milestones.length > 0) {
    lines.push(``);
    lines.push(`🎯 *Tahapan Aksi Lapangan:*`);
    init.milestones.forEach(m => {
      lines.push(`${m.completed ? '  ☑' : '  ☐'} ${m.label} ${m.dueDate ? `(Target: ${m.dueDate})` : ''}`);
    });
  }

  // Comments / Recent Feedback if any
  if (init.comments && init.comments.length > 0) {
    const pinned = init.comments.filter(c => c.pinned);
    if (pinned.length > 0) {
      lines.push(``);
      lines.push(`💬 *Arahan Penting Lapangan:*`);
      pinned.forEach(p => {
        lines.push(`• _${p.authorName} (${p.authorRole}):_ "${p.content}"`);
      });
    }
  }

  lines.push(``);
  lines.push(`━━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`👤 *Fasilitator Penanggung Jawab:*`);
  lines.push(`• *Nama:* ${candidate.fullName}`);
  lines.push(`• *Masjid Binaan:* ${candidate.targetMasjid}`);
  if (candidate.phone && options.includeContactInfo) {
    lines.push(`• *Kontak WA:* https://wa.me/${formatCleanPhoneNumber(candidate.phone)}`);
  }
  lines.push(``);
  lines.push(`Mohon doa dan dukungannya untuk kelancaran program keumatan ini.`);
  lines.push(`_Wassalamu'alaikum Warahmatullahi Wabarakatuh._`);

  return lines.join('\n');
}

/**
 * Format phone number into clean WhatsApp international format (e.g. 08123456789 -> 628123456789)
 */
export function formatCleanPhoneNumber(rawNumber: string): string {
  let cleaned = rawNumber.replace(/\D/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1);
  } else if (!cleaned.startsWith('62') && cleaned.length > 0) {
    cleaned = '62' + cleaned;
  }
  return cleaned;
}

/**
 * Generate direct WhatsApp URL
 */
export function createWhatsAppShareLink(phone: string | undefined, message: string): string {
  const encodedText = encodeURIComponent(message);
  if (phone && phone.trim() !== '') {
    const cleanPhone = formatCleanPhoneNumber(phone);
    return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
  }
  return `https://api.whatsapp.com/send?text=${encodedText}`;
}
