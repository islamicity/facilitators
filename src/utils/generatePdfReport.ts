import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { 
  CandidateApplication, 
  MasjidPartner, 
  UmkmBinaan, 
  ShariaAuditItem, 
  DakwahItem, 
  FacilitatorInitiative, 
  Pillar4B 
} from '../types';

export interface PdfReportOptions {
  period?: string;
  recipientAudience?: string;
  pillarFilter?: Pillar4B | 'all';
  includeKpiMatrix?: boolean;
  includeInitiatives?: boolean;
  includePartnersList?: boolean;
  includeSignatureBlock?: boolean;
  customNotes?: string;
}

export function generatePdfReport(
  data: {
    candidates: CandidateApplication[];
    masjidList: MasjidPartner[];
    umkmList: UmkmBinaan[];
    auditList: ShariaAuditItem[];
    dakwahList: DakwahItem[];
    initiatives: FacilitatorInitiative[];
  },
  options: PdfReportOptions = {}
) {
  const {
    period = 'Kuartal III - 2026',
    recipientAudience = 'Dewan Pembina Yayasan & Mitra Strategis',
    pillarFilter = 'all',
    includeKpiMatrix = true,
    includeInitiatives = true,
    includePartnersList = true,
    includeSignatureBlock = true,
    customNotes
  } = options;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let currentY = 14;

  // Primary Theme Colors (ABDICity Theme)
  const primaryGreen: [number, number, number] = [90, 125, 111]; // #5A7D6F
  const darkSlate: [number, number, number] = [44, 51, 51];     // #2C3333
  const softNeutral: [number, number, number] = [247, 245, 238]; // #F7F5EE
  const accentGold: [number, number, number] = [162, 123, 92];   // #A27B5C
  const borderGrey: [number, number, number] = [220, 215, 201];  // #DCD7C9

  // Calculated Metrics
  const totalCandidates = data.candidates.length;
  const certifiedCount = data.candidates.filter(c => c.status === 'Sertifikasi' || c.status === 'Penempatan Wilayah').length;
  const totalJamaah = data.masjidList.reduce((acc, m) => acc + m.totalJamaah, 0);
  const totalOmzet = data.umkmList.reduce((acc, u) => acc + u.monthlyRevenue, 0);
  const totalInitiatives = data.initiatives.length;
  const completedInitiatives = data.initiatives.filter(i => i.status === 'Selesai Kaffah').length;
  const inProgressInitiatives = data.initiatives.filter(i => i.status === 'Sedang Berjalan').length;

  const filterInitiatives = (pillarFilter === 'all')
    ? data.initiatives
    : data.initiatives.filter(i => i.pillar === pillarFilter);

  // ==========================================
  // 1. HEADER & BRANDING
  // ==========================================
  // Header background badge
  doc.setFillColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
  doc.rect(margin, currentY, pageWidth - (margin * 2), 22, 'F');

  // Brand Icon / 4B Logo Box
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin + 3, currentY + 3, 16, 16, 2, 2, 'F');
  doc.setTextColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('4B', margin + 11, currentY + 13.5, { align: 'center' });

  // Main Header Text
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('ABDICity | ISLAMICITY FACILITATOR HUB', margin + 23, currentY + 9);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text('LAPORAN EKSEKUTIF CAPAIAN PILAR 4B & KINERJA FASILITATOR LAPANGAN', margin + 23, currentY + 16);

  currentY += 27;

  // Metadata Sub-Header
  doc.setFillColor(softNeutral[0], softNeutral[1], softNeutral[2]);
  doc.roundedRect(margin, currentY, pageWidth - (margin * 2), 16, 2, 2, 'F');
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.roundedRect(margin, currentY, pageWidth - (margin * 2), 16, 2, 2, 'S');

  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Target Penerima:', margin + 4, currentY + 6);
  doc.setFont('helvetica', 'normal');
  doc.text(recipientAudience, margin + 33, currentY + 6);

  doc.setFont('helvetica', 'bold');
  doc.text('Periode Laporan:', margin + 4, currentY + 12);
  doc.setFont('helvetica', 'normal');
  doc.text(period, margin + 33, currentY + 12);

  const reportDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  doc.setFont('helvetica', 'bold');
  doc.text('Tanggal Terbit:', pageWidth - margin - 58, currentY + 6);
  doc.setFont('helvetica', 'normal');
  doc.text(reportDate, pageWidth - margin - 32, currentY + 6);

  doc.setFont('helvetica', 'bold');
  doc.text('Status Dokumen:', pageWidth - margin - 58, currentY + 12);
  doc.setTextColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
  doc.text('RESMI / TERVERIFIKASI', pageWidth - margin - 32, currentY + 12);

  currentY += 21;

  // ==========================================
  // 2. RINGKASAN EKSEKUTIF (EXECUTIVE SUMMARY)
  // ==========================================
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Ringkasan Eksekutif & Indikator Kunci', margin, currentY);
  currentY += 4;

  const boxWidth = (pageWidth - (margin * 2) - 9) / 4;
  const boxHeight = 16;

  const statBoxes = [
    { label: 'Fasilitator Siap', value: `${certifiedCount} / ${totalCandidates}`, desc: 'Lulus Sertifikasi' },
    { label: 'Masjid Binaan', value: `${data.masjidList.length} Masjid`, desc: `${totalJamaah.toLocaleString('id-ID')} Jamaah` },
    { label: 'UMKM Binaan', value: `${data.umkmList.length} Unit`, desc: `Rp ${(totalOmzet / 1000000).toFixed(1)} Juta/bln` },
    { label: 'Inisiatif 4B', value: `${completedInitiatives + inProgressInitiatives} / ${totalInitiatives}`, desc: `${completedInitiatives} Selesai Kaffah` }
  ];

  statBoxes.forEach((stat, index) => {
    const bx = margin + (index * (boxWidth + 3));
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(bx, currentY, boxWidth, boxHeight, 2, 2, 'F');
    doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
    doc.roundedRect(bx, currentY, boxWidth, boxHeight, 2, 2, 'S');

    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(120, 130, 130);
    doc.text(stat.label.toUpperCase(), bx + 3, currentY + 4.5);

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
    doc.text(stat.value, bx + 3, currentY + 9.5);

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    doc.text(stat.desc, bx + 3, currentY + 13.5);
  });

  currentY += boxHeight + 6;

  // Executive summary brief note
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(70, 80, 80);
  const summaryText = 'Ekosistem ABDICity mengintegrasikan pengkaderan fasilitator terlatih untuk mengawal transformasi 4 Pilar (Berdakwah, Bersyariah, Berjamaah, Bermuamalah) secara mandiri, amanah, dan terukur di masjid mitra serta UMKM binaan.';
  const splitSummary = doc.splitTextToSize(summaryText, pageWidth - (margin * 2));
  doc.text(splitSummary, margin, currentY);
  currentY += (splitSummary.length * 3.5) + 3;

  // ==========================================
  // 3. TARGET CAPAIAN KPI 4 PILAR (GOALS VS ACTUALS)
  // ==========================================
  if (includeKpiMatrix) {
    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('2. Matriks Capaian Target & KPI 4 Pilar (Goals vs Actuals)', margin, currentY);
    currentY += 3;

    const kpiTableRows = [
      ['Berdakwah', 'Target Inisiatif Lapangan', `${data.initiatives.filter(i => i.pillar === 'Berdakwah').length} Program`, '5 Program', `${Math.min(100, Math.round((data.initiatives.filter(i => i.pillar === 'Berdakwah').length / 5) * 100))}%`, 'On Track'],
      ['Berdakwah', 'Modul Fiqih Kaffah Terbit', `${data.dakwahList.length} Modul`, '6 Modul', `${Math.min(100, Math.round((data.dakwahList.length / 6) * 100))}%`, 'Tercapai'],
      ['Berdakwah', 'Jangkauan Jamaah Binaan', '3.850 Jamaah', '5.000 Jamaah', '77%', 'On Track'],
      ['Bersyariah', 'Inisiatif Kepatuhan Syariah', `${data.initiatives.filter(i => i.pillar === 'Bersyariah').length} Program`, '5 Program', `${Math.min(100, Math.round((data.initiatives.filter(i => i.pillar === 'Bersyariah').length / 5) * 100))}%`, 'On Track'],
      ['Bersyariah', 'Skema Audit Akad DSN-MUI', `${data.auditList.length} Akad`, '6 Akad', `${Math.min(100, Math.round((data.auditList.length / 6) * 100))}%`, 'On Track'],
      ['Bersyariah', 'Indeks Bebas Riba & Kaffah', '96.4%', '95.0%', '100%', 'Tercapai'],
      ['Berjamaah', 'Kemitraan Masjid Binaan', `${data.masjidList.length} Masjid`, '6 Masjid', `${Math.min(100, Math.round((data.masjidList.length / 6) * 100))}%`, 'On Track'],
      ['Berjamaah', 'Jamaah Aktif Terintegrasi', `${totalJamaah.toLocaleString('id-ID')} Jamaah`, '10.000 Jamaah', `${Math.min(100, Math.round((totalJamaah / 10000) * 100))}%`, 'On Track'],
      ['Berjamaah', 'Digitalisasi Kas & Broadcast', `${data.masjidList.length} DKM`, '6 DKM', `${Math.min(100, Math.round((data.masjidList.length / 6) * 100))}%`, 'On Track'],
      ['Bermuamalah', 'UMKM Halal Binaan', `${data.umkmList.length} UMKM`, '8 UMKM', `${Math.min(100, Math.round((data.umkmList.length / 8) * 100))}%`, 'On Track'],
      ['Bermuamalah', 'Omzet Agregat UMKM', `Rp ${(totalOmzet / 1000000).toFixed(1)} Jt`, 'Rp 150.0 Jt', `${Math.min(100, Math.round(((totalOmzet / 1000000) / 150) * 100))}%`, 'On Track'],
      ['Bermuamalah', 'Penyaluran Qardhul Hasan', 'Rp 38.5 Jt', 'Rp 50.0 Jt', '77%', 'On Track']
    ];

    autoTable(doc, {
      startY: currentY,
      head: [['Pilar 4B', 'Indikator Kinerja Utama (KPI)', 'Realisasi Aktual', 'Target Rencana', 'Rasio Capaian', 'Status']],
      body: kpiTableRows,
      margin: { left: margin, right: margin },
      theme: 'grid',
      headStyles: {
        fillColor: primaryGreen,
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: 'bold',
        halign: 'center'
      },
      styles: {
        fontSize: 7,
        cellPadding: 1.5,
        textColor: darkSlate,
        lineColor: borderGrey,
        lineWidth: 0.1
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 24 },
        1: { cellWidth: 54 },
        2: { halign: 'center', cellWidth: 26 },
        3: { halign: 'center', cellWidth: 26 },
        4: { halign: 'center', fontStyle: 'bold', cellWidth: 24 },
        5: { halign: 'center', cellWidth: 26 }
      },
      alternateRowStyles: {
        fillColor: [252, 251, 248]
      }
    });

    currentY = (doc as any).lastAutoTable.finalY + 7;
  }

  // ==========================================
  // 4. DAFTAR INISIATIF PROGRAM PRIORITAS
  // ==========================================
  if (includeInitiatives) {
    // Check if we need a new page
    if (currentY > pageHeight - 60) {
      doc.addPage();
      currentY = margin;
    }

    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Daftar Inisiatif Program Kerja Prioritas', margin, currentY);
    currentY += 3;

    const initiativeRows = filterInitiatives.map((init, i) => [
      `${i + 1}`,
      init.pillar,
      init.title,
      init.targetEntity,
      init.facilitatorName,
      `${init.progressPercentage}%`,
      init.status,
      init.targetCompletionDate
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [['No', 'Pilar', 'Judul Inisiatif', 'Target Entitas/Mitra', 'Fasilitator PIC', 'Progres', 'Status', 'Tenggat']],
      body: initiativeRows,
      margin: { left: margin, right: margin },
      theme: 'grid',
      headStyles: {
        fillColor: [63, 78, 79], // #3F4E4F
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: 'bold',
        halign: 'center'
      },
      styles: {
        fontSize: 6.8,
        cellPadding: 1.6,
        textColor: darkSlate,
        lineColor: borderGrey,
        lineWidth: 0.1
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 8 },
        1: { fontStyle: 'bold', cellWidth: 20 },
        2: { cellWidth: 44 },
        3: { cellWidth: 32 },
        4: { cellWidth: 28 },
        5: { halign: 'center', fontStyle: 'bold', cellWidth: 14 },
        6: { halign: 'center', cellWidth: 20 },
        7: { halign: 'center', cellWidth: 16 }
      },
      alternateRowStyles: {
        fillColor: [252, 251, 248]
      }
    });

    currentY = (doc as any).lastAutoTable.finalY + 7;
  }

  // ==========================================
  // 5. DAFTAR KEMITRAAN MASJID & UMKM BINAAN
  // ==========================================
  if (includePartnersList) {
    if (currentY > pageHeight - 55) {
      doc.addPage();
      currentY = margin;
    }

    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('4. Rekapitulasi Mitra Masjid & UMKM Halal', margin, currentY);
    currentY += 3;

    // Split into 2 small side-by-side or stacked tables
    const masjidRows = data.masjidList.map(m => [
      m.name,
      `${m.totalJamaah.toLocaleString()} Jamaah`,
      m.digitalAdoptionLevel.split(' ')[0],
      m.status
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [['Nama Masjid Mitra', 'Total Jamaah', 'Digitalisasi', 'Status']],
      body: masjidRows,
      margin: { left: margin, right: margin },
      theme: 'grid',
      headStyles: {
        fillColor: [143, 125, 107], // #8F7D6B
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: 'bold',
        halign: 'center'
      },
      styles: {
        fontSize: 6.8,
        cellPadding: 1.5,
        textColor: darkSlate,
        lineColor: borderGrey,
        lineWidth: 0.1
      },
      columnStyles: {
        0: { cellWidth: 70, fontStyle: 'bold' },
        1: { cellWidth: 40, halign: 'center' },
        2: { cellWidth: 36, halign: 'center' },
        3: { cellWidth: 36, halign: 'center' }
      }
    });

    currentY = (doc as any).lastAutoTable.finalY + 7;
  }

  // Custom Notes Section (if provided)
  if (customNotes && customNotes.trim().length > 0) {
    if (currentY > pageHeight - 40) {
      doc.addPage();
      currentY = margin;
    }

    doc.setFillColor(softNeutral[0], softNeutral[1], softNeutral[2]);
    doc.roundedRect(margin, currentY, pageWidth - (margin * 2), 16, 2, 2, 'F');
    doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
    doc.roundedRect(margin, currentY, pageWidth - (margin * 2), 16, 2, 2, 'S');

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
    doc.text('CATATAN KHUSUS REVIEW STAKEHOLDER:', margin + 4, currentY + 5);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    const splitNotes = doc.splitTextToSize(customNotes, pageWidth - (margin * 2) - 8);
    doc.text(splitNotes, margin + 4, currentY + 10);

    currentY += 21;
  }

  // ==========================================
  // 6. TANDA TANGAN & PENGESAHAN STAKEHOLDER
  // ==========================================
  if (includeSignatureBlock) {
    if (currentY > pageHeight - 45) {
      doc.addPage();
      currentY = margin;
    }

    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Pengesahan & Verifikasi Stakeholder Laporan', margin, currentY);
    currentY += 4;

    const sigBoxWidth = (pageWidth - (margin * 2) - 8) / 3;
    const sigBoxHeight = 30;

    const signers = [
      { title: 'Koordinator Fasilitator', name: 'Ust. Fatih Ahmad, M.E.Sy', role: 'Lead Islamicity Hub' },
      { title: 'Dewan Pakar Syariah', name: 'Dr. KH. Rachmat Hidayat, Lc', role: 'Pengawas Kepatuhan DSN' },
      { title: 'Dewan Pembina Yayasan', name: 'H. Bambang Sutrisno, MBA', role: 'Perwakilan Stakeholder' }
    ];

    signers.forEach((s, idx) => {
      const sx = margin + (idx * (sigBoxWidth + 4));
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(sx, currentY, sigBoxWidth, sigBoxHeight, 2, 2, 'F');
      doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
      doc.roundedRect(sx, currentY, sigBoxWidth, sigBoxHeight, 2, 2, 'S');

      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(120, 130, 130);
      doc.text(s.title.toUpperCase(), sx + (sigBoxWidth / 2), currentY + 5, { align: 'center' });

      // Signature mock line
      doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
      doc.line(sx + 6, currentY + 22, sx + sigBoxWidth - 6, currentY + 22);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
      doc.text(s.name, sx + (sigBoxWidth / 2), currentY + 25.5, { align: 'center' });

      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
      doc.text(s.role, sx + (sigBoxWidth / 2), currentY + 28.5, { align: 'center' });
    });

    currentY += sigBoxHeight + 6;
  }

  // ==========================================
  // FOOTER ON ALL PAGES
  // ==========================================
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
    doc.line(margin, pageHeight - 9, pageWidth - margin, pageHeight - 9);

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(130, 140, 140);
    doc.text('Dokumen Resmi Ekosistem ABDICity - Rahasia & Terbatas untuk Stakeholder.', margin, pageHeight - 5.5);
    doc.text(`Halaman ${i} dari ${pageCount}`, pageWidth - margin, pageHeight - 5.5, { align: 'right' });
  }

  // Save & Download PDF
  const dateTag = new Date().toISOString().slice(0, 10);
  const safePillar = pillarFilter === 'all' ? '4_Pilar' : pillarFilter;
  const fileName = `Laporan_Eksekutif_ABDICity_${safePillar}_${dateTag}.pdf`;

  doc.save(fileName);
  return fileName;
}
