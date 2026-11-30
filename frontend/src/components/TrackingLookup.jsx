import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  IconSearch,
  IconClock,
  IconCheckCircle,
  IconAlertCircle,
  IconMapPin,
  IconVolume,
  IconVolumeX
} from './Icons.jsx';
import { fetchComplaintById, updateComplaintStatus, dispatchComplaintEmail } from '../services/api.js';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js';
import { OfficialLetterModal } from './OfficialLetterModal.jsx';
import {
  formatDepartment,
  formatCategory,
  formatPriority,
  formatField,
  formatEngineer,
  buildOfficialReceiptText
} from '../utils/formatters.js';

export function TrackingLookup({ initialId = '' }) {
  const { t, language, getSpeechLangCode, audioGuidance } = useLanguage();
  const { speak, stop: stopTTS, isSpeaking } = useSpeechSynthesis();

  const [searchId, setSearchId] = useState(initialId || '');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [letterModalOpen, setLetterModalOpen] = useState(false);
  const [emailDispatching, setEmailDispatching] = useState(false);
  const [dispatchNotice, setDispatchNotice] = useState(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  // Official Simulation State (for demo / judges)
  const [newStatus, setNewStatus] = useState('In Progress');
  const [officialNote, setOfficialNote] = useState('');
  const [officialName, setOfficialName] = useState(() => t('defaultOfficialName'));
  const [assignedEngineer, setAssignedEngineer] = useState(() => t('defaultEngineerName'));
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [updateSuccessMsg, setUpdateSuccessMsg] = useState(null);

  const stepsOrder = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];

  useEffect(() => {
    if (initialId) {
      setSearchId(initialId);
      handleTrack(initialId);
    }
  }, [initialId]);

  // Keep defaults updated if language changes
  useEffect(() => {
    setOfficialName(t('defaultOfficialName'));
    setAssignedEngineer(t('defaultEngineerName'));
  }, [language]);

  const handleTrack = async (idToSearch) => {
    const q = (idToSearch || searchId).trim();
    if (!q) return;

    setLoading(true);
    setError(null);
    setUpdateSuccessMsg(null);
    setDispatchNotice(null);

    try {
      const res = await fetchComplaintById(q);
      setComplaint(res.complaint);

      // Audio announcement of latest ticket status
      if (audioGuidance) {
        const st = t(`statuses.${res.complaint.status}`) || res.complaint.status;
        const msg = language === 'te'
          ? `ఫిర్యాదు నంబర్ ${res.complaint.id}. ప్రస్తుత స్థితి: ${st}.`
          : language === 'hi'
          ? `शिकायत नंबर ${res.complaint.id}। वर्तमान स्थिति: ${st}।`
          : `Complaint ${res.complaint.id}. Current status is: ${st}.`;
        speak(msg, getSpeechLangCode());
      }
    } catch (err) {
      setComplaint(null);
      setError(t('notFoundMessage'));
    } finally {
      setLoading(false);
    }
  };

  const handleReadStatusAloud = () => {
    if (!complaint) return;
    if (isSpeaking) {
      stopTTS();
    } else {
      const statusText = t(`statuses.${complaint.status}`) || complaint.status;
      const deptText = complaint.department ? `${t('assignedDepartment')}: ${formatDepartment(complaint.department, complaint.category, t)}.` : '';
      const script = language === 'te'
        ? `ఫిర్యాదు సంఖ్య: ${complaint.id}. ప్రస్తుత స్థితి: ${statusText}. ${deptText} ప్రదేశం: ${formatField(complaint.location, t)}.`
        : language === 'hi'
        ? `शिकायत संख्या: ${complaint.id}। स्थिति: ${statusText}। स्थान: ${formatField(complaint.location, t)}।`
        : `Complaint ID: ${complaint.id}. Status: ${statusText}. Location: ${formatField(complaint.location, t)}.`;
      speak(script, getSpeechLangCode());
    }
  };

  const handleSimulateStatusUpdate = async (e) => {
    e.preventDefault();
    if (!complaint) return;

    setIsUpdatingStatus(true);
    setUpdateSuccessMsg(null);

    try {
      const res = await updateComplaintStatus(
        complaint.id,
        newStatus,
        officialNote.trim() || `Status updated to ${newStatus}`,
        officialName.trim(),
        assignedEngineer.trim()
      );
      setComplaint(res.complaint);
      setUpdateSuccessMsg(`${t('statusUpdateSuccess')} '${t(`statuses.${newStatus}`)}'.`);
      setOfficialNote('');

      if (audioGuidance) {
        const announcement = language === 'te'
          ? `తాజా స్థితి నవీకరణ: మీ సమస్య ఇప్పుడు ${t(`statuses.${newStatus}`)} లో ఉంది.`
          : language === 'hi'
          ? `स्थिति अपडेट: आपकी शिकायत अब ${t(`statuses.${newStatus}`)} में है।`
          : `Status update: Your issue is now ${t(`statuses.${newStatus}`)}.`;
        speak(announcement, getSpeechLangCode());
      }
    } catch (err) {
      alert(`Status update failed: ${err.message}`);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleWhatsAppShare = () => {
    if (!complaint) return;
    const msg = buildOfficialReceiptText(complaint, t, language);
    const cleanDigits = (complaint.citizenPhone || '').replace(/\D/g, '');

    let url;
    if (cleanDigits.length === 10) {
      url = `https://wa.me/91${cleanDigits}?text=${encodeURIComponent(msg)}`;
    } else if (cleanDigits.length === 12 && cleanDigits.startsWith('91')) {
      url = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(msg)}`;
    } else {
      url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    }

    window.open(url, '_blank');
  };

  const handleCopyReceiptText = () => {
    if (!complaint) return;
    const msg = buildOfficialReceiptText(complaint, t, language);
    navigator.clipboard.writeText(msg);
    setCopiedReceipt(true);
    setTimeout(() => setCopiedReceipt(false), 3000);
  };

  const handleEmailDispatch = async () => {
    if (!complaint) return;
    setEmailDispatching(true);
    try {
      const res = await dispatchComplaintEmail(complaint.id);
      setDispatchNotice(`${t('emailDispatchedNotice')} (${res.recipient})`);
      if (res.mailtoUrl) {
        window.location.href = res.mailtoUrl;
      }
    } catch (e) {
      alert(`Email dispatch error: ${e.message}`);
    } finally {
      setEmailDispatching(false);
    }
  };

  const getStepIndex = (status) => {
    return stepsOrder.indexOf(status);
  };

  const cleanCategory = complaint ? formatCategory(complaint.category, complaint.categoryLabel, t) : '';
  const cleanDepartment = complaint ? formatDepartment(complaint.department, complaint.category, t) : '';
  const cleanPriority = complaint ? formatPriority(complaint.priority, t) : '';

  return (
    <div className="tracking-container" role="region" aria-labelledby="track-heading">
      <div className="tracking-header text-center">
        <h2 id="track-heading" className="tracking-title">
          {t('trackingTitle')}
        </h2>
        <p className="tracking-subtitle">
          {t('trackingSubtitle')}
        </p>

        {/* Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTrack();
          }}
          className="tracking-search-form"
        >
          <div className="search-input-wrapper">
            <input
              type="text"
              className="form-input tracking-input"
              placeholder={t('searchPlaceholder')}
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              aria-label={t('searchPlaceholder')}
            />
            <button
              type="submit"
              className="btn btn-primary btn-track"
              disabled={loading || !searchId.trim()}
            >
              <IconSearch size={20} />
              <span>{loading ? t('processing') : t('trackBtn')}</span>
            </button>
          </div>
        </form>

        {/* Quick Demo Sample links */}
        <div className="quick-track-samples">
          <span className="sample-label">{t('sampleTrackingIds')}</span>
          <div className="sample-tags">
            {['BOL-2026-1042', 'BOL-2026-1089', 'BOL-2026-1120', 'BOL-2026-1155'].map(id => (
              <button
                key={id}
                type="button"
                className="btn-sample-tag"
                onClick={() => {
                  setSearchId(id);
                  handleTrack(id);
                }}
              >
                {id}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="alert-box alert-warning mt-4 text-center" role="alert">
          <IconAlertCircle size={22} />
          <span>{error}</span>
        </div>
      )}

      {complaint && (
        <div className="complaint-details-card mt-6">
          <div className="complaint-card-header flex-between flex-wrap gap-3">
            <div>
              <div className="flex-align-center gap-2 mb-1">
                <span className="complaint-id-tag">{complaint.id}</span>
                <span className={`priority-pill priority-${(complaint.priority || 'medium').toLowerCase().replace(/[^a-z]/g, '')}`}>
                  {cleanPriority}
                </span>
              </div>
              <h3 className="complaint-cat-title">{cleanCategory}</h3>
              <p className="complaint-date">
                {t('registeredDate')} {new Date(complaint.createdAt).toLocaleDateString()} at{' '}
                {new Date(complaint.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            <div className="flex-align-center gap-2">
              <span className={`status-badge status-${(complaint.status || 'submitted').toLowerCase().replace(/\s+/g, '-')}`}>
                {t(`statuses.${complaint.status}`) || complaint.status}
              </span>
              <button
                type="button"
                className="btn btn-audio-pill"
                onClick={handleReadStatusAloud}
                aria-label={t('readAloud')}
              >
                {isSpeaking ? <IconVolumeX size={18} /> : <IconVolume size={18} />}
                <span>{isSpeaking ? t('stopAudio') : t('readAloud')}</span>
              </button>
            </div>
          </div>

          {/* Stepper Timeline */}
          <div className="timeline-stepper" aria-label="Status Progress Timeline">
            {stepsOrder.map((stepName, idx) => {
              const currentIdx = getStepIndex(complaint.status);
              const isCompleted = idx <= currentIdx;
              const isCurrent = idx === currentIdx;

              return (
                <div
                  key={stepName}
                  className={`timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
                >
                  <div className="step-circle" aria-hidden="true">
                    {isCompleted ? <IconCheckCircle size={18} /> : idx + 1}
                  </div>
                  <span className="step-label">{t(`statuses.${stepName}`)}</span>
                </div>
              );
            })}
          </div>

          {/* Complaint Details Grid */}
          <div className="complaint-meta-grid">
            <div className="meta-box">
              <span className="meta-label">
                <IconMapPin size={16} /> {t('extractedLocation')}
              </span>
              <span className="meta-val">{formatField(complaint.location, t)}</span>
            </div>
            <div className="meta-box">
              <span className="meta-label">
                <IconClock size={16} /> {t('extractedDuration')}
              </span>
              <span className="meta-val">{formatField(complaint.duration, t)}</span>
            </div>
            <div className="meta-box">
              <span className="meta-label">🏛️ {t('assignedDepartment')}</span>
              <span className="meta-val text-sm">{cleanDepartment}</span>
            </div>
            <div className="meta-box">
              <span className="meta-label">👷 {t('fieldAssignee')}</span>
              <span className="meta-val text-sm">{formatEngineer(complaint.assignedEngineer || complaint.verifiedByOfficial, t)}</span>
            </div>
          </div>

          {/* Full description */}
          <div className="complaint-desc-box">
            <span className="meta-label">{t('recordedText')}</span>
            <p className="desc-text">{complaint.description}</p>
          </div>

          {/* Multi-Channel Official Action Buttons on Tracking Card */}
          <div className="official-dispatch-panel mt-3 mb-3">
            <span className="dispatch-tag">⚡ {t('officialDispatchTitle')}</span>
            
            {dispatchNotice && (
              <div className="alert-box alert-success mb-2 text-center">
                <IconCheckCircle size={16} />
                <span>{dispatchNotice}</span>
              </div>
            )}

            <div className="dispatch-buttons-grid flex-wrap gap-2 mt-2">
              <button
                type="button"
                className="btn btn-whatsapp btn-sm"
                onClick={handleWhatsAppShare}
                title={t('sendWhatsAppReceipt')}
              >
                <span>📱 {t('sendWhatsAppReceipt')}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleCopyReceiptText}
                title={t('copyGrievanceText')}
              >
                <span>📋 {copiedReceipt ? t('grievanceTextCopied') : t('copyGrievanceText')}</span>
              </button>

              <button
                type="button"
                className="btn btn-email-dispatch btn-sm"
                onClick={handleEmailDispatch}
                disabled={emailDispatching}
                title={t('sendOfficialEmail')}
              >
                <span>{emailDispatching ? t('sendingEmail') : `✉️ ${t('sendOfficialEmail')}`}</span>
              </button>

              <button
                type="button"
                className="btn btn-letter-print btn-sm"
                onClick={() => setLetterModalOpen(true)}
                title={t('officialReceiptLetter')}
              >
                <span>📄 {t('officialReceiptLetter')}</span>
              </button>
            </div>
          </div>

          {/* Progress Audit Log */}
          {complaint.statusHistory && complaint.statusHistory.length > 0 && (
            <div className="status-history-section">
              <h4 className="history-title">{t('statusHistoryTitle')}</h4>
              <ul className="history-list">
                {complaint.statusHistory.map((hist, i) => (
                  <li key={i} className="history-item">
                    <span className="history-bullet" />
                    <div className="history-info">
                      <div className="history-top">
                        <strong className="history-status">{t(`statuses.${hist.status}`) || hist.status}</strong>
                        <span className="history-time">
                          {new Date(hist.timestamp).toLocaleDateString()} {new Date(hist.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="history-note">{hist.note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Official Simulation Box for Judges/Demo */}
          <div className="admin-simulation-box">
            <div className="admin-sim-header">
              <span className="sim-badge">{t('demoControlBadge')}</span>
              <h4 className="sim-title">{t('adminSimTitle')}</h4>
            </div>

            {updateSuccessMsg && (
              <div className="alert-box alert-success mb-3">
                <IconCheckCircle size={18} />
                <span>{updateSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleSimulateStatusUpdate} className="admin-sim-form">
              <div className="form-row">
                <div className="form-group flex-1">
                  <label className="form-label">{t('updateStatus')}</label>
                  <select
                    className="form-select"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    <option value="Submitted">{t('statuses.Submitted')}</option>
                    <option value="Under Review">{t('statuses.Under Review')}</option>
                    <option value="In Progress">{t('statuses.In Progress')}</option>
                    <option value="Resolved">{t('statuses.Resolved')}</option>
                  </select>
                </div>

                <div className="form-group flex-1">
                  <label className="form-label">{t('verifiedBy')}</label>
                  <input
                    type="text"
                    className="form-input"
                    value={officialName}
                    onChange={(e) => setOfficialName(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label className="form-label">{t('fieldEngineerLabel')}</label>
                  <input
                    type="text"
                    className="form-input"
                    value={assignedEngineer}
                    onChange={(e) => setAssignedEngineer(e.target.value)}
                  />
                </div>
                <div className="form-group flex-1">
                  <label className="form-label">{t('addNote')}</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder={t('notePlaceholder')}
                    value={officialNote}
                    onChange={(e) => setOfficialNote(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-secondary btn-sm"
                disabled={isUpdatingStatus}
              >
                <span>{isUpdatingStatus ? t('processing') : t('saveStatusBtn')}</span>
              </button>
            </form>
          </div>

          <p className="prototype-disclaimer text-center mt-4">
            {t('disclaimer')}
          </p>
        </div>
      )}

      {/* Official Grievance Letter Modal */}
      <OfficialLetterModal
        complaint={complaint}
        isOpen={letterModalOpen}
        onClose={() => setLetterModalOpen(false)}
      />
    </div>
  );
}
