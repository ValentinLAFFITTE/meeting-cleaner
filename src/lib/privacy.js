// Outils « vie privée » partagés entre le générateur et la page des mentions légales.

export const LOCAL_STORAGE_KEYS = [
  'meeting_activeSessionId',
  'meeting_rawText',
  'meeting_rawHtml',
  'meeting_title',
  'meeting_participants',
  'meeting_absents',
  'meeting_items',
  'meeting_savedSessions',
  'meeting_dictationInfoAck'
];

/** Efface toutes les données MeetClean stockées dans ce navigateur. */
export function clearLocalData() {
  LOCAL_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
}

/**
 * Réaffiche le bandeau de consentement Google (CMP) pour modifier ou retirer son choix.
 * Appelle onUnavailable si le gestionnaire n'a pas pu se charger (bloqueur de publicité…).
 */
export function openCookieSettings(onUnavailable) {
  const fc = window.googlefc;
  if (fc && typeof fc.showRevocationMessage === 'function') {
    fc.showRevocationMessage();
    return;
  }
  if (fc && Array.isArray(fc.callbackQueue)) {
    fc.callbackQueue.push(() => fc.showRevocationMessage && fc.showRevocationMessage());
  }
  if (onUnavailable) onUnavailable();
}
