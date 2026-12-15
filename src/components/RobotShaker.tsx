import { useEffect, useState } from 'react';
import type { Lang } from '../i18n';

export type RobotMood = 'success' | 'fail' | 'neutral';

/** Jedno „podanie” robota: id zmienia się przy każdym uruchomieniu, żeby animacja ruszyła od nowa. */
export interface RobotShow {
  id: number;
  mood: RobotMood;
}

/**
 * Klatki pixel art robota leżą w public/sprites/robot/ (PNG, kwadrat, np. 32×32).
 * Żeby podmienić grafikę, wystarczy nadpisać pliki o tych samych nazwach.
 */
export const ROBOT_FRAMES = ['idle', 'shake1', 'shake2', 'success', 'fail'] as const;
type Frame = (typeof ROBOT_FRAMES)[number];
const spriteUrl = (f: Frame) => `${import.meta.env.BASE_URL}sprites/robot/${f}.png`;

/** Ile razy zmienia się klatka potrząsania i jak długo trwa jedna klatka. */
const SHAKE_STEPS = 6;
const SHAKE_MS = 120;
/** Po tym czasie (ms) robot pokazuje wynik; CSS używa tej samej wartości (0.75s). */
export const RESULT_AT_MS = SHAKE_STEPS * SHAKE_MS + 30;

const finalFrame: Record<RobotMood, Frame> = { success: 'success', fail: 'fail', neutral: 'idle' };

const labels = {
  pl: { shaking: 'Szejkuję…', success: 'Gotowe!', fail: 'BZZT!', neutral: 'Podane!' },
  en: { shaking: 'Shaking…', success: 'Nailed it!', fail: 'BZZT!', neutral: 'Served!' },
};

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Mały robot z shakerem, który pojawia się na chwilę po uruchomieniu zapytania:
 * najpierw potrząsa shakerem (klatki shake1/shake2), potem pokazuje wynik (success, fail albo idle).
 * Nie blokuje gry (pointer-events: none) i sam znika po ok. 2 s.
 */
export function RobotShaker({ show, lang }: { show: RobotShow | null; lang: Lang }) {
  // Wczytujemy klatki od razu, żeby animacja nie mrugała przy pierwszym uruchomieniu.
  useEffect(() => {
    ROBOT_FRAMES.forEach((f) => {
      new Image().src = spriteUrl(f);
    });
  }, []);
  if (!show) return null;
  return <RobotToast key={show.id} mood={show.mood} lang={lang} />;
}

function RobotToast({ mood, lang }: { mood: RobotMood; lang: Lang }) {
  const still = reducedMotion();
  const [step, setStep] = useState(still ? SHAKE_STEPS : 0);
  useEffect(() => {
    if (step >= SHAKE_STEPS) return;
    const id = window.setTimeout(() => setStep((s) => s + 1), SHAKE_MS);
    return () => window.clearTimeout(id);
  }, [step]);
  const frame: Frame = step < SHAKE_STEPS ? (step % 2 === 0 ? 'shake1' : 'shake2') : finalFrame[mood];
  const l = labels[lang];
  return (
    <div className={`robot-shaker pixel ${mood}`} role="status" aria-live="polite">
      <div className="rs-stage">
        <img className="rs-sprite" src={spriteUrl(frame)} alt="" draggable={false} />
        {mood === 'success' && (
          <span className="rs-confetti" aria-hidden="true">
            <i /><i /><i /><i /><i /><i />
          </span>
        )}
      </div>
      <span className="rs-text">
        <span className="rs-shaking">{l.shaking}</span>
        <span className="rs-result">{l[mood]}</span>
      </span>
    </div>
  );
}
