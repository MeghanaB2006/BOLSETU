import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { IconCheckCircle } from './Icons.jsx';

export function ManualInputModal({ isOpen, onClose, onSubmit }) {
  const { t, language } = useLanguage();

  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('water_supply');
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState('');
  const [citizenName, setCitizenName] = useState('');
  const [citizenPhone, setCitizenPhone] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description.trim()) return;

    onSubmit({
      description: description.trim(),
      category,
      categoryLabel: t(`categories.${category}`),
      location: location.trim(),
      duration: duration.trim(),
      citizenName: citizenName.trim(),
      citizenPhone: citizenPhone.trim(),
      language
    });

    onClose();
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
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-manual-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="modal-manual-title" className="modal-title">
            {t('orTypeManually')}
          </h2>
          <button
            type="button"
            className="btn-modal-close"
            onClick={onClose}
            aria-label={t('cancel')}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="manual-form">
          {/* Category selection */}
          <div className="form-group">
            <label className="form-label" htmlFor="manual-category">
              {t('extractedCategory')} *
            </label>
            <div className="category-chips-grid" role="radiogroup">
              {categoryOptions.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="radio"
                  aria-checked={category === cat.id}
                  className={`btn-chip ${category === cat.id ? 'active' : ''}`}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="manual-desc">
              {t('recordedText')} *
            </label>
            <textarea
              id="manual-desc"
              rows={4}
              className="form-textarea"
              placeholder={t('speakNowPrompt')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Location & Duration */}
          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label" htmlFor="manual-location">
                {t('extractedLocation')}
              </label>
              <input
                id="manual-location"
                type="text"
                className="form-input"
                placeholder={t('locationPlaceholder')}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="form-group flex-1">
              <label className="form-label" htmlFor="manual-duration">
                {t('extractedDuration')}
              </label>
              <input
                id="manual-duration"
                type="text"
                className="form-input"
                placeholder={t('durationPlaceholder')}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
          </div>

          {/* Citizen Details */}
          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label" htmlFor="manual-name">
                {t('nameOptional')}
              </label>
              <input
                id="manual-name"
                type="text"
                className="form-input"
                placeholder={t('citizenNameDefault')}
                value={citizenName}
                onChange={(e) => setCitizenName(e.target.value)}
              />
            </div>

            <div className="form-group flex-1">
              <label className="form-label" htmlFor="manual-phone">
                {t('phoneOptional')}
              </label>
              <input
                id="manual-phone"
                type="tel"
                maxLength={10}
                className="form-input"
                placeholder={t('mobilePlaceholder')}
                value={citizenPhone}
                onChange={(e) => setCitizenPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn btn-primary" disabled={!description.trim()}>
              <IconCheckCircle size={20} />
              {t('confirmAndSubmit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
