import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  IconCheckCircle,
  IconClock,
  IconMapPin,
  IconRefresh,
  IconSearch,
  IconAlertCircle,
  IconZap,
  IconDroplet,
  IconTruck,
  IconTrash
} from './Icons.jsx';
import { fetchComplaints, updateComplaintStatus } from '../services/api.js';
import { OfficialLetterModal } from './OfficialLetterModal.jsx';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js';
import {
  formatDepartment,
  formatCategory,
  formatPriority,
  formatField,
  formatEngineer,
  stripPrefix
} from '../utils/formatters.js';

export function OfficerPortal({ onSelectComplaintForTrack }) {
  const { t, language, getSpeechLangCode, audioGuidance } = useLanguage();
  const { speak } = useSpeechSynthesis();

  const EXPECTED_PIN = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_OFFICER_PIN) || '1234';

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem('bolsetu_officer_authenticated') === 'true';
    } catch (_) {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected complaint for official MeeSeva letter modal
  const [letterComplaint, setLetterComplaint] = useState(null);
  const [letterModalOpen, setLetterModalOpen] = useState(false);

  // Status Action Modal State
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [targetComplaint, setTargetComplaint] = useState(null);
  const [actionType, setActionType] = useState('In Progress'); // 'Under Review' | 'In Progress' | 'Resolved'
  const [officialName, setOfficialName] = useState(() => t('letterSignatoryTitle'));
  const [engineerName, setEngineerName] = useState('');
  const [actionRemarks, setActionRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setOfficialName(t('letterSignatoryTitle'));
  }, [language]);

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const res = await fetchComplaints({
        department: selectedDept,
        priority: selectedPriority,
        status: selectedStatus,
        search: searchTerm,
        limit: 50
      });
      setComplaints(res.complaints || []);
    } catch (err) {
      console.error('Failed to load officer complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadComplaints();
    }
  }, [isAuthenticated, selectedDept, selectedPriority, selectedStatus]);

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === EXPECTED_PIN) {
      try {
        sessionStorage.setItem('bolsetu_officer_authenticated', 'true');
      } catch (_) {}
      setIsAuthenticated(true);
      setPinError(false);
      setPinInput('');
    } else {
      setPinError(true);
    }
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem('bolsetu_officer_authenticated');
    } catch (_) {}
    setIsAuthenticated(false);
    setPinInput('');
    setPinError(false);
  };

  const handleOpenAction = (complaint, type) => {
    setTargetComplaint(complaint);
    setActionType(type);

    if (type === 'Under Review') {
      setActionRemarks(
        language === 'hi'
          ? 'शिकायत का विवरण जांचकर संबंधित अनुभाग अधिकारी को प्रेषित किया गया।'
          : language === 'en'
          ? 'Complaint details reviewed and forwarded to the section officer.'
          : 'ఫిర్యాదు వివరాలను పరిశీలించి సంబంధిత సెక్షన్ అధికారికి నివేదించాము.'
      );
      setEngineerName(complaint.assignedEngineer || (language === 'en' ? 'Assistant Engineer' : language === 'hi' ? 'सहायक इंजीनियर' : 'సహాయ ఇంజనీర్'));
    } else if (type === 'In Progress') {
      setActionRemarks(
        language === 'hi'
          ? 'फील्ड स्टाफ को कार्य आवंटित किया गया। मरम्मत कार्य प्रगति पर है।'
          : language === 'en'
          ? 'Work assigned to field technicians. Repairs are underway.'
          : 'క్షేత్ర స్థాయి సిబ్బందికి పని కేటాయించబడింది. మరమ్మతులు కొనసాగుతున్నాయి.'
      );
      setEngineerName(language === 'en' ? 'Field Technician Team' : language === 'hi' ? 'फील्ड तकनीशियन दल' : 'ఫీల్డ్ టెక్నీషియన్ బృందం');
    } else if (type === 'Resolved') {
      setActionRemarks(
        language === 'hi'
          ? 'समस्या का पूर्ण समाधान कर दिया गया। फील्ड सत्यापन पूर्ण।'
          : language === 'en'
          ? 'Grievance resolved completely. Field verification completed.'
          : 'సమస్య పూర్తిగా పరిష్కరించబడింది. క్షేత్ర తనిఖీ పూర్తయింది.'
      );
      setEngineerName(complaint.assignedEngineer || (language === 'en' ? 'Assistant Engineer' : language === 'hi' ? 'सहायक इंजीनियर' : 'సహాయ ఇంజనీర్'));
    }

    setActionModalOpen(true);
  };

  const handleExecuteStatusUpdate = async (e) => {
    e.preventDefault();
    if (!targetComplaint) return;

    setIsSubmitting(true);
    try {
      await updateComplaintStatus(
        targetComplaint.id,
        actionType,
        actionRemarks.trim(),
        officialName.trim(),
        engineerName.trim()
      );

      // Audio notification of official action
      if (audioGuidance) {
        const msg = language === 'te'
          ? `ఫిర్యాదు ${targetComplaint.id} స్థితి ${t(`statuses.${actionType}`)} గా నవీకరించబడింది.`
          : language === 'hi'
          ? `शिकायत ${targetComplaint.id} की स्थिति ${t(`statuses.${actionType}`)} कर दी गई है।`
          : `Complaint ${targetComplaint.id} status updated to ${t(`statuses.${actionType}`)}.`;
        speak(msg, getSpeechLangCode());
      }

      setActionModalOpen(false);
      setTargetComplaint(null);
      await loadComplaints();
    } catch (err) {
      alert(`Status update error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // PIN Gate screen when not authenticated
  if (!isAuthenticated) {
    return (
      <div className="officer-portal-container" role="region" aria-labelledby="officer-auth-title">
        <div className="officer-auth-card text-center" style={{ maxWidth: '480px', margin: '3rem auto', padding: '2.5rem 2rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--teal-100)', color: 'var(--teal-800)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', fontSize: '1.8rem' }} aria-hidden="true">
            🔐
          </div>
          <span className="badge badge-online mb-2">🏛️ {t('officerBadge')}</span>
          <h2 id="officer-auth-title" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--teal-900)', marginBottom: '0.5rem' }}>
            {t('officerLoginTitle')}
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
            {t('officerLoginSub')}
          </p>

          <form onSubmit={handlePinSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group text-left" style={{ margin: 0 }}>
              <label htmlFor="officer-pin" className="form-label" style={{ fontWeight: 600 }}>
                {t('officerPinLabel')}
              </label>
              <input
                id="officer-pin"
                type="password"
                maxLength={6}
                autoFocus
                className="form-input text-center"
                style={{ fontSize: '1.4rem', letterSpacing: '6px', fontWeight: 700 }}
                placeholder={t('officerPinPlaceholder')}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
              />
            </div>

            {pinError && (
              <div className="alert-box alert-warning" role="alert" style={{ margin: 0, padding: '8px 12px', fontSize: '0.85rem' }}>
                <IconAlertCircle size={18} />
                <span>{t('officerPinError')}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem', justifyContent: 'center' }}>
              <span>🔓 {t('officerUnlockBtn')}</span>
            </button>
          </form>

          {/* Subtle demo PIN helper note for evaluators */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px dashed var(--border-color)' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--slate-600)', background: 'var(--bg-subtle)', padding: '5px 12px', borderRadius: 'var(--radius-sm)', display: 'inline-block' }}>
              💡 {t('officerDemoPinHint')}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const departmentsList = [
    { code: 'all', name: t('allDepartments') },
    { code: 'DISCOM', name: `⚡ ${t('departments.DISCOM')}` },
    { code: 'RWS', name: `💧 ${t('departments.RWS')}` },
    { code: 'R_AND_B', name: `🛣️ ${t('departments.R_AND_B')}` },
    { code: 'SANITATION', name: `🗑️ ${t('departments.SANITATION')}` },
    { code: 'DRAINAGE', name: `🚰 ${t('departments.DRAINAGE')}` },
    { code: 'LIGHTING', name: `💡 ${t('departments.LIGHTING')}` }
  ];

  // Calculate quick metrics for officer
  const criticalCount = complaints.filter(c => (c.priority || '').includes('Critical') || (c.priority || '').includes('High')).length;
  const inProgressCount = complaints.filter(c => c.status === 'In Progress').length;
  const underReviewCount = complaints.filter(c => c.status === 'Under Review' || c.status === 'Submitted').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div className="officer-portal-container" role="region" aria-labelledby="officer-title">
      {/* Officer Header */}
      <div className="officer-header flex-between flex-wrap gap-3 mb-4">
        <div>
          <div className="flex-align-center gap-2 mb-1">
            <span className="badge badge-online">🏛️ {t('officerPortalTitle')}</span>
          </div>
          <h2 id="officer-title" className="officer-title">
            {t('officerPortalTitle')}
          </h2>
          <p className="officer-subtitle">
            {t('officerPortalSubtitle')}
          </p>
        </div>

        <div className="flex-align-center gap-2">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadComplaints}
            disabled={loading}
          >
            <IconRefresh size={16} />
            <span>{t('refreshDesk')}</span>
          </button>
          <button
            type="button"
            className="btn btn-neutral btn-sm"
            onClick={handleLogout}
            title={t('officerLogout')}
          >
            <span>🔒 {t('officerLogout')}</span>
          </button>
        </div>
      </div>

      {/* Officer Top Metrics */}
      <div className="officer-metrics-grid mb-4">
        <div className="metric-card officer-card-critical">
          <span className="metric-caption">{t('criticalIssues')}</span>
          <h3 className="metric-value text-red">{criticalCount}</h3>
          <span className="metric-sub">{t('criticalIssuesSub')}</span>
        </div>

        <div className="metric-card officer-card-pending">
          <span className="metric-caption">{t('pendingReview')}</span>
          <h3 className="metric-value text-amber">{underReviewCount}</h3>
          <span className="metric-sub">{t('pendingReviewSub')}</span>
        </div>

        <div className="metric-card officer-card-progress">
          <span className="metric-caption">{t('worksInProgress')}</span>
          <h3 className="metric-value text-purple">{inProgressCount}</h3>
          <span className="metric-sub">{t('worksInProgressSub')}</span>
        </div>

        <div className="metric-card officer-card-resolved">
          <span className="metric-caption">{t('resolvedIssues')}</span>
          <h3 className="metric-value text-green">{resolvedCount}</h3>
          <span className="metric-sub">{t('resolvedIssuesSub')}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="officer-filter-bar flex-between flex-wrap gap-2 mb-4">
        <div className="flex-align-center gap-2 flex-wrap">
          {/* Department Filter */}
          <select
            className="form-select form-select-sm"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
          >
            {departmentsList.map(d => (
              <option key={d.code} value={d.code}>{d.name}</option>
            ))}
          </select>

          {/* Priority Filter */}
          <select
            className="form-select form-select-sm"
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
          >
            <option value="all">{t('allPriorities')}</option>
            <option value="Critical">🔴 {t('priorities.Critical')}</option>
            <option value="Medium">🟡 {t('priorities.Medium')}</option>
            <option value="Routine">🟢 {t('priorities.Routine')}</option>
          </select>

          {/* Status Filter */}
          <select
            className="form-select form-select-sm"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="all">{t('allStatuses')}</option>
            <option value="Submitted">{t('statuses.Submitted')}</option>
            <option value="Under Review">{t('statuses.Under Review')}</option>
            <option value="In Progress">{t('statuses.In Progress')}</option>
            <option value="Resolved">{t('statuses.Resolved')}</option>
          </select>
        </div>

        {/* Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadComplaints();
          }}
          className="table-search-form"
        >
          <input
            type="text"
            className="form-input table-search-input"
            placeholder={t('searchOfficerPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary btn-sm" aria-label={t('search')}>
            <IconSearch size={16} />
          </button>
        </form>
      </div>

      {/* Complaints List in Officer View */}
      {loading ? (
        <div className="text-center py-8">
          <div className="civic-spinner" />
          <p className="text-muted">{t('loadingOfficerData') || t('processing')}</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="empty-drafts-card text-center py-8">
          <p className="empty-text text-muted">{t('noComplaintsFound')}</p>
        </div>
      ) : (
        <div className="officer-tickets-grid">
          {complaints.map((c) => {
            const cleanCat = formatCategory(c.category, c.categoryLabel, t);
            const isCritical = (c.priority || '').includes('Critical') || (c.priority || '').includes('High');
            const cleanDept = formatDepartment(c.department, c.category, t);
            const cleanPri = formatPriority(c.priority, t);

            return (
              <div key={c.id} className={`officer-ticket-card ${isCritical ? 'border-critical' : ''}`}>
                <div className="ticket-card-top flex-between flex-wrap gap-2">
                  <div className="flex-align-center gap-2">
                    <span className="complaint-id-tag">{c.id}</span>
                    <span className={`priority-pill ${isCritical ? 'priority-critical' : 'priority-medium'}`}>
                      {cleanPri}
                    </span>
                    <span className="text-xs text-muted">
                      {new Date(c.createdAt).toLocaleDateString()} {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <span className={`status-badge status-${(c.status || 'submitted').toLowerCase().replace(/\s+/g, '-')}`}>
                    {t(`statuses.${c.status}`) || c.status}
                  </span>
                </div>

                <div className="ticket-header-details mt-2">
                  <h3 className="ticket-cat-heading">{cleanCat}</h3>
                  <p className="ticket-dept-text">
                    🏛️ <strong>{t('assignedDepartment')}:</strong> {cleanDept}
                  </p>
                </div>

                <p className="ticket-desc mt-2">"{c.description}"</p>

                <div className="ticket-meta-pills flex-wrap gap-2 mt-2">
                  <span className="meta-pill">
                    <IconMapPin size={14} /> {formatField(c.location, t)}
                  </span>
                  <span className="meta-pill">
                    <IconClock size={14} /> {formatField(c.duration, t)}
                  </span>
                  <span className="meta-pill">
                    👷 <strong>{t('fieldAssignee')}:</strong> {formatEngineer(c.assignedEngineer || c.verifiedByOfficial, t)}
                  </span>
                </div>

                {/* Officer Action Bar */}
                <div className="officer-action-toolbar mt-3 pt-3 flex-between flex-wrap gap-2">
                  <div className="action-buttons-group flex-wrap gap-2">
                    {c.status !== 'Under Review' && c.status !== 'Resolved' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-xs"
                        onClick={() => handleOpenAction(c, 'Under Review')}
                      >
                        🔍 {t('actionReview')}
                      </button>
                    )}

                    {c.status !== 'In Progress' && c.status !== 'Resolved' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-xs"
                        onClick={() => handleOpenAction(c, 'In Progress')}
                      >
                        👷 {t('actionAssign')}
                      </button>
                    )}

                    {c.status !== 'Resolved' && (
                      <button
                        type="button"
                        className="btn btn-success-action btn-xs"
                        onClick={() => handleOpenAction(c, 'Resolved')}
                      >
                        ✅ {t('actionResolve')}
                      </button>
                    )}
                  </div>

                  <div className="flex-align-center gap-2">
                    <button
                      type="button"
                      className="btn btn-link-action btn-xs"
                      onClick={() => {
                        setLetterComplaint(c);
                        setLetterModalOpen(true);
                      }}
                      title={t('actionReceiptLetter')}
                    >
                      📄 {t('actionReceiptLetter')}
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => onSelectComplaintForTrack(c.id)}
                      title={t('actionTrackingView')}
                    >
                      {t('actionTrackingView')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Official Status Update Modal */}
      {actionModalOpen && targetComplaint && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="action-modal-title">
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="action-modal-title" className="modal-title">
                {t('updateStatus')}: {t(`statuses.${actionType}`)} ({targetComplaint.id})
              </h3>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setActionModalOpen(false)}
                aria-label={t('close')}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleExecuteStatusUpdate} className="officer-action-form">
              <div className="form-group">
                <label className="form-label">{t('officialNameLabel')}</label>
                <input
                  type="text"
                  className="form-input"
                  value={officialName}
                  onChange={(e) => setOfficialName(e.target.value)}
                  required
                />
              </div>

              {(actionType === 'In Progress' || actionType === 'Under Review') && (
                <div className="form-group">
                  <label className="form-label">{t('assignedEngineerLabel')}</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder={t('engineerPlaceholder')}
                    value={engineerName}
                    onChange={(e) => setEngineerName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">{t('officialRemarksLabel')}</label>
                <textarea
                  rows={3}
                  className="form-textarea"
                  value={actionRemarks}
                  onChange={(e) => setActionRemarks(e.target.value)}
                  required
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActionModalOpen(false)}
                  disabled={isSubmitting}
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? t('updating') : t('confirmUpdate')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official MeeSeva Letter Modal */}
      <OfficialLetterModal
        complaint={letterComplaint}
        isOpen={letterModalOpen}
        onClose={() => {
          setLetterModalOpen(false);
          setLetterComplaint(null);
        }}
      />
    </div>
  );
}
