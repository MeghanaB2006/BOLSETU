import { useState, useEffect, useCallback } from 'react';
import { submitComplaint } from '../services/api.js';

const STORAGE_KEY = 'bolsetu_offline_drafts';

/**
 * useOfflineDrafts
 * Manages locally stored drafts when offline or low connectivity.
 * Truthful status: distinguishes local drafts from submitted backend records.
 */
export function useOfflineDrafts() {
  const [drafts, setDrafts] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  });

  const [isOnline, setIsOnline] = useState(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });

  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const saveDraftsToStorage = (updatedList) => {
    setDrafts(updatedList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.error('Failed to save offline drafts to localStorage', e);
    }
  };

  const saveDraft = useCallback((complaintData) => {
    const newDraft = {
      localDraftId: `DRAFT-${Date.now()}`,
      savedAt: new Date().toISOString(),
      isOfflineDraft: true,
      description: complaintData.description || '',
      category: complaintData.category || 'water_supply',
      categoryLabel: complaintData.categoryLabel || '',
      location: complaintData.location || '',
      duration: complaintData.duration || '',
      urgency: complaintData.urgency || 'medium',
      language: complaintData.language || 'te',
      citizenName: complaintData.citizenName || '',
      citizenPhone: complaintData.citizenPhone || ''
    };

    const updated = [newDraft, ...drafts];
    saveDraftsToStorage(updated);
    return newDraft;
  }, [drafts]);

  const deleteDraft = useCallback((localDraftId) => {
    const updated = drafts.filter(d => d.localDraftId !== localDraftId);
    saveDraftsToStorage(updated);
  }, [drafts]);

  const syncSingleDraft = useCallback(async (localDraftId) => {
    const draft = drafts.find(d => d.localDraftId === localDraftId);
    if (!draft) return { success: false, error: 'Draft not found' };

    try {
      setIsSyncing(true);
      const res = await submitComplaint({
        description: draft.description,
        category: draft.category,
        categoryLabel: draft.categoryLabel,
        location: draft.location,
        duration: draft.duration,
        urgency: draft.urgency,
        language: draft.language,
        citizenName: draft.citizenName,
        citizenPhone: draft.citizenPhone
      });

      // Remove from drafts once successfully submitted
      deleteDraft(localDraftId);
      setIsSyncing(false);
      return { success: true, complaint: res.complaint };
    } catch (err) {
      setIsSyncing(false);
      return { success: false, error: err.message };
    }
  }, [drafts, deleteDraft]);

  const syncAllDrafts = useCallback(async () => {
    if (!drafts.length) return { synced: 0, failed: 0 };

    setIsSyncing(true);
    let synced = 0;
    let failed = 0;
    const remaining = [];

    for (const d of drafts) {
      try {
        await submitComplaint({
          description: d.description,
          category: d.category,
          categoryLabel: d.categoryLabel,
          location: d.location,
          duration: d.duration,
          urgency: d.urgency,
          language: d.language,
          citizenName: d.citizenName,
          citizenPhone: d.citizenPhone
        });
        synced++;
      } catch (err) {
        failed++;
        remaining.push(d);
      }
    }

    saveDraftsToStorage(remaining);
    setIsSyncing(false);
    return { synced, failed };
  }, [drafts]);

  return {
    drafts,
    isOnline,
    isSyncing,
    saveDraft,
    deleteDraft,
    syncSingleDraft,
    syncAllDrafts
  };
}
