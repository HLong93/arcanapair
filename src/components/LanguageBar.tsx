import { startTransition, useEffect, useState } from 'react';
import { Globe2, X } from 'lucide-react';
import { landingLanguages, type LandingLanguage } from '../lib/routes';
import '../styles/languages.css';

const preference = 'arcanapair.languages.hidden';

export function LanguageBar({ current = landingLanguages[0] }: { current?: LandingLanguage }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(preference) === '1') {
        startTransition(() => setHidden(true));
      }
    } catch { /* Ignore storage restrictions. */ }
  }, []);

  function toggle() {
    setHidden(!hidden);
    try {
      if (hidden) localStorage.removeItem(preference);
      else localStorage.setItem(preference, '1');
    } catch { /* Keep the toggle usable even when persistence is blocked. */ }
  }

  return (
    <nav aria-label={current.menu} className="ap-languages no-print">
      {!hidden && landingLanguages.map(({ code, label, path }) => (
        <a key={code} href={path} lang={code} hrefLang={code} aria-current={code === current.code ? 'page' : undefined}>
          {label}
        </a>
      ))}
      <button type="button" onClick={toggle} aria-expanded={!hidden} aria-label={hidden ? current.menu : current.close}>
        {hidden ? <><Globe2 size={16} />{current.menu}</> : <X size={16} />}
      </button>
    </nav>
  );
}
