import React from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  IconMic,
  IconVolume,
  IconVolumeX,
  IconSun,
  IconMoon,
  IconGlobe,
  IconWifiOff,
  IconWifi
} from './Icons.jsx';

export function Header({ activeTab, setActiveTab, offlineDraftCount = 0, isOnline = true }) {
  const {
    language,
    setLanguage,
    t,
    highContrast,
    setHighContrast,
    largeText,
    setLargeText,
    audioGuidance,
    setAudioGuidance
  } = useLanguage();

  const languages = [
    { code: 'te', label: 'తెలుగు', sub: 'Telugu (Primary)' },
    { code: 'hi', label: 'हिन्दी', sub: 'Hindi' },
    { code: 'en', label: 'English', sub: 'English' }
  ];

  return (
    <header className="header-container" role="banner">
      {/* Top Accessibility Bar */}
      <div className="top-accessibility-bar">
        <div className="container flex-between flex-wrap gap-2">
          {/* Network connectivity status */}
          <div className="network-indicator" aria-live="polite">
            {isOnline ? (
              <span className="badge badge-online">
                <IconWifi size={16} /> {t('online')}
              </span>
            ) : (
              <span className="badge badge-offline">
                <IconWifiOff size={16} /> {t('offline')}
              </span>
            )}
          </div>

          {/* Accessibility Quick Toggles */}
          <div className="accessibility-toggles" role="toolbar" aria-label="Accessibility settings">
            {/* Audio Guidance Toggle */}
            <button
              type="button"
              className={`btn-access ${audioGuidance ? 'active' : ''}`}
              onClick={() => setAudioGuidance(!audioGuidance)}
              title={audioGuidance ? t('audioGuidanceOn') : t('audioGuidanceOff')}
              aria-pressed={audioGuidance}
            >
              {audioGuidance ? <IconVolume size={18} /> : <IconVolumeX size={18} />}
              <span className="access-label">
                {audioGuidance ? t('audioGuidanceOn') : t('audioGuidanceOff')}
              </span>
            </button>

            {/* High Contrast Mode Toggle */}
            <button
              type="button"
              className={`btn-access ${highContrast ? 'active' : ''}`}
              onClick={() => setHighContrast(!highContrast)}
              title={highContrast ? t('normalContrast') : t('highContrast')}
              aria-pressed={highContrast}
            >
              {highContrast ? <IconSun size={18} /> : <IconMoon size={18} />}
              <span className="access-label">
                {highContrast ? t('normalContrast') : t('highContrast')}
              </span>
            </button>

            {/* Font Size Toggle */}
            <button
              type="button"
              className={`btn-access ${largeText ? 'active' : ''}`}
              onClick={() => setLargeText(!largeText)}
              title={largeText ? t('normalText') : t('largeText')}
              aria-pressed={largeText}
            >
              <span className="font-size-icon" aria-hidden="true">A+</span>
              <span className="access-label">
                {largeText ? t('normalText') : t('largeText')}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Brand & Language Bar */}
      <div className="main-header">
        <div className="container flex-between flex-wrap gap-4">
          {/* Brand Identity */}
          <div className="brand-group" onClick={() => setActiveTab('report')} style={{ cursor: 'pointer' }}>
            <div className="brand-logo-mark" aria-hidden="true">
              <IconMic size={32} />
            </div>
            <div className="brand-text">
              <h1 className="brand-title">
                {t('appTitle')} <span className="brand-latin">BOLSETU</span>
              </h1>
              <p className="brand-subtitle">{t('appSubtitle')}</p>
            </div>
          </div>

          {/* Large Language Switcher */}
          <div className="language-selector-wrapper" role="region" aria-label={t('selectLanguage')}>
            <span className="lang-icon-label" aria-hidden="true">
              <IconGlobe size={20} />
            </span>
            <div className="language-button-group" role="group" aria-label={t('selectLanguage')}>
              {languages.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  className={`btn-lang ${language === item.code ? 'active' : ''}`}
                  onClick={() => setLanguage(item.code)}
                  aria-pressed={language === item.code}
                  aria-label={`${item.label} (${item.sub})`}
                >
                  <span className="lang-native">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav className="nav-container" aria-label="Main Navigation">
        <div className="container">
          <ul className="nav-list" role="tablist">
            <li role="presentation">
              <button
                type="button"
                role="tab"
                id="tab-report"
                aria-selected={activeTab === 'report'}
                aria-controls="panel-report"
                className={`nav-tab ${activeTab === 'report' ? 'active' : ''}`}
                onClick={() => setActiveTab('report')}
              >
                <IconMic size={20} />
                <span>{t('navReport')}</span>
              </button>
            </li>
            <li role="presentation">
              <button
                type="button"
                role="tab"
                id="tab-track"
                aria-selected={activeTab === 'track'}
                aria-controls="panel-track"
                className={`nav-tab ${activeTab === 'track' ? 'active' : ''}`}
                onClick={() => setActiveTab('track')}
              >
                <span>{t('navTrack')}</span>
              </button>
            </li>
            <li role="presentation">
              <button
                type="button"
                role="tab"
                id="tab-dashboard"
                aria-selected={activeTab === 'dashboard'}
                aria-controls="panel-dashboard"
                className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
              >
                <span>{t('navDashboard')}</span>
              </button>
            </li>
            <li role="presentation">
              <button
                type="button"
                role="tab"
                id="tab-drafts"
                aria-selected={activeTab === 'drafts'}
                aria-controls="panel-drafts"
                className={`nav-tab ${activeTab === 'drafts' ? 'active' : ''}`}
                onClick={() => setActiveTab('drafts')}
              >
                <span>{t('navDrafts')}</span>
                {offlineDraftCount > 0 && (
                  <span className="draft-counter-badge" aria-label={`${offlineDraftCount} drafts`}>
                    {offlineDraftCount}
                  </span>
                )}
              </button>
            </li>
            <li role="presentation">
              <button
                type="button"
                role="tab"
                id="tab-officer"
                aria-selected={activeTab === 'officer'}
                aria-controls="panel-officer"
                className={`nav-tab nav-tab-officer ${activeTab === 'officer' ? 'active' : ''}`}
                onClick={() => setActiveTab('officer')}
              >
                <span>{t('navOfficer')}</span>
                <span className="officer-nav-badge" title={t('officerBadge')}>
                  {t('officerBadge')}
                </span>
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
