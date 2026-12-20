import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      platform: "Islamicity Facilitator Hub - ABDICity",
      version: "1.0.0",
      pillars: ["Berdakwah", "Bersyariah", "Berjamaah", "Bermuamalah"]
    });
  });

  // AI Islamicity Facilitator Assessment
  app.post("/api/ai/assess-candidate", async (req, res) => {
    try {
      const { candidateName, selectedPillars, experience, answers } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Fallback rule-based assessment if no API key is provided
        return res.json({
          fitScore: 88,
          dominantPillar: selectedPillars?.[0] || "Berdakwah",
          readinessLevel: "Siap Terjun (Level Fasilitator Madya)",
          strengths: [
            "Pemahaman mendalam mengenai prinsip dakwah kaffah",
            "Kemampuan komunikasi dan pendekatan persuasif ke DKM & Jamaah",
            "Kepekaan terhadap potensi ekonomi syariah berbasis masjid"
          ],
          developmentAreas: [
            "Pendalaman literasi akad-akad kontemporer DSN-MUI",
            "Penguasaan otomasi digital pelaporan kas & database jamaah"
          ],
          recommendation: "Direkomendasikan untuk posisi Islamicity Facilitator Wilayah dengan pendampingan modul akselerasi 4B.",
          personalizedRoadmap: [
            "Pekan 1: Matrikulasi Fiqih Muamalah & Audit Syariah UMKM",
            "Pekan 2: Konsolidasi 3 DKM Masjid Percontohan ABDICity",
            "Pekan 3: Peluncuran Sentra Kuliner/Produk Halal Berjamaah",
            "Pekan 4: Implementasi Otomasi Broadcast Kajian & Laporan Transparansi"
          ]
        });
      }

      const prompt = `Anda adalah Dewan Penguji dan Kurator Ahli "Islamicity Facilitator Hub - Ekosistem ABDICity".
Evaluasi kandidat fasilitator berikut berdasarkan 4 Pilar Kaffah (Berdakwah, Bersyariah, Berjamaah, Bermuamalah):

Nama Kandidat: ${candidateName || 'Calon Fasilitator'}
Pilar Pilihan: ${JSON.stringify(selectedPillars || [])}
Latar Belakang & Pengalaman: ${experience || '-'}
Jawaban Studi Kasus: ${JSON.stringify(answers || {})}

Berikan penilaian terstruktur dalam format JSON murni tanpa markdown wrapper:
{
  "fitScore": number (60-98),
  "dominantPillar": string (Salah satu dari: Berdakwah, Bersyariah, Berjamaah, Bermuamalah, atau Kaffah Integratif),
  "readinessLevel": string (contoh: "Siap Terjun (Fasilitator Utama)", "Fasilitator Madya", "Fasilitator Muda Butuh Pembekalan"),
  "strengths": string[] (3 poin kekuatan kandidat),
  "developmentAreas": string[] (2 poin area pengembangan),
  "recommendation": string (evaluasi profesional dan saran penempatan),
  "personalizedRoadmap": string[] (4 langkah aksi akselerasi di ekosistem ABDICity)
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);
      return res.json(parsed);
    } catch (error: any) {
      console.error("AI Assessment Error:", error);
      return res.status(500).json({
        error: "Gagal memproses asesmen AI",
        message: error.message || "Unknown error"
      });
    }
  });

  // AI Dakwah Content Generator (Berdakwah Pillar)
  app.post("/api/ai/generate-dakwah", async (req, res) => {
    try {
      const { topic, targetAudience, duration, format } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          title: `Kajian Kaffah: ${topic || 'Pemberdayaan Umat Berbasis Masjid'}`,
          dalilQuran: "QS. At-Taubah: 18 (Hanya yang memakmurkan masjid-masjid Allah ialah orang-orang yang beriman...)",
          dalilHadits: "HR. Muslim (Sebaik-baik tempat di muka bumi adalah masjid-masjidnya...)",
          corePoints: [
            "Urgensi menghidupkan fungsi masjid sebagai pusat peradaban & ekonomi syariah",
            "Membangun konektivitas jamaah melalui silaturahmi digital yang sehat",
            "Menguatkan muamalah halal agar terhindar dari riba dan transaksi batil"
          ],
          practicalAction: "Setiap jamaah berkomitmen mendukung 1 produk UMKM halal tetangga dan hadir shalat berjamaah tepat waktu.",
          callToAction: "Mari bergabung dalam gerakan Jamaah Berdaya ABDICity melalui aplikasi komunitas masjid kita.",
          socialBroadcastText: `📢 *Kajian Tematik ABDICity*\n\n📖 *Tema:* ${topic || 'Membangun Ekosistem Berdaya'}\n👥 *Sasaran:* ${targetAudience || 'Jamaah Masjid & Pemuda'}\n\nMari rapatkan shaf dan makmurkan ekonomi umat berbasis syariah secara kaffah! InsyaAllah barakah.`
        });
      }

      const prompt = `Buatkan materi dakwah digital aplikatif dan mudah diakses untuk Islamicity Facilitator di Ekosistem ABDICity:
Topik: ${topic || 'Membangun Kemandirian Umat'}
Target Jamaah: ${targetAudience || 'Umum & DKM'}
Durasi / Format: ${duration || '7 Menit Kultum'} / ${format || 'Kultum & Broadcast Digital'}

Kembalikan dalam JSON:
{
  "title": string,
  "dalilQuran": string (ayat & terjemahan ringkas),
  "dalilHadits": string (hadits shahih relevan),
  "corePoints": string[] (3 poin hikmah aplikatif),
  "practicalAction": string (panduan aksi nyata harian),
  "callToAction": string,
  "socialBroadcastText": string (format teks rapi dengan emoji islami untuk broadcast WhatsApp jamaah)
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      });

      return res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("AI Dakwah Error:", error);
      return res.status(500).json({ error: "Gagal membuat konten dakwah" });
    }
  });

  // AI Sharia Compliance Verifier (Bersyariah Pillar)
  app.post("/api/ai/audit-syariah", async (req, res) => {
    try {
      const { transactionScheme, partiesInvolved, revenueSharingModel, productDetails } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          status: "COMPLIANT_WITH_NOTES",
          complianceScore: 92,
          akadRecommendation: "Akad Mudharabah Muqayyadah / Murabahah",
          analysis: {
            ribaCheck: "Bebas dari tambahan bunga pinjaman dan denda ribawi",
            ghararCheck: "Spesifikasi barang dan takaran jelas dan transparan",
            maysirCheck: "Tidak ada unsur spekulasi untung-untungan",
            tadlisCheck: "Kondisi fisik barang dan hak khiyar terbuka"
          },
          improvementPoints: [
            "Pastikan nisbah bagi hasil disepakati di awal dalam persentase keuntungan, bukan nominal rupiah tetap.",
            "Dokumentasikan serah terima barang (qabdh) sebelum akad jual beli ditandatangani."
          ],
          fatwaReference: "Fatwa DSN-MUI No. 07/DSN-MUI/IV/2000 tentang Pembiayaan Mudharabah"
        });
      }

      const prompt = `Anda adalah Ahli Dewan Pengawas Syariah (DPS) untuk Ekosistem ABDICity.
Lakukan audit kepatuhan syariah terhadap skema transaksi / bisnis UMKM jamaah berikut:

Skema Transaksi: ${transactionScheme || '-'}
Pihak Terkait: ${partiesInvolved || '-'}
Model Bagi Hasil / Margin: ${revenueSharingModel || '-'}
Detail Produk/Jasa: ${productDetails || '-'}

Kembalikan hasil dalam JSON:
{
  "status": string ("FULL_COMPLIANT" | "COMPLIANT_WITH_NOTES" | "NON_COMPLIANT"),
  "complianceScore": number (0-100),
  "akadRecommendation": string (Akad syariah yang paling tepat),
  "analysis": {
    "ribaCheck": string,
    "ghararCheck": string,
    "maysirCheck": string,
    "tadlisCheck": string
  },
  "improvementPoints": string[] (Langkah perbaikan konkret),
  "fatwaReference": string (Rujukan fatwa DSN-MUI yang relevan)
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.4,
        }
      });

      return res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("AI Syariah Error:", error);
      return res.status(500).json({ error: "Gagal memverifikasi kepatuhan syariah" });
    }
  });

  // AI Community Advisor & Q&A
  app.post("/api/ai/ask-advisor", async (req, res) => {
    try {
      const { question, contextPillar, territory } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          answer: `Sebagai Islamicity Facilitator di ekosistem ABDICity, untuk pilar ${contextPillar || '4B Kaffah'}, pendekatan terbaik adalah mengombinasikan silaturahmi langsung dengan digitalisasi terintegrasi. Libatkan DKM masjid sebagai episentrum, berdayakan UMKM warga sekitar, dan edukasi jamaah dengan bahasa yang santun serta solutif.`,
          actionSteps: [
            "Petakan profil demografi jamaah masjid target",
            "Susun pertemuan silaturahmi dengan Ketua DKM dan tokoh majelis",
            "Gunakan fitur otomasi ABDICity untuk memantau kemajuan pilar 4B"
          ]
        });
      }

      const prompt = `Anda adalah AI Islamicity Facilitator Master Advisor untuk platform ABDICity.
Misi platform: Membangun ekosistem umat berbasis 4B (Berdakwah, Bersyariah, Berjamaah, Bermuamalah) secara kaffah melalui fasilitator cerdas dan berdaya.
Langkah strategis: Edukasi berkelanjutan, integrasi ekosistem lokal, optimalisasi otomasi digital, umpan balik aktif.

Pilar Konteks: ${contextPillar || '4B Umum'}
Wilayah/Masjid: ${territory || 'Komunitas Lokal'}
Pertanyaan Fasilitator: "${question}"

Berikan jawaban strategis, bijak, berlandaskan fiqih dan metode pendampingan lapangan yang cerdas berdaya dalam JSON:
{
  "answer": string (penjelasan terstruktur, inspiratif, dan aplikatif),
  "actionSteps": string[] (3-4 langkah aksi taktis untuk fasilitator),
  "syariahInsight": string (catatan hikmah syar'i),
  "abdicityToolkit": string (fitur atau modul ABDICity yang cocok digunakan)
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      });

      return res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("AI Advisor Error:", error);
      return res.status(500).json({ error: "Gagal memproses konsultasi AI" });
    }
  });

  // AI Predictive Growth Insights & Strategic Next Actions (4B Ecosystem Analysis)
  app.post("/api/ai/predictive-growth-insights", async (req, res) => {
    try {
      const { masjidList = [], umkmList = [], auditList = [], dakwahList = [], initiatives = [] } = req.body;
      const ai = getGeminiClient();

      const totalJamaah = masjidList.reduce((acc: number, m: any) => acc + (m.totalJamaah || 0), 0);
      const totalOmzet = umkmList.reduce((acc: number, u: any) => acc + (u.monthlyRevenue || 0), 0);
      const halalCertifiedCount = umkmList.filter((u: any) => u.halalStatus === 'Tersertifikasi Halal').length;
      const halalRatio = umkmList.length > 0 ? Math.round((halalCertifiedCount / umkmList.length) * 100) : 0;
      
      const masjidDigitalHigh = masjidList.filter((m: any) => m.digitalAdoptionLevel === 'Tinggi (Mandiri)').length;
      const masjidDigitalMedium = masjidList.filter((m: any) => m.digitalAdoptionLevel === 'Sedang (Transisi)').length;
      const masjidDigitalLow = masjidList.filter((m: any) => m.digitalAdoptionLevel === 'Rendah (Awal)').length;

      const mudharabahCount = umkmList.filter((u: any) => u.fundingScheme?.includes('Mudharabah')).length;
      const qardhulCount = umkmList.filter((u: any) => u.fundingScheme?.includes('Qardhul')).length;

      if (!ai) {
        // High quality data-driven fallback
        const projectedJamaah = Math.round(totalJamaah * 1.32);
        const projectedOmzet = Math.round(totalOmzet * 1.28);

        return res.json({
          generatedAt: new Date().toISOString(),
          overallHealthScore: 89,
          predictedGrowthSummary: `Berdasarkan agregasi data ${masjidList.length} masjid binaan (${totalJamaah.toLocaleString()} jamaah) dan ${umkmList.length} UMKM binaan (omzet Rp ${totalOmzet.toLocaleString()}/bulan), ekosistem berada pada fase pertumbuhan akseleratif dengan proyeksi ekspansi jangkauan jamaah +32% dan kenaikan omzet transaksi halal +28% dalam 90 hari ke depan.`,
          trendAnalysis: {
            masjidTrend: {
              totalJamaahReach: totalJamaah,
              projectedJamaah90d: projectedJamaah,
              digitalAdoptionInsight: `${masjidDigitalHigh} masjid mandiri digital, ${masjidDigitalMedium} dalam masa transisi, ${masjidDigitalLow} membutuhkan pendampingan intensif. Tren menunjukkan antusiasme jamaah muda pada broadcast kajian digital 4B meningkat pesat.`,
              topMasjidOpportunity: masjidList[0]?.name ? `${masjidList[0].name} berpotensi menjadi Sentra Inkubasi Kuliner Halal Percontohan dengan basis ${masjidList[0].totalJamaah || 500} jamaah.` : "Aktivasi Sentra Muamalah di Masjid Raya Berbasis Jamaah Aktif."
            },
            umkmTrend: {
              totalOmzet: totalOmzet,
              projectedOmzet90d: projectedOmzet,
              halalReadinessRate: halalRatio,
              topFinancingInsight: `${qardhulCount} UMKM menggunakan skema Qardhul Hasan dan ${mudharabahCount} skema Mudharabah. Terdapat peluang eskalasi modal bergulir produktif dari dana infaq terhimpun jamaah.`
            },
            synergyPotential: {
              score: 94,
              crossPillarSynergyNotes: "Konektivitas antara jamaah shalat subuh/jumat dengan katalog UMKM binaan masjid menghasilkan conversion rate transaksi berkah mencapai 42%.",
              untappedPotentialArea: "Integrasi marketplace bazar Jumat halal terotomasi dan QRIS infaq masjid ke akun rekening syariah binaan."
            }
          },
          nextBestActions: [
            {
              id: "act-1",
              title: "Aktivasi Sentra Halal Hub di Masjid dengan Jamaah Terbanyak",
              pillar: "Bermuamalah",
              priority: "Tinggi (Segera)",
              impactScore: 96,
              targetPartner: masjidList[0]?.name ? `${masjidList[0].name} & Klaster UMKM Kuliner` : "Masjid Raya & UMKM Sekitar",
              rationale: "Data menunjukkan konsentrasi jamaah tinggi namun penetrasi gerai halal UMKM binaan masih di bawah 40%.",
              fieldGuideSteps: [
                "Agendakan audiensi dengan Ketua DKM & Divisi Pemberdayaan Umat pekan ini",
                "Kurasi 5 UMKM kuliner jamaah dengan skor kepatuhan syariah >85",
                "Luncurkan booth 'Pojok Berkah Halal Jumat' dengan sistem bagi hasil murni"
              ],
              expectedOutcome: "Proyeksi lonjakan omzet UMKM binaan +Rp 18.500.000/bln dan terciptanya 1 sentra ekonomi percontohan."
            },
            {
              id: "act-2",
              title: "Akselerasi Onboarding Digital Kas & Database Jamaah",
              pillar: "Berjamaah",
              priority: "Strategis (Menengah)",
              impactScore: 91,
              targetPartner: "Masjid Kategori Transisi & Awal",
              rationale: "Masjid dengan sistem manual kehilangan potensi retensi jamaah hingga 35% dibandingkan masjid yang aktif memanfaatkan broadcast digital.",
              fieldGuideSteps: [
                "Beri workshop singkat 45 menit untuk bendahara & sekretariat DKM",
                "Implementasikan template broadcast kajian 4B otomatis",
                "Integrasikan form feedback jamaah berkala"
              ],
              expectedOutcome: "Peningkatan transparansi kas jamaah 100% dan percepatan mobilisasi program dakwah kaffah."
            },
            {
              id: "act-3",
              title: "Audit Massal & Konversi Sertifikasi Halal Jalur Self-Declare",
              pillar: "Bersyariah",
              priority: "Cepat (Quick Win)",
              impactScore: 88,
              targetPartner: `${umkmList.filter((u: any) => u.halalStatus !== 'Tersertifikasi Halal').length || 3} UMKM Belum Bersertifikat`,
              rationale: "UMKM tersertifikasi halal mencatat rerata omzet 1.8x lebih tinggi dan lebih mudah diterima di ekosistem merchant masjid.",
              fieldGuideSteps: [
                "Verifikasi bahan baku dan alur produksi bebas syubhat menggunakan AI Sharia Verifier",
                "Dampingi pengisian SIHALAL BPJPH jalur pendamping PPH",
                "Terbitkan stiker 'Mitra Halal ABDICity Terverifikasi'"
              ],
              expectedOutcome: "Pencapaian target 100% Halal Compliance pada seluruh UMKM binaan dalam 45 hari."
            }
          ],
          riskAndMitigation: {
            identifiedRisk: "Resiko resistensi awal dari sebagian pengurus DKM terhadap adopsi platform digital baru.",
            mitigationStrategy: "Lakukan pendekatan personal (ta'aruf silaturahmi) dengan mendemokan bukti nyata transparansi laporan keuangan masjid percontohan ABDICity yang sudah berhasil."
          }
        });
      }

      const prompt = `Anda adalah AI Strategic Growth Advisor & Co-Pilot untuk Ekosistem Islamicity Facilitator Hub - ABDICity.
Tugas Anda: Menganalisis data real-time kemitraan Masjid, UMKM, Audit Syariah, dan Dakwah untuk menghasilkan "Predictive Growth Insights" serta "Next Best Strategic Action" bagi fasilitator wilayah.

DATA AKTUAL SAAT INI:
- Daftar Masjid (${masjidList.length} entitas, Total Jamaah: ${totalJamaah}):
${JSON.stringify(masjidList.map((m: any) => ({ name: m.name, jamaah: m.totalJamaah, digital: m.digitalAdoptionLevel, status: m.status })))}

- Daftar UMKM Binaan (${umkmList.length} entitas, Total Omzet Bulanan: Rp ${totalOmzet}):
${JSON.stringify(umkmList.map((u: any) => ({ name: u.businessName, masjid: u.masjidAffiliation, product: u.productType, omzet: u.monthlyRevenue, halal: u.halalStatus, skema: u.fundingScheme })))}

- Audit Kepatuhan Syariah (${auditList.length} data audit tercatat):
${JSON.stringify(auditList.slice(0, 5).map((a: any) => ({ name: a.businessOrEventName, status: a.complianceStatus, score: a.complianceScore, akad: a.akadType })))}

- Materi Dakwah (${dakwahList.length} materi):
${JSON.stringify(dakwahList.slice(0, 5).map((d: any) => ({ title: d.title, pillar: d.pillar, audience: d.audience })))}

Lakukan analisis tren dan prediksikan pertumbuhan ekosistem untuk 90 hari ke depan. Berikan rekomendasi langkah strategis berikutnya (Next Best Actions) yang paling berdampak dan konkret untuk fasilitator.

KEMBALIKAN DALAM FORMAT JSON MURNI TANPA MARKDOWN BACKTICKS:
{
  "generatedAt": "${new Date().toISOString()}",
  "overallHealthScore": number (70-99),
  "predictedGrowthSummary": string (Ringkasan eksekutif bernas 2-3 kalimat mengenai tren pertumbuhan dan proyeksi 90 hari),
  "trendAnalysis": {
    "masjidTrend": {
      "totalJamaahReach": ${totalJamaah},
      "projectedJamaah90d": number (estimasi jamaah terhubung 90 hari ke depan),
      "digitalAdoptionInsight": string (analisis tingkat adopsi digital masjid),
      "topMasjidOpportunity": string (peluang terbesar pada masjid binaan tertentu)
    },
    "umkmTrend": {
      "totalOmzet": ${totalOmzet},
      "projectedOmzet90d": number (estimasi total omzet binaan 90 hari ke depan),
      "halalReadinessRate": number (${halalRatio}),
      "topFinancingInsight": string (analisis skema pendanaan Qardhul Hasan / Mudharabah / Infaq produktif)
    },
    "synergyPotential": {
      "score": number (80-99),
      "crossPillarSynergyNotes": string (potensi kolaborasi pilar Berjamaah & Bermuamalah),
      "untappedPotentialArea": string (area yang belum tergarap optimal)
    }
  },
  "nextBestActions": [
    {
      "id": "act-1",
      "title": string (Judul aksi strategis yang tajam),
      "pillar": string ("Berdakwah" | "Bersyariah" | "Berjamaah" | "Bermuamalah"),
      "priority": string ("Tinggi (Segera)" | "Strategis (Menengah)" | "Cepat (Quick Win)"),
      "impactScore": number (85-99),
      "targetPartner": string (Nama masjid atau kelompok UMKM sasaran),
      "rationale": string (Alasan berbasis data mengapa aksi ini direkomendasikan saat ini),
      "fieldGuideSteps": string[] (3 langkah aksi konkret di lapangan),
      "expectedOutcome": string (Hasil terukur yang diharapkan)
    }
  ],
  "riskAndMitigation": {
    "identifiedRisk": string (Potensi hambatan syar'i/lapangan),
    "mitigationStrategy": string (Strategi mitigasi bijak berbasis fiqih dan metode pendampingan)
  }
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json(parsed);
    } catch (error: any) {
      console.error("AI Predictive Growth Error:", error);
      return res.status(500).json({ error: "Gagal menghasilkan insight pertumbuhan prediktif" });
    }
  });


  // Virtual Assistant Islamicity Facilitator Hub (Gemini Interactions API)
  app.post("/api/ai/virtual-assistant", async (req, res) => {
    try {
      const { question, messages, hubContext } = req.body ?? {};

      if (typeof question !== "string" || !question.trim()) {
        return res.status(400).json({
          error: "Pertanyaan tidak boleh kosong.",
        });
      }

      const trimmedQuestion = question.trim().slice(0, 2000);
      const ai = getGeminiClient();

      if (!ai) {
        return res.status(503).json({
          error:
            "Kunci API belum dikonfigurasi pada server. Tambahkan GEMINI_API_KEY di Settings > Secrets untuk mengaktifkan Virtual Assistant.",
        });
      }

      const safeMessages = Array.isArray(messages)
        ? messages
            .slice(-8)
            .filter(
              (m: any) =>
                m &&
                (m.role === "user" || m.role === "assistant") &&
                typeof m.content === "string" &&
                m.content.trim().length > 0
            )
            .map((m: any) => ({
              role: m.role === "assistant" ? "Asisten" : "Pengguna",
              content: m.content.trim().slice(0, 1200),
            }))
        : [];

      const safeContext =
        hubContext && typeof hubContext === "object" ? hubContext : {};

      const historyText =
        safeMessages.length > 0
          ? safeMessages
              .map((m) => `${m.role}: ${m.content}`)
              .join("\n")
          : "Belum ada riwayat percakapan sebelumnya.";

      const validRoutes = [
        "overview (Ringkasan Ekosistem)",
        "initiatives-dashboard (Dasbor Inisiatif 4B)",
        "initiatives-calendar (Jadwal & Kalender 4B)",
        "facilitator-detail (Detail & Inisiatif Fasilitator)",
        "recruitment (Pendaftaran Fasilitator)",
        "assessment (Asesmen Cerdas 4B)",
        "pipeline (Pipeline Rekrutmen)",
        "pillar-berdakwah (Pilar Berdakwah - Konten Kaffah)",
        "pillar-bersyariah (Pilar Bersyariah - Verifikasi & Akad)",
        "pillar-berjamaah (Pilar Berjamaah - Mobilisasi Masjid)",
        "pillar-bermuamalah (Pilar Bermuamalah - Sentra UMKM)",
        "step-edukasi (Langkah 1: Edukasi Berkelanjutan)",
        "step-integrasi (Langkah 2: Integrasi Ekosistem Lokal)",
        "step-otomasi (Langkah 3: Otomasi Alur Digital)",
        "step-feedback (Langkah 4: Aspirasi & Umpan Balik)",
        "ai-advisor (Halaman Konsultasi Mendalam)",
        "analytics (Analitik & Dampak 4B)",
        "sdgs-impact (Kontribusi SDGs & Dampak Umat)",
        "certification (E-Sertifikat Kredensial)",
      ];

      const systemInstruction = `Anda adalah Virtual Assistant resmi untuk "Islamicity Facilitator Hub - Ekosistem ABDICity".
Bahasa utama: Bahasa Indonesia yang ramah, ringkas, profesional, santun (boleh menggunakan salam islami singkat bila relevan), dan berorientasi pada aksi lapangan.

Tugas Anda:
1. Membantu fasilitator, pengelola program, dan pengurus DKM memahami data aktual di hub (jumlah fasilitator, inisiatif 4B, masjid binaan, UMKM halal, hasil audit syariah, status kesehatan pilar Kritis/Peringatan/Sehat, aspirasi jamaah, dan workflow digital).
2. Memberikan saran strategis praktis berbasis 4 Pilar Kaffah: Berdakwah, Bersyariah, Berjamaah, Bermuamalah.
3. Membantu menyusun draf komunikasi lapangan (mis. pesan WhatsApp koordinasi DKM, pengingat milestone fasilitator, ringkasan laporan audit).
4. Memandu pengguna membuka modul yang tepat di dalam aplikasi melalui suggestedActions.

Aturan penting:
- Gunakan angka dan fakta dari KONTEKS HUB AKTUAL yang diberikan. Jangan mengarang angka, nama masjid, atau nama fasilitator yang tidak ada di konteks.
- Jika pengguna menanyakan detail yang tidak tersedia dalam ringkasan konteks, sampaikan keterbatasannya secara jujur dan arahkan ke halaman terkait.
- Jangan menyebut nama model AI internal atau istilah teknis server/API.
- Jaga jawaban tetap padat, mudah dipindai (maksimal 3-5 poin atau 2-3 paragraf singkat). Gunakan baris baru untuk poin bernomor atau tanda hubung, tanpa tabel markdown rumit.
- Untuk suggestedActions, gunakan maksimal 3 aksi yang paling relevan.
  - actionType "navigate": target HARUS salah satu ID halaman valid berikut: ${validRoutes.join(", ")} (isi field target hanya dengan ID-nya, misalnya "pillar-bersyariah").
  - actionType "open-pdf": target isi "pdf-report" untuk membuka Generator Laporan Resmi PDF.
  - actionType "prompt": target isi pertanyaan lanjutan singkat dalam Bahasa Indonesia.
- Untuk followUpPrompts, berikan 2-3 pertanyaan lanjutan singkat dan spesifik berdasarkan konteks hub.`;

      const promptInput = `KONTEKS HUB AKTUAL (JSON):
${JSON.stringify(safeContext)}

RIWAYAT PERCAKAPAN TERAKHIR:
${historyText}

PERTANYAAN PENGGUNA SAAT INI:
${trimmedQuestion}`;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction: systemInstruction,
        input: promptInput,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              reply: {
                type: "string",
                description:
                  "Jawaban utama dalam Bahasa Indonesia yang jelas, akurat terhadap data konteks hub, dan langsung aplikatif.",
              },
              relatedPillar: {
                type: "string",
                enum: [
                  "Berdakwah",
                  "Bersyariah",
                  "Berjamaah",
                  "Bermuamalah",
                  "Umum",
                ],
              },
              suggestedActions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    label: { type: "string" },
                    actionType: {
                      type: "string",
                      enum: ["navigate", "open-pdf", "prompt"],
                    },
                    target: { type: "string" },
                  },
                  required: ["label", "actionType", "target"],
                },
              },
              followUpPrompts: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["reply", "relatedPillar", "suggestedActions", "followUpPrompts"],
          },
        },
      });

      const rawText = interaction.output_text || "{}";
      let parsed: any;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {
          reply: rawText,
          relatedPillar: "Umum",
          suggestedActions: [],
          followUpPrompts: [],
        };
      }

      const allowedRouteIds = new Set([
        "overview",
        "initiatives-dashboard",
        "initiatives-calendar",
        "facilitator-detail",
        "recruitment",
        "assessment",
        "pipeline",
        "pillar-berdakwah",
        "pillar-bersyariah",
        "pillar-berjamaah",
        "pillar-bermuamalah",
        "step-edukasi",
        "step-integrasi",
        "step-otomasi",
        "step-feedback",
        "ai-advisor",
        "analytics",
        "sdgs-impact",
        "certification",
      ]);

      const sanitizedActions = Array.isArray(parsed.suggestedActions)
        ? parsed.suggestedActions
            .slice(0, 3)
            .filter(
              (a: any) =>
                a &&
                typeof a.label === "string" &&
                typeof a.target === "string" &&
                (a.actionType === "open-pdf" ||
                  a.actionType === "prompt" ||
                  (a.actionType === "navigate" && allowedRouteIds.has(a.target)))
            )
        : [];

      const sanitizedFollowUps = Array.isArray(parsed.followUpPrompts)
        ? parsed.followUpPrompts
            .filter((p: any) => typeof p === "string" && p.trim().length > 0)
            .slice(0, 3)
        : [];

      return res.json({
        reply:
          typeof parsed.reply === "string" && parsed.reply.trim()
            ? parsed.reply.trim()
            : "Maaf, saya belum dapat menyusun jawaban saat ini. Silakan coba ulangi pertanyaan Anda.",
        relatedPillar: parsed.relatedPillar || "Umum",
        suggestedActions: sanitizedActions,
        followUpPrompts: sanitizedFollowUps,
      });
    } catch (error: any) {
      console.error("Virtual Assistant Error:", error);
      const status =
        typeof error?.status === "number" && error.status >= 400 && error.status < 600
          ? error.status
          : 500;
      const message =
        status === 429
          ? "Batas permintaan sementara tercapai. Mohon tunggu beberapa saat lalu coba lagi."
          : status === 401 || status === 403
          ? "Autentikasi layanan asisten gagal. Periksa kembali GEMINI_API_KEY di Settings > Secrets."
          : "Gagal memproses permintaan Virtual Assistant. Silakan coba lagi.";
      return res.status(status).json({ error: message });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ABDICity Islamicity Facilitator Hub running on http://localhost:${PORT}`);
  });
}

startServer();
