import React from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  IconWifiOff,
  IconCheckCircle,
  IconTrash,
  IconClock,
  IconMapPin
} from './Icons.jsx';
import {
  formatCategory,
  formatField
} from '../utils/formatters.js';

export function OfflineDrafts({
  drafts,
  isOnline,
  isSyncing,
  onSyncSingle,
  onSyncAll,
  onDeleteDraft,
  onResumeDraft
}) {
  const { t } = useLanguage();

  return (
    <div className="offline-drafts-container" role="region" aria-labelledby="offline-heading">
      <div className="drafts-header flex-between flex-wrap gap-3">
        <div>
          <h2 id="offline-heading" className="drafts-title">
            <IconWifiOff size={24} className="text-amber inline mr-2" />
            {t('offlineTitle')}
          </h2>
          <p className="drafts-subtitle">
            {t('offlineNotice')}
          </p>
        </div>

        {drafts.length > 0 && isOnline && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onSyncAll}
            disabled={isSyncing}
          >
            <IconCheckCircle size={18} />
            <span>{isSyncing ? t('processing') : t('syncAllBtn')}</span>
          </button>
        )}
      </div>

      {/* Connectivity Banner */}
      <div className={`connectivity-status-box ${isOnline ? 'online' : 'offline'}`}>
        <span className="dot-pulse" aria-hidden="true" />
        <span>
          {isOnline
            ? t('connectedNotice')
            : t('disconnectedNotice')}
        </span>
      </div>

      {drafts.length === 0 ? (
        <div className="empty-drafts-card text-center py-8">
          <p className="empty-text text-muted">{t('noDrafts')}</p>
        </div>
      ) : (
        <div className="drafts-list mt-4">
          {drafts.map((d) => (
            <div key={d.localDraftId} className="draft-item-card">
              <div className="draft-header flex-between flex-wrap gap-2">
                <div>
                  <span className="draft-badge-offline">{t('offlineDraftBadge')}</span>
                  <h3 className="draft-category">{formatCategory(d.category, d.categoryLabel, t)}</h3>
                </div>
                <span className="draft-date">
                  {t('savedAt')}: {new Date(d.savedAt).toLocaleDateString()} {new Date(d.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <p className="draft-desc">"{d.description}"</p>

              <div className="draft-meta-row flex-wrap gap-3">
                {d.location && (
                  <span className="draft-meta-item">
                    <IconMapPin size={16} /> {formatField(d.location, t)}
                  </span>
                )}
                {d.duration && (
                  <span className="draft-meta-item">
                    <IconClock size={16} /> {formatField(d.duration, t)}
                  </span>
                )}
              </div>

              <div className="draft-actions flex-wrap gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onSyncSingle(d.localDraftId)}
                  disabled={isSyncing || !isOnline}
                  title={!isOnline ? t('disconnectedNotice') : ''}
                >
                  <IconCheckCircle size={16} />
                  <span>{t('syncBtn')}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onResumeDraft(d)}
                >
                  <span>{t('resumeDraft')}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => onDeleteDraft(d.localDraftId)}
                  aria-label={t('deleteDraft')}
                >
                  <IconTrash size={16} />
                  <span>{t('deleteDraft')}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
