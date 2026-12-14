import type { Level } from '../levels/types';

/**
 * Napiwki: nagroda za zadanie zależy od trudności i od tego, ile pomocy użył gracz.
 * Skala zaakceptowana przez Kamila (grudzień 2026).
 */

/** Napiwek bazowy (100%) w zł za poziom trudności 1–5. */
export const BASE_TIP: Record<number, number> = { 1: 5, 2: 10, 3: 20, 4: 35, 5: 50 };
/** Mnożnik poziomu: w trudniejszych poziomach gwiazdki znaczą więcej. */
export const PACK_MULTIPLIER: Record<number, number> = { 1: 1, 2: 1.5, 3: 2 };
/** Procent napiwku po 0, 1, 2, 3 zwykłych podpowiedziach (bez ostatniej, która jest rozwiązaniem). */
export const HINT_PERCENT = [100, 70, 40, 20];
/** O ile punktów procentowych spada napiwek po „Pokaż kolumny wyniku”. */
export const COLUMNS_PENALTY = 10;

/** Pomoc, z której gracz skorzystał w zadaniu. */
export interface Aids {
  hints: number;
  columns: boolean;
}

export const baseTip = (level: Pick<Level, 'difficulty' | 'pack'>) =>
  (BASE_TIP[level.difficulty] ?? 0) * (PACK_MULTIPLIER[level.pack] ?? 1);

/** Procent napiwku. Obejrzenie ostatniej podpowiedzi (gotowe rozwiązanie) daje 0%. */
export function tipPercent(hintCount: number, aids: Aids): number {
  if (hintCount > 0 && aids.hints >= hintCount) return 0;
  const p = HINT_PERCENT[Math.min(aids.hints, HINT_PERCENT.length - 1)] - (aids.columns ? COLUMNS_PENALTY : 0);
  return Math.max(0, aids.hints >= HINT_PERCENT.length ? 0 : p);
}

/** Napiwek w zł (zaokrąglony do pełnych złotych). */
export const tipAmount = (level: Pick<Level, 'difficulty' | 'pack' | 'hints'>, aids: Aids) =>
  Math.round((baseTip(level) * tipPercent(level.hints.length, aids)) / 100);
