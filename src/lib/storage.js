/* These keys predate the React version. Changing them would lose people's progress. */
const PROGRESS = 'ielts-word-lab-v1';
const DAYS = 'ielts-word-lab-days'; // word key -> the day its status last changed
const PREFS = 'ielts-word-lab-prefs';

function read(key) {
  try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { return {}; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode or full: keep going unsaved */ }
}

export const loadProgress = () => read(PROGRESS);
export const saveProgress = (p) => write(PROGRESS, p);

export const loadDays = () => read(DAYS);
export const saveDays = (d) => write(DAYS, d);

export const loadPrefs = () => read(PREFS);
export const savePrefs = (patch) => write(PREFS, { ...read(PREFS), ...patch });

/* The status filter each deck was left on. Before decks existed it was saved at the top level. */
export function loadStatusFilter(deckId) {
  const prefs = loadPrefs();
  return (prefs.decks?.[deckId] || (deckId === 'easy' ? prefs : {})).status;
}
export const saveStatusFilter = (deckId, status) => savePrefs({ decks: { ...loadPrefs().decks, [deckId]: { status } } });
