import React, { useState } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext.jsx';
import { Header } from './components/Header.jsx';
import { ComplaintWizard } from './components/ComplaintWizard.jsx';
import { TrackingLookup } from './components/TrackingLookup.jsx';
import { Dashboard } from './components/Dashboard.jsx';
import { OfflineDrafts } from './components/OfflineDrafts.jsx';
import { OfficerPortal } from './components/OfficerPortal.jsx';
import { useOfflineDrafts } from './hooks/useOfflineDrafts.js';
import './styles/index.css';

function MainApp() {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState('report');
  const [trackTargetId, setTrackTargetId] = useState('');

  const {
    drafts,
    isOnline,
    isSyncing,
    saveDraft,
    deleteDraft,
    syncSingleDraft,
    syncAllDrafts
  } = useOfflineDrafts();

  const handleGoToTrack = (id) => {
    setTrackTargetId(id);
    setActiveTab('track');
  };

  const handleResumeDraft = (draft) => {
    // In our wizard, when a draft is resumed, we can set wizard data or open tracking
    alert(
      language === 'te'
        ? 'డ్రాఫ్ట్ వివరాలు లోడ్ చేయబడ్డాయి. వివరాలు పరిశీలించండి.'
        : language === 'hi'
        ? 'ड्राफ्ट विवरण लोड किया गया। विवरण की समीक्षा करें।'
        : 'Draft details loaded. Please review.'
    );
    setActiveTab('report');
  };

  return (
    <div className="app-layout">
      {/* Skip to Main Content Link for Screen Readers (Accessibility WCAG AA) */}
      <a href="#main-content" className="sr-only-focusable" style={{
        position: 'absolute',
        top: '-40px',
        left: '10px',
        background: '#0D6E6E',
        color: '#FFFFFF',
        padding: '8px 16px',
        zIndex: 9999,
        transition: 'top 0.2s'
      }} onFocus={(e) => e.target.style.top = '10px'} onBlur={(e) => e.target.style.top = '-40px'}>
        {t('skipToContent')}
      </a>

      {/* Main Accessible Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        offlineDraftCount={drafts.length}
        isOnline={isOnline}
      />

      {/* Main Content Area */}
      <main id="main-content" className="main-content-wrapper container">
        {activeTab === 'report' && (
          <ComplaintWizard
            onComplaintSubmitted={(newRecord) => {
              // Optionally transition to track or keep on success screen
            }}
            onGoToTrack={handleGoToTrack}
            onSaveOfflineDraft={saveDraft}
          />
        )}

        {activeTab === 'track' && (
          <TrackingLookup initialId={trackTargetId} />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            onSelectComplaintForTrack={(id) => handleGoToTrack(id)}
          />
        )}

        {activeTab === 'drafts' && (
          <OfflineDrafts
            drafts={drafts}
            isOnline={isOnline}
            isSyncing={isSyncing}
            onSyncSingle={syncSingleDraft}
            onSyncAll={syncAllDrafts}
            onDeleteDraft={deleteDraft}
            onResumeDraft={handleResumeDraft}
          />
        )}

        {activeTab === 'officer' && (
          <OfficerPortal
            onSelectComplaintForTrack={(id) => handleGoToTrack(id)}
          />
        )}
      </main>

      {/* Accessible Footer */}
      <footer className="footer-container" role="contentinfo" style={{
        marginTop: '4rem',
        borderTop: '1px solid var(--border-color)',
        padding: '2rem 0',
        background: 'var(--bg-surface)',
        textAlign: 'center'
      }}>
        <div className="container">
          <p style={{ fontWeight: 700, color: 'var(--teal-800)', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
            {t('appTitle')}
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 1rem' }}>
            {t('appSubtitle')}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
            ⚠️ {t('disclaimer')}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainApp />
    </LanguageProvider>
  );
}
