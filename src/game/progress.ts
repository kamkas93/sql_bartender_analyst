const KEY = 'sql-bartender-progress-v1';

import type { Aids } from './tips';

export interface Progress {
  solved: string[];
  current: number;
  /** Napiwek (zł) zdobyty za każde zaliczone zadanie. */
  tips?: Record<string, number>;
  /** Pomoc użyta w zadaniu (podpowiedzi, kolumny); zapisana, żeby nie dało się jej „wyzerować” wyjściem z zadania. */
  aids?: Record<string, Aids>;
  /** Zaliczone zapytanie gracza w każdym zadaniu (wstawiane do edytora w kolejnych zadaniach). */
  queries?: Record<string, string>;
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
