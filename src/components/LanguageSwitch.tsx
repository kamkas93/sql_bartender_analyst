import type { Lang } from '../i18n';

const options: Lang[] = ['pl', 'en'];

export function LanguageSwitch({ lang, onChange, label }: { lang: Lang; onChange: (l: Lang) => void; label: string }) {
  return (
    <div className="lang-switch" role="group" aria-label={label}>
      {options.map((l) => (
        <button
          key={l}
          className={l === lang ? 'active' : ''}
          aria-pressed={l === lang}
          onClick={() => onChange(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
