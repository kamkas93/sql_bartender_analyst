import { useEffect, useState } from 'react';
import type { CharacterSprite } from '../levels/types';

/**
 * Klatki pixel art postaci leżą w public/sprites/characters/<postać>/ (PNG 32×32).
 * Żeby podmienić grafikę, wystarczy nadpisać pliki o tych samych nazwach.
 */
export const CHARACTER_FRAMES = ['idle', 'blink', 'gesture1', 'gesture2'] as const;
type Frame = (typeof CHARACTER_FRAMES)[number];

const spriteUrl = (sprite: CharacterSprite, f: Frame) =>
  `${import.meta.env.BASE_URL}sprites/characters/${sprite}/${f}.png`;

/** Długość jednej klatki (ms). */
const FRAME_MS = 250;
/**
 * Pętla animacji: postać zaczyna od gestu (macha, uśmiecha się…), potem stoi, mruga i znów gestykuluje.
 * Jedna pętla trwa ok. 5 s.
 */
const LOOP: Frame[] = [
  'gesture1', 'gesture2', 'gesture1', 'gesture2', 'gesture1',
  'idle', 'idle', 'idle', 'idle', 'idle', 'idle', 'blink',
  'idle', 'idle', 'idle', 'idle', 'idle', 'idle', 'idle', 'blink',
];

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Animowana postać pixel art (np. w dymku z wypowiedzią). */
export function CharacterAvatar({ sprite, label }: { sprite: CharacterSprite; label: string }) {
  const still = reducedMotion();
  const [step, setStep] = useState(0);

  // Wczytujemy wszystkie klatki od razu, żeby animacja nie mrugała.
  useEffect(() => {
    CHARACTER_FRAMES.forEach((f) => {
      new Image().src = spriteUrl(sprite, f);
    });
    setStep(0);
  }, [sprite]);

  useEffect(() => {
    if (still) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % LOOP.length), FRAME_MS);
    return () => window.clearInterval(id);
  }, [still, sprite]);

  const frame: Frame = still ? 'idle' : LOOP[step];
  return (
    <img
      className="character-sprite"
      src={spriteUrl(sprite, frame)}
      alt={label}
      width={32}
      height={32}
      draggable={false}
    />
  );
}
