import React, { useState } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { AnalyticsOverview } from './components/AnalyticsOverview';
import { RecruitmentPortal } from './components/RecruitmentPortal';
import { CommandCenter4B } from './components/CommandCenter4B';
import { CerdasBerdayaEngine } from './components/CerdasBerdayaEngine';
import { AiIslamicityAdvisor } from './components/AiIslamicityAdvisor';
import { CertificationView } from './components/CertificationView';
import { FacilitatorDetailView } from './components/FacilitatorDetailView';
import { InitiativesPillarDashboard } from './components/InitiativesPillarDashboard';
import { InitiativesCalendarView } from './components/InitiativesCalendarView';
import { PdfReportModal } from './components/PdfReportModal';
import { VirtualAssistantHub } from './components/VirtualAssistantHub';
import { SdgsImpactHub } from './components/SdgsImpactHub';
import { 
  CandidateApplication, 
  Pillar4B, 
  DakwahItem, 
  ShariaAuditItem, 
  MasjidPartner, 
  UmkmBinaan, 
  MicrolearningModule, 
  LocalPartnerStrategy, 
  DigitalWorkflow, 
  CommunityFeedbackItem,
  FacilitatorInitiative
} from './types';
import { 
  INITIAL_CANDIDATES, 
  INITIAL_DAKWAH_LIBRARY, 
  INITIAL_SHARIA_AUDITS, 
  INITIAL_MASJID_PARTNERS, 
  INITIAL_UMKM_BINAAN, 
  INITIAL_MICROLEARNING_MODULES, 
  INITIAL_PARTNERSHIP_STRATEGIES, 
  INITIAL_DIGITAL_WORKFLOWS, 
  INITIAL_COMMUNITY_FEEDBACKS,
  INITIAL_FACILITATOR_INITIATIVES
} from './data/initialData';

export default function App() {
  // Main Navigation View
  const [currentView, setCurrentView] = useState<string>('overview');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isGlobalPdfModalOpen, setIsGlobalPdfModalOpen] = useState<boolean>(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);

  // Primary State Data
  const [candidates, setCandidates] = useState<CandidateApplication[]>(INITIAL_CANDIDATES);
  const [initiatives, setInitiatives] = useState<FacilitatorInitiative[]>(INITIAL_FACILITATOR_INITIATIVES);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(INITIAL_CANDIDATES[0]?.id || '');
  const [dakwahList, setDakwahList] = useState<DakwahItem[]>(INITIAL_DAKWAH_LIBRARY);
  const [auditList, setAuditList] = useState<ShariaAuditItem[]>(INITIAL_SHARIA_AUDITS);
  const [masjidList, setMasjidList] = useState<MasjidPartner[]>(INITIAL_MASJID_PARTNERS);
  const [umkmList, setUmkmList] = useState<UmkmBinaan[]>(INITIAL_UMKM_BINAAN);
  const [microlearningList] = useState<MicrolearningModule[]>(INITIAL_MICROLEARNING_MODULES);
  const [partnerships, setPartnerships] = useState<LocalPartnerStrategy[]>(INITIAL_PARTNERSHIP_STRATEGIES);
  const [workflows, setWorkflows] = useState<DigitalWorkflow[]>(INITIAL_DIGITAL_WORKFLOWS);
  const [feedbacks, setFeedbacks] = useState<CommunityFeedbackItem[]>(INITIAL_COMMUNITY_FEEDBACKS);

  // Selected candidate for Certificate View
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateApplication | null>(null);

  // AI Advisor query context
  const [aiAdvisorContext, setAiAdvisorContext] = useState<{ query?: string; pillar?: Pillar4B }>({});

  const handleNavigateToAiAdvisorWithQuery = (query?: string, pillar?: Pillar4B) => {
    setAiAdvisorContext({ query, pillar });
    setCurrentView('ai-advisor');
  };


  // Sub-tabs state
  const [activePillarTab, setActivePillarTab] = useState<Pillar4B>('Berdakwah');

  const handleViewCertificate = (cand: CandidateApplication) => {
    setSelectedCandidate(cand);
    setCurrentView('certification');
  };

  const handleSelectFacilitatorDetail = (cand: CandidateApplication) => {
    setSelectedCandidateId(cand.id);
    setCurrentView('facilitator-detail');
  };

  const handleNavigateToCommandCenter = (pillar: Pillar4B) => {
    setActivePillarTab(pillar);
    setCurrentView(`pillar-${pillar.toLowerCase()}`);
  };

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-[#2C3333] flex flex-col font-sans selection:bg-[#5A7D6F] selection:text-white">
      {/* Top Main Navigation Header */}
      <Header
        activeTab={
          currentView === 'initiatives-dashboard'
            ? 'initiatives-dashboard'
            : currentView === 'sdgs-impact'
            ? 'sdgs-impact'
            : currentView === 'initiatives-calendar'
            ? 'initiatives-calendar'
            : currentView === 'facilitator-detail'
            ? 'facilitator-detail'
            : currentView.startsWith('pillar')
            ? 'command-center'
            : currentView.startsWith('step')
            ? 'accelerator'
            : currentView === 'ai-advisor'
            ? 'ai-advisor'
            : currentView === 'recruitment' || currentView === 'assessment' || currentView === 'pipeline'
            ? 'recruitment'
            : 'overview'
        }
        setActiveTab={tab => {
          if (tab === 'initiatives-dashboard') setCurrentView('initiatives-dashboard');
          else if (tab === 'sdgs-impact') setCurrentView('sdgs-impact');
          else if (tab === 'initiatives-calendar') setCurrentView('initiatives-calendar');
          else if (tab === 'facilitator-detail') setCurrentView('facilitator-detail');
          else if (tab === 'recruitment') setCurrentView('recruitment');
          else if (tab === 'command-center') setCurrentView('pillar-berdakwah');
          else if (tab === 'accelerator') setCurrentView('step-edukasi');
          else if (tab === 'ai-advisor') setCurrentView('ai-advisor');
          else setCurrentView('overview');
        }}
        candidateCount={candidates.length}
        masjidCount={masjidList.length}
        umkmCount={umkmList.length}
        onOpenPdfReport={() => setIsGlobalPdfModalOpen(true)}
        onOpenAssistant={() => setIsAssistantOpen(true)}
      />

      {/* Main Layout Container with Sidebar */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          currentView={currentView}
          setCurrentView={setCurrentView}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* Center Main Stage Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* 1. Overview */}
          {(currentView === 'overview' || currentView === 'analytics') && (
            <AnalyticsOverview
              candidates={candidates}
              masjidList={masjidList}
              umkmList={umkmList}
              auditList={auditList}
              dakwahList={dakwahList}
              initiatives={initiatives}
              setInitiatives={setInitiatives}
              setAuditList={setAuditList}
              onNavigate={setCurrentView}
              onSelectFacilitator={(facId) => {
                setSelectedCandidateId(facId);
                setCurrentView('facilitator-detail');
              }}
            />
          )}

          {/* 2. 4B Initiatives Bar Chart Dashboard */}
          {currentView === 'initiatives-dashboard' && (
            <InitiativesPillarDashboard
              initiatives={initiatives}
              candidates={candidates}
              onNavigateToFacilitatorDetail={(facId) => {
                setSelectedCandidateId(facId);
                setCurrentView('facilitator-detail');
              }}
              onNavigateToCommandCenter={handleNavigateToCommandCenter}
              onNavigateToAiAdvisor={() => setCurrentView('ai-advisor')}
              onNavigateToCalendar={() => setCurrentView('initiatives-calendar')}
              onOpenPdfReport={() => setIsGlobalPdfModalOpen(true)}
            />
          )}

          {/* 3. 4B Initiatives Calendar & Schedule View */}
          {currentView === 'initiatives-calendar' && (
            <InitiativesCalendarView
              initiatives={initiatives}
              candidates={candidates}
              onNavigateToFacilitatorDetail={(facId) => {
                setSelectedCandidateId(facId);
                setCurrentView('facilitator-detail');
              }}
              onNavigateToCommandCenter={handleNavigateToCommandCenter}
            />
          )}

          {/* 4. Facilitator Detail & Initiatives View */}
          {currentView === 'facilitator-detail' && (
            <FacilitatorDetailView
              candidates={candidates}
              selectedCandidateId={selectedCandidateId}
              onSelectCandidate={setSelectedCandidateId}
              initiatives={initiatives}
              setInitiatives={setInitiatives}
              onViewCertificate={handleViewCertificate}
              onNavigate={setCurrentView}
            />
          )}

          {/* 3. Recruitment & Assessment */}
          {(currentView === 'recruitment' || currentView === 'assessment' || currentView === 'pipeline') && (
            <RecruitmentPortal
              candidates={candidates}
              setCandidates={setCandidates}
              onViewCertificate={handleViewCertificate}
              onNavigateToCommandCenter={handleNavigateToCommandCenter}
              onSelectFacilitatorDetail={handleSelectFacilitatorDetail}
            />
          )}

          {/* 3. 4B Command Center */}
          {currentView.startsWith('pillar') && (
            <CommandCenter4B
              activePillarTab={
                currentView === 'pillar-berdakwah'
                  ? 'Berdakwah'
                  : currentView === 'pillar-bersyariah'
                  ? 'Bersyariah'
                  : currentView === 'pillar-berjamaah'
                  ? 'Berjamaah'
                  : 'Bermuamalah'
              }
              setActivePillarTab={p => {
                setActivePillarTab(p);
                setCurrentView(`pillar-${p.toLowerCase()}`);
              }}
              dakwahList={dakwahList}
              setDakwahList={setDakwahList}
              auditList={auditList}
              setAuditList={setAuditList}
              masjidList={masjidList}
              setMasjidList={setMasjidList}
              umkmList={umkmList}
              setUmkmList={setUmkmList}
              initiatives={initiatives}
              setInitiatives={setInitiatives}
              onNavigateToAiAdvisor={handleNavigateToAiAdvisorWithQuery}
            />
          )}

          {/* 4. 4 Langkah Cerdas & Berdaya */}
          {currentView.startsWith('step') && (
            <CerdasBerdayaEngine
              microlearningList={microlearningList}
              partnerships={partnerships}
              setPartnerships={setPartnerships}
              workflows={workflows}
              setWorkflows={setWorkflows}
              feedbacks={feedbacks}
              setFeedbacks={setFeedbacks}
            />
          )}

          {/* 5. AI Islamicity Advisor */}
          {currentView === 'ai-advisor' && (
            <AiIslamicityAdvisor
              initialQuestion={aiAdvisorContext.query}
              initialPillar={aiAdvisorContext.pillar}
            />
          )}


          {/* 6. SDGs Impact Hub */}
          {currentView === 'sdgs-impact' && (
            <SdgsImpactHub
              initiatives={initiatives}
              masjidList={masjidList}
              umkmList={umkmList}
              auditList={auditList}
              onNavigate={setCurrentView}
              onSelectFacilitator={(facId) => {
                setSelectedCandidateId(facId);
                setCurrentView('facilitator-detail');
              }}
            />
          )}

          {/* 7. Certification View */}
          {currentView === 'certification' && (
            <CertificationView
              candidates={candidates}
              selectedCandidate={selectedCandidate}
              onSelectCandidate={setSelectedCandidate}
              initiatives={initiatives}
            />
          )}
        </main>
      </div>

      {/* Global PDF Report Generator Modal */}
      <PdfReportModal
        isOpen={isGlobalPdfModalOpen}
        onClose={() => setIsGlobalPdfModalOpen(false)}
        candidates={candidates}
        masjidList={masjidList}
        umkmList={umkmList}
        auditList={auditList}
        dakwahList={dakwahList}
        initiatives={initiatives}
      />

      {/* Global Virtual Assistant Slide-over */}
      <VirtualAssistantHub
        isOpen={isAssistantOpen}
        onOpen={() => setIsAssistantOpen(true)}
        onClose={() => setIsAssistantOpen(false)}
        currentView={currentView}
        candidates={candidates}
        initiatives={initiatives}
        masjidList={masjidList}
        umkmList={umkmList}
        auditList={auditList}
        dakwahList={dakwahList}
        partnerships={partnerships}
        workflows={workflows}
        feedbacks={feedbacks}
        onNavigate={setCurrentView}
        onOpenPdfReport={() => setIsGlobalPdfModalOpen(true)}
      />
    </div>
  );
}
