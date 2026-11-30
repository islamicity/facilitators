import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  BookOpen, 
  ShieldCheck, 
  Building2, 
  Store, 
  HelpCircle, 
  RefreshCw, 
  CheckCircle2, 
  Lightbulb, 
  Wrench,
  Copy,
  Check
} from 'lucide-react';
import { Pillar4B } from '../types';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  pillar?: string;
  actionSteps?: string[];
  syariahInsight?: string;
  abdicityToolkit?: string;
  timestamp: string;
}

interface AiIslamicityAdvisorProps {
  initialQuestion?: string;
  initialPillar?: Pillar4B;
}

export const AiIslamicityAdvisor: React.FC<AiIslamicityAdvisorProps> = ({
  initialQuestion,
  initialPillar
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: 'Assalamu\'alaikum Warahmatullahi Wabarakatuh. Saya adalah AI Islamicity Co-Pilot untuk Ekosistem ABDICity. Saya siap membantu Anda dalam merumuskan strategi dakwah kaffah, audit akad syariah UMKM, konsolidasi DKM masjid, dan aktivasi ekonomi jamaah berbasis pilar 4B.',
      pillar: '4B Kaffah',
      actionSteps: [
        'Pilih topik konsultasi di bawah atau ketik pertanyaan lapangan Anda',
        'Gunakan rekomendasi taktis untuk pendampingan DKM & jamaah',
        'Terapkan toolkit otomasi ABDICity di wilayah binaan Anda'
      ],
      syariahInsight: 'Sebaik-baik manusia adalah yang paling bermanfaat bagi sesamanya (HR. Ahmad).',
      abdicityToolkit: 'Modul Microlearning & Sharia Compliance Verifier',
      timestamp: 'Baru saja'
    }
  ]);

  const [inputQuestion, setInputQuestion] = useState(initialQuestion || '');
  const [selectedPillar, setSelectedPillar] = useState<Pillar4B>(initialPillar || 'Berdakwah');
  const [territory, setTerritory] = useState('Masjid Binaan');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sync if initialQuestion or initialPillar change
  React.useEffect(() => {
    if (initialQuestion) {
      setInputQuestion(initialQuestion);
    }
    if (initialPillar) {
      setSelectedPillar(initialPillar);
    }
  }, [initialQuestion, initialPillar]);


  const presetQueries = [
    {
      title: 'Persuasi Pengurus DKM Senior',
      pillar: 'Berjamaah' as Pillar4B,
      query: 'Bagaimana cara persuasif dan santun mengajak pengurus DKM sepuh beralih ke pembukuan kas & data jamaah digital?'
    },
    {
      title: 'Audit Bagi Hasil Warung Jamaah',
      pillar: 'Bersyariah' as Pillar4B,
      query: 'Bagaimana merancang skema bagi hasil Mudharabah yang adil dan bebas riba untuk warung kuliner jamaah masjid?'
    },
    {
      title: 'Silabus Dakwah Milenial 1 Bulan',
      pillar: 'Berdakwah' as Pillar4B,
      query: 'Buatkan silabus dakwah digital tematik 4B untuk menarik minat pemuda dan remaja masjid selama 4 pekan.'
    },
    {
      title: 'Pasar Berkah Bebas Riba di Masjid',
      pillar: 'Bermuamalah' as Pillar4B,
      query: 'Bagaimana langkah praktis menyelenggarakan Sentra Kuliner & Pasar Berkah Jumat di halaman masjid tanpa sewa mahal?'
    }
  ];

  const handleSendMessage = async (queryText?: string) => {
    const q = queryText || inputQuestion;
    if (!q.trim()) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: q,
      pillar: selectedPillar,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuestion('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/ask-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          contextPillar: selectedPillar,
          territory: territory
        })
      });

      const data = await res.json();
      const aiMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        sender: 'ai',
        text: data.answer || 'Mohon maaf, terjadi kendala saat memproses konsultasi.',
        pillar: selectedPillar,
        actionSteps: data.actionSteps || [],
        syariahInsight: data.syariahInsight || '',
        abdicityToolkit: data.abdicityToolkit || '',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-[#DCD7C9] rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#5A7D6F]/10 border border-[#5A7D6F]/30 flex items-center justify-center text-[#5A7D6F] shadow-xs font-black">
              <Sparkles className="w-6 h-6 text-[#5A7D6F]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#2C3333] tracking-tight">
                  AI Islamicity Co-Pilot & Fiqih Advisor
                </h2>
                <span className="px-2 py-0.5 rounded bg-[#5A7D6F]/10 text-[#385046] text-[10px] font-bold border border-[#5A7D6F]/30">
                  Gemini 3.7 Flash Engine
                </span>
              </div>
              <p className="text-xs text-[#596565] mt-0.5">
                Konsultasi cerdas fiqih muamalah, strategi kepemimpinan jamaah, dan solusi tantangan lapangan fasilitator.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedPillar}
              onChange={e => setSelectedPillar(e.target.value as Pillar4B)}
              className="bg-[#FAF8F2] text-xs text-[#2C3333] px-3.5 py-2 rounded-xl border border-[#DCD7C9] focus:outline-none focus:border-[#5A7D6F]"
            >
              <option value="Berdakwah">Pilar: Berdakwah</option>
              <option value="Bersyariah">Pilar: Bersyariah</option>
              <option value="Berjamaah">Pilar: Berjamaah</option>
              <option value="Bermuamalah">Pilar: Bermuamalah</option>
            </select>
          </div>
        </div>
      </div>

      {/* Preset Quick Prompts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {presetQueries.map((item, idx) => (
          <button
            key={idx}
            onClick={() => {
              setSelectedPillar(item.pillar);
              handleSendMessage(item.query);
            }}
            className="p-3.5 rounded-xl bg-white border border-[#DCD7C9] text-left hover:border-[#5A7D6F] hover:shadow-xs transition-all space-y-1 group cursor-pointer"
          >
            <div className="flex items-center justify-between text-[10px] text-[#5A7D6F] font-bold">
              <span>{item.pillar}</span>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity">Tanyakan ↗</span>
            </div>
            <h4 className="text-xs font-bold text-[#2C3333] group-hover:text-[#5A7D6F] transition-colors">
              {item.title}
            </h4>
            <p className="text-[11px] text-[#596565] line-clamp-2">{item.query}</p>
          </button>
        ))}
      </div>

      {/* Chat Thread Box */}
      <div className="bg-white border border-[#DCD7C9] rounded-2xl p-4 sm:p-6 space-y-4 min-h-[420px] flex flex-col justify-between shadow-xs">
        <div className="space-y-4 overflow-y-auto max-h-[500px] pr-2">
          {messages.map(m => (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${
                m.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.sender === 'ai' && (
                <div className="w-8 h-8 rounded-xl bg-[#5A7D6F]/10 text-[#5A7D6F] border border-[#5A7D6F]/30 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4 text-xs space-y-2.5 shadow-xs ${
                  m.sender === 'user'
                    ? 'bg-[#5A7D6F] text-white rounded-tr-none'
                    : 'bg-[#FAF8F2] border border-[#DCD7C9] text-[#2C3333] rounded-tl-none'
                }`}
              >
                <div className={`flex items-center justify-between gap-2 pb-1.5 text-[10px] border-b ${m.sender === 'user' ? 'border-white/20' : 'border-[#DCD7C9]'}`}>
                  <span className="font-bold opacity-90">
                    {m.sender === 'user' ? 'Islamicity Facilitator' : 'AI Islamicity Advisor'}
                  </span>
                  <span className="opacity-75">{m.timestamp}</span>
                </div>

                <p className="leading-relaxed whitespace-pre-line">{m.text}</p>

                {/* Structured Insights (if AI response) */}
                {m.actionSteps && m.actionSteps.length > 0 && (
                  <div className="bg-white p-3 rounded-xl border border-[#DCD7C9] space-y-1.5">
                    <strong className="text-[#385046] font-bold block text-[11px] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5A7D6F]" /> Langkah Taktis Fasilitator:
                    </strong>
                    {m.actionSteps.map((step, sIdx) => (
                      <p key={sIdx} className="text-[#596565] text-[11px] flex items-start gap-1.5">
                        <span className="text-[#5A7D6F] font-bold">•</span>
                        <span>{step}</span>
                      </p>
                    ))}
                  </div>
                )}

                {m.syariahInsight && (
                  <div className="p-2.5 bg-[#FAF6F2] rounded-xl border border-[#A27B5C]/30 text-[11px] text-[#886447] flex items-start gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-[#A27B5C] shrink-0 mt-0.5" />
                    <span><strong>Hikmah Syar'i:</strong> {m.syariahInsight}</span>
                  </div>
                )}

                {m.abdicityToolkit && (
                  <div className="p-2 bg-white rounded-lg text-[10px] text-[#596565] border border-[#DCD7C9] flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Wrench className="w-3 h-3 text-[#5A7D6F]" /> Toolkit ABDICity: <strong className="text-[#2C3333]">{m.abdicityToolkit}</strong>
                    </span>
                    <button
                      onClick={() => handleCopyText(m.text, m.id)}
                      className="text-[#596565] hover:text-[#2C3333] flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === m.id ? (
                        <>
                          <Check className="w-3 h-3 text-[#5A7D6F]" /> Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Salin Respon
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {m.sender === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-[#FAF8F2] border border-[#DCD7C9] text-[#2C3333] flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#5A7D6F]/10 text-[#5A7D6F] border border-[#5A7D6F]/30 flex items-center justify-center shrink-0 animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-[#FAF8F2] border border-[#DCD7C9] rounded-2xl rounded-tl-none p-3.5 text-xs text-[#596565] flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-[#5A7D6F]" />
                <span>Merumuskan fatwa syariah & langkah taktis 4B bersama Gemini 3.7...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="pt-3 border-t border-[#DCD7C9] flex items-center gap-2">
          <input
            type="text"
            placeholder={`Tanyakan strategi pilar ${selectedPillar} (misal: cara kurasi produk halal UMKM / koordinasi DKM)...`}
            value={inputQuestion}
            onChange={e => setInputQuestion(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            className="flex-1 bg-[#FAF8F2] text-xs text-[#2C3333] px-4 py-3 rounded-xl border border-[#DCD7C9] focus:border-[#5A7D6F] focus:outline-none placeholder-[#7F8D8D]"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={isLoading || !inputQuestion.trim()}
            className="px-5 py-3 rounded-xl bg-[#5A7D6F] hover:bg-[#48665A] text-white font-bold text-xs transition-all disabled:opacity-50 flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> Kirim
          </button>
        </div>
      </div>
    </div>
  );
};
