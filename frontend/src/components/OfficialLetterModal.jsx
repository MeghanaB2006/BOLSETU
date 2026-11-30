import React from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  formatDepartment,
  formatCategory,
  formatPriority,
  formatCitizenName,
  formatField
} from '../utils/formatters.js';

export function OfficialLetterModal({ complaint, isOpen, onClose }) {
  const { t, language } = useLanguage();

  if (!isOpen || !complaint) return null;

  const handlePrint = () => {
    window.print();
  };

  const localeCode = language === 'hi' ? 'hi-IN' : language === 'en' ? 'en-IN' : 'te-IN';

  const formattedDate = new Date(complaint.createdAt || Date.now()).toLocaleDateString(localeCode, {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  const formattedTime = new Date(complaint.createdAt || Date.now()).toLocaleTimeString(localeCode, {
    hour: '2-digit',
    minute: '2-digit'
  });

  const cleanCategory = formatCategory(complaint.category, complaint.categoryLabel, t);
  const departmentName = formatDepartment(complaint.department, complaint.category, t);
  const priorityName = formatPriority(complaint.priority, t);
  const statusName = t(`statuses.${complaint.status}`) || complaint.status;
  const citizenName = formatCitizenName(complaint.citizenName, t);
  const contactPhone = complaint.citizenPhone ? complaint.citizenPhone.trim() : t('letterConfidential');
  const locationStr = formatField(complaint.location, t);
  const durationStr = formatField(complaint.duration, t);
  const statementStr = complaint.description || complaint.rawTranscript || '';

  return (
    <div className="modal-backdrop official-letter-backdrop" role="dialog" aria-modal="true" aria-labelledby="letter-title">
      <div className="modal-card official-letter-card">
        {/* Actions bar (strictly hidden during print) */}
        <div className="letter-modal-header no-print flex-between mb-3">
          <div className="flex-align-center gap-2">
            <span className="badge badge-online">🏛️ {t('officialReceiptBadge')}</span>
            <span className="text-muted text-sm">{t('meesevaSub')}</span>
          </div>
          <div className="flex-align-center gap-2">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handlePrint}
            >
              <span>🖨️ {t('printDownloadPdf')}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onClose}
              aria-label={t('close')}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable Letter Sheet Container with exact id="printable-official-letter" */}
        <div className="printable-sheet" id="printable-official-letter">
          {/* Government / Civic Letterhead */}
          <div className="sheet-letterhead text-center">
            <div className="emblem-seal" aria-hidden="true">
              <span style={{ fontSize: '2.4rem' }}>🏛️</span>
            </div>
            <h2 className="letterhead-gov">{t('letterheadGov')}</h2>
            <h3 className="letterhead-sub">{t('letterheadSub')}</h3>
            <p className="letterhead-caption">{t('letterheadCaption')}</p>
            <div className="sheet-divider" />
          </div>

          {/* Reference Meta Header */}
          <div className="sheet-meta-grid">
            <div className="meta-col">
              <p><strong>{t('letterMetaTicketId')}</strong> <span className="highlight-id">{complaint.id}</span></p>
              <p><strong>{t('letterMetaDate')}</strong> {formattedDate} ({formattedTime})</p>
              <p><strong>{t('letterMetaMode')}</strong> {t('letterMetaModeVal')}</p>
            </div>
            <div className="meta-col text-right">
              <p><strong>{t('letterMetaDept')}</strong> {departmentName}</p>
              <p><strong>{t('letterMetaPriority')}</strong> <span className="priority-stamp">{priorityName}</span></p>
              <p><strong>{t('letterMetaStatus')}</strong> <span className="status-stamp">{statusName}</span></p>
            </div>
          </div>

          {/* Section 1: Citizen & Location Details */}
          <div className="sheet-section-box">
            <h4 className="section-box-title">{t('letterSec1')}</h4>
            <div className="sheet-row-table">
              <div className="table-cell"><strong>{t('letterCitizenName')}</strong> {citizenName}</div>
              <div className="table-cell"><strong>{t('letterContact')}</strong> {contactPhone}</div>
              <div className="table-cell"><strong>{t('letterLocation')}</strong> {locationStr}</div>
              <div className="table-cell"><strong>{t('letterDuration')}</strong> {durationStr}</div>
            </div>
          </div>

          {/* Section 2: Grievance Statement */}
          <div className="sheet-section-box">
            <h4 className="section-box-title">{t('letterSec2')}</h4>
            <div className="statement-meta-row" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="cat-pill" style={{ fontWeight: 600 }}>{t('letterCategory')} {cleanCategory}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="dept-pill" style={{ fontWeight: 600 }}>{t('letterDept')} {departmentName}</span>
              </div>
            </div>
            <div className="statement-quote-box" style={{ marginTop: '8px', padding: '12px', background: '#f8fafc', borderLeft: '4px solid #0D6E6E', borderRadius: '4px' }}>
              <p className="statement-label" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                {t('letterStatement')}
              </p>
              <p className="statement-text" style={{ fontSize: '1rem', fontStyle: 'italic', color: '#0f172a', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                "{statementStr}"
              </p>
            </div>
          </div>

          {/* Section 3: Official Audit & Status History */}
          <div className="sheet-section-box">
            <h4 className="section-box-title">{t('letterSec3')}</h4>
            <ul className="audit-timeline-sheet" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {(complaint.statusHistory || []).map((h, i) => (
                <li key={i} style={{ padding: '6px 0', borderBottom: '1px dashed #e2e8f0', fontSize: '0.9rem' }}>
                  <span className="audit-date" style={{ fontWeight: 600, marginRight: '8px' }}>
                    {new Date(h.timestamp).toLocaleDateString(localeCode)} {new Date(h.timestamp).toLocaleTimeString(localeCode, { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="audit-status" style={{ marginRight: '8px', color: '#0D6E6E', fontWeight: 600 }}>
                    [{t(`statuses.${h.status}`) || h.status}]
                  </span>
                  <span className="audit-note" style={{ color: '#334155' }}>{h.note}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Signatory & Seal */}
          <div className="sheet-signatory-grid">
            <div className="signatory-col">
              <div className="qr-box-sim" aria-hidden="true">
                <div className="qr-pattern">
                  <span>[ QR / BOLSETU SECURE TICKET ]</span>
                  <small>ID: {complaint.id}</small>
                </div>
              </div>
              <p className="qr-caption">{t('letterQrCaption')}</p>
            </div>

            <div className="signatory-col text-right">
              <div className="official-stamp-box">
                <span className="stamp-circle">
                  {t('letterStampLine1')}<br />
                  {t('letterStampLine2')}<br />
                  {t('letterStampLine3')}
                </span>
              </div>
              <p className="signatory-title">{t('letterSignatoryTitle')}</p>
              <p className="signatory-sub">{t('letterSignatoryDesk')}</p>
            </div>
          </div>

          <div className="sheet-footer text-center">
            <p>{t('letterFooter')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}