const KEY = 'sql-bartender-progress-v1';

export interface Progress {
  solved: string[];
  current: number;
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Progress;
  } catch {
    /* brak dostępu do localStorage — zaczynamy od zera */
  }
  return { solved: [], current: 0 };
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignorujemy */
  }
}
