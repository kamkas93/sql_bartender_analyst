import type { Lang } from '../i18n';
import seedPl from './seed.sql?raw';
import seedEn from './seed.en.sql?raw';

/** Dane startowe w obu językach (generowane przez tools/generate-seeds.py). */
export const seeds: Record<Lang, string> = { pl: seedPl, en: seedEn };
