// Optional GA4 and Microsoft Clarity on public pages only. Never load in preview builds.
(() => {
  const tag = document.currentScript;
  // v2 covered vendors only. Carry refusals forward, never broaden an old opt-in.
  const key = 'analytics-choice-v3';
  const blocked = () => location.hostname !== 'arcanapair.com' || location.search || location.hash ||
    /\b(room|invite|report|checkout|profile|account|vault|payment|private|share)\b/i.test(location.pathname) ||
    navigator.globalPrivacyControl || [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => /^(1|yes)$/i.test(v)) ||
    window.__SHIPSITE_ANALYTICS_CONSENT__ === false || window.__shipsiteAnalyticsConsent === false;
  if (blocked() || window.clarity || !tag) return;

  const claritySrc = tag.dataset.clarity;
  const fallbackGa4 = tag.dataset.ga4;
  let active = false;
  let initialized = false;
  let pendingRefusal = false;
  let id = '';
  let copy = null;
  let panel = null;

  function resolveId() {
    if (id) return id;
    // The template is inert. Read its stream ID and load the tag only through
    // our first-party gateway after consent. Older cached pages use data-ga4.
    const source = document.getElementById('analytics-google-tag')?.content?.querySelector('script[src]');
    id = (source ? new URL(source.src).searchParams.get('id') : fallbackGa4) || '';
    return id;
  }

  function getCopy() {
    if (copy) return copy;
    copy = {
      es: {
        label: 'Analítica opcional', settings: 'Configurar la analítica', allow: 'Aceptar', decline: 'Rechazar', details: 'Detalles',
        short: 'Cookies de analítica (GA4 y Clarity).',
        prompt: '¿Permites que Google Analytics cuente las visitas y el uso de las herramientas y que Microsoft Clarity registre interacciones con datos enmascarados para crear mapas de calor y reproducir sesiones? Ambos usan cookies de análisis. Puedes cambiar tu elección aquí en cualquier momento.',
      },
      de: {
        label: 'Optionale Webanalyse', settings: 'Analyseeinstellungen', allow: 'Zustimmen', decline: 'Ablehnen', details: 'Details',
        short: 'Optionale Analyse-Cookies (GA4 & Clarity).',
        prompt: 'Darf Google Analytics Besuche und die Nutzung der Rechner zählen und Microsoft Clarity Interaktionen mit maskierten Daten für Heatmaps und Sitzungswiedergaben aufzeichnen? Beide Dienste verwenden Analyse-Cookies. Sie können Ihre Auswahl hier jederzeit ändern.',
      },
      fr: {
        label: 'Mesure d’audience facultative', settings: 'Paramètres de mesure d’audience', allow: 'Accepter', decline: 'Refuser', details: 'Détails',
        short: 'Cookies d’audience (GA4 et Clarity).',
        prompt: 'Autorisez-vous Google Analytics à mesurer les visites et l’utilisation des outils, et Microsoft Clarity à enregistrer les interactions masquées pour créer des cartes de chaleur et rejouer les sessions ? Ces services utilisent des cookies de mesure d’audience. Vous pouvez modifier votre choix ici à tout moment.',
      },
      ja: {
        label: 'アクセス解析（任意）', settings: 'アクセス解析の設定', allow: '許可する', decline: '許可しない', details: '詳細',
        short: '任意の解析 Cookie（GA4・Clarity）。',
        prompt: 'Google アナリティクスによる訪問数とツールの利用状況の集計、および Microsoft Clarity によるヒートマップとセッション再生のためのマスキング済みの操作記録を許可しますか？ どちらも解析用の Cookie を使用します。設定はここでいつでも変更できます。',
      },
      pt: {
        label: 'Análise opcional', settings: 'Configurações de análise', allow: 'Permitir', decline: 'Recusar', details: 'Detalhes',
        short: 'Cookies de análise (GA4 e Clarity).',
        prompt: 'Você permite que o Google Analytics conte as visitas e o uso das ferramentas e que o Microsoft Clarity registre interações com dados mascarados para mapas de calor e reprodução de sessões? Ambos usam cookies de análise. Você pode alterar sua escolha aqui a qualquer momento.',
      },
    }[document.documentElement.lang] || {
      label: 'Optional analytics', settings: 'Analytics settings', allow: 'Allow', decline: 'Decline', details: 'Details',
      short: 'Optional analytics cookies (GA4 & Clarity).',
      prompt: 'Allow anonymous counts of demo use, report views, clicks and checkout redirects, Google Analytics for visits and tool use, and Microsoft Clarity for masked interactions, heatmaps and replay? Both use analytics cookies. You can change this here anytime.',
    };
    return copy;
  }

  function ensurePanel() {
    if (panel) return panel;
    // Static layout & theme rules live in the compiled stylesheet (src/index.css) to avoid
    // runtime <style> injection or inline cssText churn causing forced full-page style recalcs.
    panel = document.createElement('aside');
    panel.className = 'ap-analytics-choice';
    panel.setAttribute('aria-label', getCopy().label);
    return panel;
  }

  function enableGoogle() {
    const streamId = resolveId();
    if (!/^G-[0-9A-Z]{10}$/.test(streamId) || window.gtag) return;
    const layer = window.dataLayer ||= [];
    function push() { layer.push(arguments); }
    // Only forward known milestones. No form values, page titles, query strings or referrers.
    const safe = {page_location: location.origin + '/', page_title: location.hostname, page_referrer: ''};
    const events = new Set(['task_start', 'task_complete', 'task_error', 'export', 'tool_job']);
    window.gtag = (command, name) => {
      if (active && !blocked() && command === 'event' && events.has(name))
        push('event', name, {...safe, send_to: streamId});
    };
    push('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    push('js', new Date());
    push('config', streamId, {...safe, allow_google_signals:false, allow_ad_personalization_signals:false, allow_enhanced_conversions:false, send_page_view:true});
    // The gateway already sends the initial view. Do not send a second one.
    loadTag(0);
  }

  function loadTag(attempt) {
    if (!active || blocked()) return;
    const loader = document.createElement('script');
    loader.async = true;
    loader.referrerPolicy = 'origin';
    loader.src = '/metrics/';
    if (attempt === 0) loader.onerror = () => window.setTimeout(() => loadTag(1), 1800);
    document.head.append(loader);
  }

  function button(label, action, target, cls = 'ap-analytics-btn') {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = cls;
    el.textContent = label;
    el.onclick = action;
    target.append(el);
    return el;
  }

  function clearAnalyticsCookies() {
    try {
      for (const part of document.cookie.split(';')) {
        const name = part.split('=')[0].trim();
        if (!/^(?:_ga(?:_[A-Z0-9]+)?|_gid|_gat(?:_[A-Za-z0-9_]+)?|_clck|_clsk)$/.test(name)) continue;
        const expire = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        document.cookie = expire;
        document.cookie = expire + '; Domain=' + location.hostname;
      }
    } catch { /* The browser may disable site storage. */ }
  }

  function attachPanel() {
    const host = ensurePanel();
    if (!host.isConnected && document.body) document.body.append(host);
  }

  function choose(allow) {
    const host = ensurePanel();
    const strings = getCopy();
    try { localStorage.setItem(key, allow ? 'yes' : 'no'); } catch {}
    window.dispatchEvent(new Event('arcanapair:analytics-choice'));
    host.replaceChildren();
    host.className = 'ap-analytics-choice';
    if (!allow) clearAnalyticsCookies();
    if (allow && !blocked() && !active && !window.clarity) {
      active = true;
      enableGoogle();
      document.body.setAttribute('data-clarity-mask', 'true');
      const queue = window.clarity = function () { (queue.q ||= []).push(arguments); };
      queue('consentv2', { analytics_Storage: 'granted', ad_Storage: 'denied' });
      // The app reports page_view once per route. If it ran before consent,
      // mark only the current view now. Do not replay prior actions or send paths.
      const views = window.__shipsiteEvents;
      if (Array.isArray(views) && views.some(e => e?.name === 'page_view' && e.path === location.pathname)) {
        const name = 'page_view';
        window.clarity?.('event', name);
        window.clarity?.('set', 'funnel_step', name);
      }
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'origin';
      script.src = claritySrc;
      document.head.append(script);
    } else if (!allow && active) {
      active = false;
      window['ga-disable-' + resolveId()] = true;
      window.clarity('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' });
      window.clarity('stop');
      clearAnalyticsCookies();
      location.reload();
      return;
    }
    button(strings.settings, () => {
      promptChoice();
      host.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      host.querySelector('button')?.focus({ preventScroll: true });
    }, host);
    attachPanel();
  }

  function promptChoice() {
    const host = ensurePanel();
    const strings = getCopy();
    host.className = 'ap-analytics-choice is-prompt';
    // Keep the initial prompt compact (single short line + expandable details) so
    // its rendered text box stays strictly smaller than the Hero headline/subtitle
    // and never hijacks LCP on arcanapair.com.
    const summary = document.createElement('div');
    summary.className = 'ap-analytics-summary';
    summary.textContent = strings.short;
    const actions = document.createElement('div');
    actions.className = 'ap-analytics-actions';
    button(strings.allow, () => choose(true), actions);
    button(strings.decline, () => choose(false), actions);
    const details = document.createElement('p');
    details.id = 'ap-analytics-details';
    details.className = 'ap-analytics-details';
    details.hidden = true;
    details.textContent = strings.prompt;
    const detailsBtn = button(
      strings.details,
      () => {
        details.hidden = !details.hidden;
        detailsBtn.setAttribute('aria-expanded', String(!details.hidden));
      },
      actions,
      'ap-analytics-details-btn'
    );
    detailsBtn.setAttribute('aria-expanded', 'false');
    detailsBtn.setAttribute('aria-controls', 'ap-analytics-details');
    host.replaceChildren(summary, actions, details);
  }

  function localStorageSafeDecline() {
    try { return localStorage.getItem('analytics-choice-v2') === 'no' || localStorage.getItem('clarity-choice-v1') === 'no'; } catch { return false; }
  }

  function init() {
    if (initialized || blocked()) return;
    initialized = true;
    if (pendingRefusal) {
      choose(false);
      return;
    }
    let saved;
    try { saved = localStorage.getItem(key); } catch {}
    if (saved === 'yes' || saved === 'no') choose(saved === 'yes');
    else if (localStorageSafeDecline()) choose(false);
    else {
      promptChoice();
      attachPanel();
    }
  }

  // Defer localStorage IPC + compact consent DOM mount off the synchronous defer/hydration
  // path (0ms sync blocking time, 0 CLS, 0 LCP hijack, zero GA4/Clarity requests pre-consent).
  const scheduleInit = () => {
    const run = () => {
      if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(init, { timeout: 600 });
      } else {
        window.setTimeout(init, 60);
      }
    };
    window.setTimeout(run, 30);
  };
  if (document.readyState === 'complete') scheduleInit();
  else addEventListener('load', scheduleInit, { once: true });

  addEventListener('shipsite:analytics-consent', e => {
    if (e.detail === false) {
      pendingRefusal = true;
      if (initialized) choose(false);
    }
  });
  addEventListener('storage', e => { if (e.key === key && e.newValue !== 'yes' && active) choose(false); });
})();
