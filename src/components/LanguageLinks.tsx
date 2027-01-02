import { startTransition, useEffect, useRef, useState, type MouseEvent } from 'react';
import { localePreference, rememberHint, setLocaleStorage, subscribeLocalePreference } from '../lib/localePreference';
import { homePaths, type HomeLanguage } from '../lib/routes';
import '../styles/language-links.css';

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
    error: 'No se pudo guardar el ajuste. Revisa los permisos de almacenamiento del navegador.',
  },
  de: {
    name: 'Deutsch', nav: 'Sprache', hint: 'Diese Seite auf Deutsch lesen', close: 'Schließen', never: 'Nicht mehr vorschlagen',
    optIn: 'In diesem Browser merken, wenn ich Sprachvorschläge ausblende',
    note: 'Nach einem Sprachwechsel pausieren die Vorschläge für 180 Tage. Wenn Sie einen Vorschlag schließen, bleiben sie ausgeblendet, bis Sie das Häkchen entfernen oder die Websitedaten löschen.',
    error: 'Speichern fehlgeschlagen. Bitte prüfen Sie die Speichereinstellungen Ihres Browsers.',
  },
  fr: {
    name: 'Français', nav: 'Langue', hint: 'Lire cette page en français', close: 'Fermer', never: 'Ne plus proposer',
    optIn: 'Mémoriser dans ce navigateur les suggestions de langue masquées',
    note: 'Un changement de langue masque les suggestions pendant 180 jours. En fermer une les masque jusqu’à ce que vous décochiez cette case ou effaciez les données du site.',
    error: 'Impossible d’enregistrer ce réglage. Vérifiez les permissions de stockage de votre navigateur.',
  },
  ja: {
    name: '日本語', nav: '言語', hint: 'このページを日本語で読む', close: '閉じる', never: '今後表示しない',
    optIn: '閉じた言語の案内をこのブラウザで記憶する',
    note: '言語を切り替えると案内は180日間非表示になります。案内を閉じると、このチェックを外すかサイトデータを消去するまで再表示されません。',
    error: '設定を保存できませんでした。ブラウザのストレージ設定をご確認ください。',
  },
  pt: {
    name: 'Português (BR)', nav: 'Idioma', hint: 'Ver esta página em português (Brasil)', close: 'Fechar', never: 'Não sugerir novamente',
    optIn: 'Lembrar neste navegador quando eu ocultar sugestões de idioma',
    note: 'Trocar de idioma oculta as sugestões por 180 dias. Fechar uma sugestão mantém o aviso oculto até desmarcar esta opção ou limpar os dados do site.',
    error: 'Não foi possível salvar esta configuração. Verifique as permissões de armazenamento do navegador.',
  },
};

type Props = { current: HomeLanguage };

function usePreference() {
  const [pref, setPref] = useState<ReturnType<typeof localePreference> | null>(null);
  useEffect(() => {
    const sync = () => {
      const next = localePreference();
      startTransition(() => {
        setPref((prev) => (prev === next ? prev : next));
      });
    };
    sync();
    return subscribeLocalePreference(sync);
  }, []);
  return pref;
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
        <a
          key={lang}
          lang={lang === 'pt' ? 'pt-BR' : lang}
          hrefLang={lang === 'pt' ? 'pt-BR' : lang}
          href={homePaths[lang]}
          referrerPolicy="no-referrer"
          onClick={choose}
          aria-current={current === lang ? 'page' : undefined}
        >
          {labels[lang].name}
        </a>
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
    const update = () => {
      const next = media.matches && !!window.HTMLDialogElement?.prototype.showModal;
      startTransition(() => {
        setMobile((prev) => (prev === next ? prev : next));
      });
    };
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

export function suggestedLanguage(current: HomeLanguage, language: string): HomeLanguage | null {
  const lang = language.toLowerCase().split('-')[0];
  if (lang === current) return null;
  return Object.hasOwn(homePaths, lang) ? (lang as HomeLanguage) : null;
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
