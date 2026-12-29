import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { localePreference, rememberHint, setLocaleStorage, subscribeLocalePreference } from '../lib/localePreference';
import { homePaths, type HomeLanguage } from '../lib/routes';

const labels = {
  en: {
    name: 'English', nav: 'Language', hint: 'View this page in English', close: 'Close', never: 'Don’t suggest again',
    optIn: 'Remember dismissed language suggestions in this browser',
    note: 'Switching languages hides suggestions for 180 days. Closing one hides them until you uncheck this box or clear site data.',
    error: 'Could not save this setting. Check your browser’s storage permissions.',
  },
  es: {
    name: 'Español', nav: 'Idioma', hint: 'Ver esta página en español', close: 'Cerrar', never: 'No volver a sugerir',
    optIn: 'Recordar en este navegador si descarto las sugerencias de idioma',
    note: 'Al cambiar de idioma, se ocultan durante 180 días. Si cierras una sugerencia, no volverán a aparecer hasta que desmarques la casilla o borres los datos del sitio.',
    error: 'No se ha guardado el ajuste. Revisa los permisos de almacenamiento del navegador.',
  },
  de: {
    name: 'Deutsch', nav: 'Sprache', hint: 'Diese Seite auf Deutsch lesen', close: 'Schließen', never: 'Nicht mehr vorschlagen',
    optIn: 'In diesem Browser merken, wenn ich Sprachvorschläge ausblende',
    note: 'Nach einem Sprachwechsel pausieren die Vorschläge für 180 Tage. Wenn Sie einen Vorschlag schließen, bleiben sie ausgeblendet, bis Sie das Häkchen entfernen oder die Websitedaten löschen.',
    error: 'Speichern fehlgeschlagen. Bitte prüfen Sie die Speichereinstellungen Ihres Browsers.',
  },
};

type Props = { current: HomeLanguage };

function usePreference() {
  return useSyncExternalStore(subscribeLocalePreference, localePreference, () => null);
}

function choose(event: MouseEvent<HTMLAnchorElement>) {
  if (!event.defaultPrevented && event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    rememberHint('chosen');
  }
}

export function LanguageLinks({ current }: Props) {
  return (
    <nav className="ap-languages" aria-label={labels[current].nav}>
      {(Object.keys(homePaths) as HomeLanguage[]).map(lang => (
        <a key={lang} lang={lang} hrefLang={lang} href={homePaths[lang]} referrerPolicy="no-referrer" onClick={choose}
          aria-current={current === lang ? 'page' : undefined}>{labels[lang].name}</a>
      ))}
    </nav>
  );
}

// The native disclosure and its real links also work without JavaScript.
export function FooterLanguages({ current }: Props) {
  const preference = usePreference();
  const [failed, setFailed] = useState(false);
  const copy = labels[current];
  return (
    <div className="ap-language-settings">
      <LanguageMenu current={current} />
      {preference !== null && <>
        <label>
          <input type="checkbox" aria-describedby="ap-hint-note" checked={preference !== 'disabled'}
            onChange={e => setFailed(!setLocaleStorage(e.currentTarget.checked))} />
          {copy.optIn}
        </label>
        <small id="ap-hint-note">{copy.note}</small>
        {failed && <p role="status">{copy.error}</p>}
      </>}
    </div>
  );
}

function LanguageMenu({ current }: Props) {
  const menu = useRef<HTMLDetailsElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const [mobile, setMobile] = useState(false);
  const { nav, name, close } = labels[current];
  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)');
    const update = () => setMobile(media.matches && !!window.HTMLDialogElement?.prototype.showModal);
    const outside = (event: Event) => {
      if (menu.current?.open && !menu.current.contains(event.target as Node)) menu.current.open = false;
    };
    update();
    media.addEventListener('change', update);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      media.removeEventListener('change', update);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, []);
  if (mobile) return (
    <div className="ap-language-menu">
      <button type="button" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>{nav}: {name}</button>
      <dialog ref={sheet} aria-label={nav} onClick={event => {
        if (event.target === event.currentTarget) sheet.current?.close();
      }}>
        <div>
          <button type="button" onClick={() => sheet.current?.close()}>{close}</button>
          <LanguageLinks current={current} />
        </div>
      </dialog>
    </div>
  );
  return (
    <details ref={menu} className="ap-language-menu" onKeyDown={event => {
      if (event.key === 'Escape') {
        event.currentTarget.open = false;
        event.currentTarget.querySelector('summary')?.focus();
      }
    }}>
      <summary>{nav}: {name}</summary>
      <LanguageLinks current={current} />
    </details>
  );
}

export function suggestedLanguage(current: HomeLanguage, language: string) {
  const lang = language.toLowerCase().split('-')[0];
  if (lang === current) return null;
  return lang === 'es' || lang === 'de' || lang === 'en' ? lang : null;
}

export function LocaleHint({ current }: Props) {
  const [suggestion, setSuggestion] = useState<HomeLanguage | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const preference = usePreference();
  useEffect(() => {
    const refresh = () => setSuggestion(suggestedLanguage(current, navigator.language));
    refresh();
    window.addEventListener('languagechange', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('languagechange', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [current]);

  if (!suggestion || dismissed || preference === null || preference === 'muted') return null;
  const close = preference === 'enabled' ? labels[suggestion].never : labels[suggestion].close;
  return (
    <aside className="ap-language-hint no-print" lang={suggestion} aria-label={labels[suggestion].nav}>
      <a href={homePaths[suggestion]} hrefLang={suggestion} referrerPolicy="no-referrer" onClick={choose}>
        {labels[suggestion].hint}
      </a>
      <button type="button" aria-label={close} title={close} onClick={() => {
        if (preference === 'enabled') rememberHint('off');
        setDismissed(true);
        document.getElementById('main-content')?.focus({ preventScroll: true });
      }}>×</button>
    </aside>
  );
}
