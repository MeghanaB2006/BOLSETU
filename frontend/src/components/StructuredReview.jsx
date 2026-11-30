import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  IconCheckCircle,
  IconEdit,
  IconVolume,
  IconVolumeX,
  IconMapPin,
  IconClock,
  IconDroplet,
  IconTruck,
  IconTrash,
  IconZap,
  IconAlertCircle,
  IconSun
} from './Icons.jsx';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js';
import {
  formatCategory,
  formatDepartment,
  formatField
} from '../utils/formatters.js';

export function StructuredReview({
  extractedData,
  confirmationScript,
  onConfirm,
  onCancel,
  onEditField,
  isSubmitting = false
}) {
  const { t, getSpeechLangCode, language } = useLanguage();
  const { speak, stop, isSpeaking } = useSpeechSynthesis();

  const [isEditing, setIsEditing] = useState(false);
  const [editedLocation, setEditedLocation] = useState(extractedData.location || '');
  const [editedDuration, setEditedDuration] = useState(extractedData.duration || '');
  const [editedCategory, setEditedCategory] = useState(extractedData.category || 'water_supply');
  const [editedDescription, setEditedDescription] = useState(extractedData.description || '');
  const [editedPhone, setEditedPhone] = useState(extractedData.citizenPhone || '');

  const getCategoryIcon = (cat) => {
    const clean = (cat || '').replace(/^categories\./, '');
    switch (clean) {
      case 'water_supply': return <IconDroplet size={28} className="text-teal" />;
      case 'road_damage': return <IconTruck size={28} className="text-amber" />;
      case 'waste_management': return <IconTrash size={28} className="text-emerald" />;
      case 'electricity': return <IconZap size={28} className="text-yellow" />;
      case 'drainage_sanitation': return <IconAlertCircle size={28} className="text-blue" />;
      case 'street_lighting': return <IconSun size={28} className="text-orange" />;
      default: return <IconDroplet size={28} className="text-teal" />;
    }
  };

  const cleanCategoryLabel = formatCategory(extractedData.category, extractedData.categoryLabel, t);
  const cleanDepartment = formatDepartment(extractedData.department, extractedData.category, t);

  const handleReadAloud = () => {
    if (isSpeaking) {
      stop();
    } else {
      speak(confirmationScript, getSpeechLangCode());
    }
  };

  const handleSaveEdits = (e) => {
    e.preventDefault();
    onEditField({
      category: editedCategory,
      categoryLabel: formatCategory(editedCategory, null, t),
      location: editedLocation.trim(),
      duration: editedDuration.trim(),
      description: editedDescription.trim(),
      citizenPhone: editedPhone.trim()
    });
    setIsEditing(false);
  };

  const handleDirectPhoneChange = (val) => {
    const clean = val.replace(/\D/g, '').slice(0, 10);
    setEditedPhone(clean);
    onEditField({ citizenPhone: clean });
  };

  const categoryOptions = [
    { id: 'water_supply', label: t('categories.water_supply') },
    { id: 'road_damage', label: t('categories.road_damage') },
    { id: 'waste_management', label: t('categories.waste_management') },
    { id: 'electricity', label: t('categories.electricity') },
    { id: 'drainage_sanitation', label: t('categories.drainage_sanitation') },
    { id: 'street_lighting', label: t('categories.street_lighting') }
  ];

  return (
    <div className="review-card" role="region" aria-labelledby="review-title">
      <div className="review-header flex-between flex-wrap gap-2">
        <div>
          <div className="flex-align-center gap-2 mb-1">
            <span className="step-tag">{t('step3Title')}</span>
            {extractedData.extractionMode === 'ai_assisted' ? (
              <span className="badge badge-online">✨ {t('aiAssistedMode') || 'AI-Assisted Extraction'}</span>
            ) : (
              <span className="badge badge-offline">⚡ {t('zeroKeyMode') || 'Local Multi-lingual Engine (Zero-Key Mode)'}</span>
            )}
          </div>
          <h2 id="review-title" className="review-title">
            {t('confirmSummaryTitle')}
          </h2>
          <p className="review-subtitle">
            {t('confirmSummaryPrompt')}
          </p>
        </div>

        {/* Read Aloud Button */}
        <button
          type="button"
          className={`btn btn-audio-accent ${isSpeaking ? 'active' : ''}`}
          onClick={handleReadAloud}
          aria-label={isSpeaking ? t('stopAudio') : t('readAloud')}
        >
          {isSpeaking ? <IconVolumeX size={20} /> : <IconVolume size={20} />}
          <span>{isSpeaking ? t('stopAudio') : t('readAloud')}</span>
        </button>
      </div>

      {!isEditing ? (
        <div className="review-body">
          {/* Main Category Banner */}
          <div className="review-category-banner">
            <div className="cat-icon-box" aria-hidden="true">
              {getCategoryIcon(extractedData.category)}
            </div>
            <div className="cat-details">
              <span className="cat-caption">{t('extractedCategory')}</span>
              <h3 className="cat-heading">{cleanCategoryLabel}</h3>
              <span className="text-xs text-muted" style={{ display: 'block', marginTop: '2px' }}>
                🏛️ {t('assignedDepartment')}: {cleanDepartment}
              </span>
            </div>
            <div className={`urgency-tag urgency-${extractedData.urgency || 'medium'}`}>
              {t(`urgencyLevels.${extractedData.urgency || 'medium'}`)}
            </div>
          </div>

          {/* Key Extracted Details Grid */}
          <div className="review-grid">
            <div className="detail-item">
              <span className="detail-icon" aria-hidden="true">
                <IconMapPin size={22} />
              </span>
              <div className="detail-content">
                <span className="detail-label">{t('extractedLocation')}</span>
                <span className={`detail-value ${!extractedData.location ? 'text-muted' : ''}`}>
                  {formatField(extractedData.location, t)}
                </span>
              </div>
            </div>

            <div className="detail-item">
              <span className="detail-icon" aria-hidden="true">
                <IconClock size={22} />
              </span>
              <div className="detail-content">
                <span className="detail-label">{t('extractedDuration')}</span>
                <span className={`detail-value ${!extractedData.duration ? 'text-muted' : ''}`}>
                  {formatField(extractedData.duration, t)}
                </span>
              </div>
            </div>
          </div>

          {/* Speech Transcript */}
          <div className="review-transcript-box">
            <span className="transcript-label">{t('recordedText')}</span>
            <p className="transcript-text">"{extractedData.description}"</p>
          </div>

          {/* Optional Citizen Mobile Number Field on Review Screen */}
          <div className="form-group mt-3 p-3" style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <label className="form-label" htmlFor="review-citizen-phone" style={{ fontWeight: 600, color: 'var(--teal-900)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>📱</span> {t('mobileNumberLabel')}
            </label>
            <div className="flex-align-center gap-2">
              <span style={{ fontWeight: 600, color: 'var(--slate-600)' }}>+91</span>
              <input
                id="review-citizen-phone"
                type="tel"
                maxLength={10}
                className="form-input flex-1"
                placeholder={t('mobilePlaceholder')}
                value={editedPhone}
                onChange={(e) => handleDirectPhoneChange(e.target.value)}
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="review-actions flex-wrap gap-3 mt-4">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsEditing(true)}
              disabled={isSubmitting}
            >
              <IconEdit size={18} />
              <span>{t('editDetails')}</span>
            </button>

            <button
              type="button"
              className="btn btn-neutral"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              <span>{t('cancel')}</span>
            </button>

            <button
              type="button"
              className="btn btn-primary btn-confirm-submit"
              onClick={onConfirm}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="btn-spinner" />
                  <span>{t('processing')}</span>
                </>
              ) : (
                <>
                  <IconCheckCircle size={22} />
                  <span>{t('confirmAndSubmit')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* Edit Mode Form */
        <form onSubmit={handleSaveEdits} className="review-edit-form">
          <div className="form-group">
            <label className="form-label">{t('extractedCategory')}</label>
            <div className="category-chips-grid">
              {categoryOptions.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`btn-chip ${editedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setEditedCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">{t('extractedLocation')}</label>
              <input
                type="text"
                className="form-input"
                placeholder={t('locationPlaceholder')}
                value={editedLocation}
                onChange={(e) => setEditedLocation(e.target.value)}
              />
            </div>

            <div className="form-group flex-1">
              <label className="form-label">{t('extractedDuration')}</label>
              <input
                type="text"
                className="form-input"
                placeholder={t('durationPlaceholder')}
                value={editedDuration}
                onChange={(e) => setEditedDuration(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{t('mobileNumberLabel')}</label>
            <div className="flex-align-center gap-2">
              <span style={{ fontWeight: 600, color: 'var(--slate-600)' }}>+91</span>
              <input
                type="tel"
                maxLength={10}
                className="form-input flex-1"
                placeholder={t('mobilePlaceholder')}
                value={editedPhone}
                onChange={(e) => setEditedPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{t('recordedText')}</label>
            <textarea
              rows={3}
              className="form-textarea"
              value={editedDescription}
              onChange={(e) => setEditedDescription(e.target.value)}
            />
          </div>

          <div className="edit-form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsEditing(false)}
            >
              {t('cancel')}
            </button>
            <button type="submit" className="btn btn-primary">
              <IconCheckCircle size={18} />
              <span>{t('saveEdits')}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
