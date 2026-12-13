/**
 * Odblokowywanie zadań: zadanie otwiera się dopiero po rozwiązaniu poprzedniego.
 * Tryb DEV (dla autora gry) odblokowuje wszystko. Jest dostępny automatycznie
 * w `npm run dev`, a w wersji zbudowanej tylko z parametrem w adresie: ?dev=1.
 */
const DEV_KEY = 'sql-bartender-dev';

export function devAvailable(): boolean {
  if (import.meta.env.DEV) return true;
  try {
    return new URLSearchParams(window.location.search).get('dev') === '1';
  } catch {
    return false;
  }
}

/** Domyślnie włączony, gdy dostępny; autor może go wyłączyć, żeby zagrać jak gracz. */
export function loadDevMode(): boolean {
  if (!devAvailable()) return false;
  try {
    return localStorage.getItem(DEV_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveDevMode(on: boolean) {
  try {
    localStorage.setItem(DEV_KEY, on ? 'on' : 'off');
  } catch {
    /* ignorujemy */
  }
}

export function isUnlocked(levels: { id: string }[], i: number, solved: Set<string>, devMode: boolean): boolean {
  return devMode || i === 0 || solved.has(levels[i].id) || solved.has(levels[i - 1].id);
}
