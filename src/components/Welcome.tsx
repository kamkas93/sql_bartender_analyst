import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Lang } from '../i18n';
import type { CharacterSprite } from '../levels/types';
import { CharacterAvatar } from './CharacterAvatar';
import { BASE_TIP, COLUMNS_PENALTY, HINT_PERCENT, PACK_MULTIPLIER } from '../game/tips';

const SEEN_KEY = 'sql-bartender-welcome-seen';

/** Czy gracz widział już okno powitalne (pokazujemy je tylko przy pierwszej wizycie). */
export function welcomeSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* ignorujemy */
  }
}

interface Step {
  sprite: CharacterSprite;
  speaker: string;
  text: string[];
}

/**
 * Tło fabularne. Każdy krok to jedna postać i jej wypowiedź.
 * Ostatni krok („Jak grać”) jest listą, a nie wypowiedzią.
 */
const content: Record<
  Lang,
  {
    title: string;
    steps: Step[];
    howTitle: string;
    how: string[];
    tipsTitle: string;
    tipsIntro: string;
    stars: string;
    tip: string;
    hints: string;
    hintRow: (n: number) => string;
    solutionRow: string;
    columnsRow: string;
    tipsNotes: string[];
    next: string;
    back: string;
    skip: string;
    start: string;
    close: string;
  }
> = {
  pl: {
    title: '🍸 Witaj w Primary Key Bar',
    steps: [
      {
        sprite: 'pani-halina',
        speaker: 'Pani Halina, managerka',
        text: [
          'O, jesteś! Nareszcie. Jestem Halina i od dwudziestu lat prowadzę ten bar.',
          'W zeszłym miesiącu szef kupił na wyprzedaży po upadłym startupie robota-barmana RX-8. Nalewa jak mistrz świata, nie męczy się, a napiwki zbiera do słoika z napisem „NA OLEJ”. Jest tylko jeden mały problem…',
        ],
      },
      {
        sprite: 'rx-8',
        speaker: 'Robo-barman RX-8',
        text: [
          'BZZT. DZIEŃ DOBRY. JESTEM RX-8.',
          'Znam każdy przepis, każdą butelkę na zapleczu i każde zamówienie z ostatnich dni. Wszystko trzymam w swojej bazie danych. Niestety rozumiem wyłącznie SQL. Gdy gość mówi „poproszę coś słodkiego”, moje obwody się przegrzewają. 💥',
        ],
      },
      {
        sprite: 'pani-halina',
        speaker: 'Pani Halina, managerka',
        text: [
          'Dlatego zatrudniłam Ciebie. Jesteś nowym operatorem robota: analitykiem za barem.',
          'Goście (i ja) mówimy po ludzku. Ty tłumaczysz to na zapytania SQL, a RX-8 robi resztę. Dobre zapytanie to zadowolony gość i napiwek, który dzielisz z robotem (spokojnie, on bierze tylko na olej). Złe zapytanie to iskrzący robot i wpis do mojego zeszytu. 📒 Zaczynamy pierwszą zmianę?',
        ],
      },
    ],
    tipsTitle: '💰 Napiwki',
    tipsIntro: 'Za każde zaliczone zadanie gość zostawia napiwek. Im trudniejsze zadanie, tym wyższy napiwek:',
    stars: 'Trudność',
    tip: 'Napiwek',
    hints: 'Ile dostajesz',
    hintRow: (n) => (n === 0 ? 'bez podpowiedzi' : `${n} ${n === 1 ? 'podpowiedź' : 'podpowiedzi'}`),
    solutionRow: 'gotowe rozwiązanie (ostatnia podpowiedź)',
    columnsRow: '„Pokaż kolumny wyniku”',
    tipsNotes: [
      `Poziom 2 płaci ×${String(PACK_MULTIPLIER[2]).replace('.', ',')}, poziom 3 ×${PACK_MULTIPLIER[3]}.`,
      'Napiwek dostajesz tylko za pierwsze zaliczenie zadania. Suma jest u góry ekranu.',
    ],
    howTitle: '📋 Jak grać',
    how: [
      '🙋 Przeczytaj, czego chce gość, i cel zadania oznaczony 🎯.',
      '🗄️ W panelu „Zaplecze” zobaczysz tabele i ich kolumny. Kliknij „pokaż”, żeby zobaczyć dane, albo „🗺️ Mapa zaplecza”, żeby zobaczyć, jak tabele są ze sobą połączone.',
      '⌨️ Napisz zapytanie i kliknij „▶ Podaj drinka” (albo Ctrl+Enter). „Tylko uruchom” pokazuje wynik bez oceniania.',
      '💡 Nie wiesz, jak dalej? Weź podpowiedź. Ostatnia pokazuje całe rozwiązanie, bez wstydu.',
      '💰 Za każde zadanie dostajesz napiwek: im trudniejsze, tym wyższy. Każda podpowiedź go zmniejsza, a gotowe rozwiązanie zeruje.',
      '✅ Zaliczone zadanie odblokowuje następne. Postęp zapisuje się w tej przeglądarce.',
    ],
    next: 'Dalej →',
    back: '← Wstecz',
    skip: 'Pomiń',
    start: '🍸 Zaczynam zmianę!',
    close: 'Zamknij',
  },
  en: {
    title: '🍸 Welcome to the Primary Key Bar',
    steps: [
      {
        sprite: 'pani-halina',
        speaker: 'Ms Halina, the manager',
        text: [
          'Oh, you are here! Finally. I am Halina and I have been running this bar for twenty years.',
          'Last month the boss bought RX-8, a robot bartender, at a closing-down sale of a failed startup. It pours like a world champion, never gets tired and collects tips in a jar labelled "OIL FUND". There is just one tiny problem…',
        ],
      },
      {
        sprite: 'rx-8',
        speaker: 'Robo-bartender RX-8',
        text: [
          'BZZT. GOOD EVENING. I AM RX-8.',
          'I know every recipe, every bottle in the backroom and every order from the last few days. I keep it all in my database. Unfortunately I only understand SQL. When a guest says "something sweet, please", my circuits overheat. 💥',
        ],
      },
      {
        sprite: 'pani-halina',
        speaker: 'Ms Halina, the manager',
        text: [
          'That is why I hired you. You are the robot\'s new operator: the analyst behind the bar.',
          'Guests (and I) speak human. You translate it into SQL queries and RX-8 does the rest. A good query means a happy guest and a tip you share with the robot (relax, it only takes enough for oil). A bad one means a sparking robot and a note in my notebook. 📒 Ready for your first shift?',
        ],
      },
    ],
    tipsTitle: '💰 Tips',
    tipsIntro: 'Every solved task earns a tip from the guest. The harder the task, the bigger the tip:',
    stars: 'Difficulty',
    tip: 'Tip',
    hints: 'You get',
    hintRow: (n) => (n === 0 ? 'no hints' : `${n} ${n === 1 ? 'hint' : 'hints'}`),
    solutionRow: 'ready-made solution (last hint)',
    columnsRow: '"Show result columns"',
    tipsNotes: [
      `Level 2 pays ×${PACK_MULTIPLIER[2]}, level 3 ×${PACK_MULTIPLIER[3]}.`,
      'You get a tip only the first time you solve a task. The total is at the top of the screen.',
    ],
    howTitle: '📋 How to play',
    how: [
      '🙋 Read what the guest wants and the goal marked with 🎯.',
      '🗄️ The "Backroom" panel lists the tables and their columns. Click "show" to see some data, or "🗺️ Backroom map" to see how the tables connect.',
      '⌨️ Write a query and click "▶ Serve the drink" (or Ctrl+Enter). "Just run" shows the result without grading.',
      '💡 Stuck? Take a hint. The last one shows the full solution, no shame.',
      '💰 Every task pays a tip: the harder it is, the bigger the tip. Each hint makes it smaller, and the ready-made solution zeroes it.',
      '✅ Each solved task unlocks the next one. Progress is saved in this browser.',
    ],
    next: 'Next →',
    back: '← Back',
    skip: 'Skip',
    start: '🍸 Start my shift!',
    close: 'Close',
  },
};

/** Okno powitalne z tłem fabularnym: kim jest gracz i dlaczego obsługuje robota. */
export function Welcome({
  lang,
  onClose,
  langSwitch,
  rulesFirst = false,
}: {
  lang: Lang;
  onClose: () => void;
  langSwitch?: ReactNode;
  /** Otwórz od razu na zasadach gry (przycisk „Zasady gry”), a nie na fabule. */
  rulesFirst?: boolean;
}) {
  const c = content[lang];
  // Kroki: fabuła (postacie), potem „Jak grać” i „Napiwki”.
  const total = c.steps.length + 2;
  const [step, setStep] = useState(rulesFirst ? c.steps.length : 0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const last = step === total - 1;

  const close = () => {
    markSeen();
    onClose();
  };

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const s = c.steps[step];
  return (
    <div className="welcome-backdrop" onClick={close}>
      <div
        className="welcome panel pixel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        tabIndex={-1}
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="welcome-close" onClick={close} aria-label={c.close} title={c.close}>
          ✕
        </button>
        <div className="welcome-head">
          <h2 id="welcome-title">{c.title}</h2>
          {langSwitch}
        </div>
        {s ? (
          <div className="bubble welcome-bubble" key={step}>
            <CharacterAvatar sprite={s.sprite} label={s.speaker} />
            <div className="bubble-text">
              <strong>{s.speaker}</strong>
              {s.text.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        ) : step === c.steps.length ? (
          <div className="welcome-how" key={step}>
            <h3>{c.howTitle}</h3>
            <ul>
              {c.how.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="welcome-how welcome-tips" key={step}>
            <h3>{c.tipsTitle}</h3>
            <p>{c.tipsIntro}</p>
            <div className="tips-tables">
              <table>
                <thead>
                  <tr>
                    <th>{c.stars}</th>
                    <th>{c.tip}</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(BASE_TIP).map(([d, zl]) => (
                    <tr key={d}>
                      <td className="stars">{'★'.repeat(Number(d))}</td>
                      <td>{zl} zł</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <table>
                <thead>
                  <tr>
                    <th>💡</th>
                    <th>{c.hints}</th>
                  </tr>
                </thead>
                <tbody>
                  {HINT_PERCENT.map((pct, n) => (
                    <tr key={n}>
                      <td>{c.hintRow(n)}</td>
                      <td>{pct}%</td>
                    </tr>
                  ))}
                  <tr>
                    <td>{c.solutionRow}</td>
                    <td>0%</td>
                  </tr>
                  <tr>
                    <td>{c.columnsRow}</td>
                    <td>−{COLUMNS_PENALTY}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {c.tipsNotes.map((n, i) => (
              <p key={i} className="muted small">
                {n}
              </p>
            ))}
          </div>
        )}
        <div className="welcome-dots" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={i === step ? 'on' : ''} />
          ))}
        </div>
        <div className="welcome-actions">
          {step > 0 ? (
            <button className="secondary" onClick={() => setStep(step - 1)}>
              {c.back}
            </button>
          ) : (
            <button className="secondary" onClick={close}>
              {c.skip}
            </button>
          )}
          {last ? (
            <button onClick={close}>{c.start}</button>
          ) : (
            <button onClick={() => setStep(step + 1)}>{c.next}</button>
          )}
        </div>
      </div>
    </div>
  );
}
