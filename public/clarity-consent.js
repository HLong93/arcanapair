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
  let active = false;
  // The template is inert. Read its stream ID and load the tag only through
  // our first-party gateway after consent. Older cached pages use data-ga4.
  const source = document.getElementById('analytics-google-tag')?.content?.querySelector('script[src]');
  const id = source ? new URL(source.src).searchParams.get('id') : tag.dataset.ga4;
  function enableGoogle() {
    if (!/^G-[0-9A-Z]{10}$/.test(id) || window.gtag) return;
    const layer = window.dataLayer ||= [];
    function push() { layer.push(arguments); }
    // Only forward known milestones. No form values, page titles, query strings or referrers.
    const safe = {page_location: location.origin + '/', page_title: location.hostname, page_referrer: ''};
    const events = new Set(['task_start', 'task_complete', 'task_error', 'export', 'tool_job']);
    window.gtag = (command, name) => {
      if (active && !blocked() && command === 'event' && events.has(name))
        push('event', name, {...safe, send_to: id});
    };
    push('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    push('js', new Date());
    push('config', id, {...safe, allow_google_signals:false, allow_ad_personalization_signals:false, allow_enhanced_conversions:false, send_page_view:true});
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
  const copy = {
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
  const panel = document.createElement('aside');
  panel.className = 'ap-analytics-choice';
  panel.setAttribute('aria-label', copy.label);
  const settledStyle = 'position:static;width:fit-content;margin:10px auto;max-width:min(640px,calc(100vw - 24px));padding:0;box-sizing:border-box;background:#111b18;color:#f4ede0;border-radius:10px;font:13px/1.5 system-ui;box-shadow:0 2px 12px #0002;contain:layout style paint';
  const promptStyle = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:95;width:fit-content;margin:0 auto;max-width:min(520px,calc(100vw - 24px));padding:8px 12px;box-sizing:border-box;background:#111b18;color:#f4ede0;border:1px solid rgba(217,179,114,0.38);border-radius:12px;font:12px/1.35 system-ui;box-shadow:0 8px 28px rgba(0,0,0,0.48);contain:layout style paint';
  const btnStyle = 'font:inherit;color:inherit;background:transparent;border:1px solid #ffffff58;border-radius:9px;min-height:44px;min-width:44px;padding:6px 14px;cursor:pointer';
  panel.style.cssText = settledStyle;
  let mounted = false;
  function scheduleMount(fn) {
    if (typeof requestIdleCallback === 'function') {
      const enqueue = () => requestIdleCallback(fn, { timeout: 1200 });
      if (document.readyState === 'complete') enqueue();
      else addEventListener('load', enqueue, { once: true });
    } else {
      fn();
    }
  }
  function mountPanel() {
    if (mounted) return;
    mounted = true;
    scheduleMount(() => document.body.append(panel));
  }
  function button(label, action, target = panel, style = btnStyle) {
    const el = document.createElement('button');
    el.type = 'button';
    el.style.cssText = style;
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
  function choose(allow) {
    try { localStorage.setItem(key, allow ? 'yes' : 'no'); } catch {}
    window.dispatchEvent(new Event('arcanapair:analytics-choice'));
    panel.replaceChildren();
    panel.style.cssText = settledStyle;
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
      script.src = tag.dataset.clarity;
      document.head.append(script);
    } else if (!allow && active) {
      active = false;
      window['ga-disable-' + id] = true;
      window.clarity('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' });
      window.clarity('stop');
      clearAnalyticsCookies();
      location.reload();
      return;
    }
    button(copy.settings, () => {
      promptChoice();
      panel.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      panel.querySelector('button')?.focus({ preventScroll: true });
    });
    mountPanel();
  }
  function promptChoice() {
    panel.style.cssText = promptStyle;
    // Keep the initial prompt compact (single short line + expandable details) so
    // its rendered text box stays strictly smaller than the Hero headline/subtitle
    // and never hijacks LCP on arcanapair.com.
    const summary = document.createElement('div');
    summary.style.cssText = 'margin:0 0 6px;width:fit-content;color:inherit;font:inherit';
    summary.textContent = copy.short;
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap';
    button(copy.allow, () => choose(true), actions);
    button(copy.decline, () => choose(false), actions);
    const details = document.createElement('p');
    details.id = 'ap-analytics-details';
    details.hidden = true;
    details.style.cssText = 'margin:6px 0 0;color:#d6cfc2;font:12px/1.45 system-ui';
    details.textContent = copy.prompt;
    const detailsBtn = button(
      copy.details,
      () => {
        details.hidden = !details.hidden;
        detailsBtn.setAttribute('aria-expanded', String(!details.hidden));
      },
      actions,
      'font:inherit;color:#d9b372;background:transparent;border:0;min-height:44px;min-width:44px;padding:6px 8px;text-decoration:underline;cursor:pointer'
    );
    detailsBtn.setAttribute('aria-expanded', 'false');
    detailsBtn.setAttribute('aria-controls', 'ap-analytics-details');
    panel.replaceChildren(summary, actions, details);
  }
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  if (saved === 'yes' || saved === 'no') choose(saved === 'yes');
  else if (localStorageSafeDecline()) choose(false);
  else {
    // Build & mount the compact consent prompt off the critical hydration path (0 CLS, 0 LCP hijack).
    scheduleMount(() => {
      if (mounted) return;
      mounted = true;
      promptChoice();
      document.body.append(panel);
    });
  }
  function localStorageSafeDecline() {
    try { return localStorage.getItem('analytics-choice-v2') === 'no' || localStorage.getItem('clarity-choice-v1') === 'no'; } catch { return false; }
  }
  addEventListener('shipsite:analytics-consent', e => { if (e.detail === false) choose(false); });
  addEventListener('storage', e => { if (e.key === key && e.newValue !== 'yes' && active) choose(false); });
})();