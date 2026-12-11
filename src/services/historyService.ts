import type { SavedDocument, UserPreferences } from '../types/inscription';

const HISTORY_KEY = 'prachina_kannada_history_v2';
const PREFS_KEY = 'prachina_kannada_prefs_v2';
const MAX_RECORDS = 20;

export function loadHistory(): SavedDocument[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryRecord(record: SavedDocument): SavedDocument[] {
  const existing = loadHistory().filter((item) => item.id !== record.id);
  const updated = [record, ...existing].slice(0, MAX_RECORDS);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    const compact = updated.map((item, idx) =>
      idx > 2 ? { ...item, imagePreviewDataUrl: '' } : item
    );
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function deleteHistoryRecord(id: string): SavedDocument[] {
  const updated = loadHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearAllHistory(): SavedDocument[] {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
  return [];
}

const DEFAULT_PREFS: UserPreferences = {
  language: 'en',
  theme: 'dark',
  favouriteInscriptionIds: ['halmidi-shasana'],
};

export function loadUserPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      language: parsed.language === 'kn' ? 'kn' : 'en',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      favouriteInscriptionIds: Array.isArray(parsed.favouriteInscriptionIds)
        ? parsed.favouriteInscriptionIds
        : DEFAULT_PREFS.favouriteInscriptionIds,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveUserPreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore
  }
}
