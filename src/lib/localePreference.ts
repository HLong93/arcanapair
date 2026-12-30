// Consent is separate from analytics. Until opted in, only consult the permission
// flag, never the hint value or legacy cookie. No language or URL is persisted.
const permission = 'i18n:consent:v1';
const key = 'i18n:hint:v1';
const change = 'arcanapair:locale-preference';

export function localePreference() {
  try {
    if (window.localStorage.getItem(permission) !== 'yes') return 'disabled';
    const value = window.localStorage.getItem(key);
    if (value === 'off' || Number(value) > Date.now()) return 'muted';
  } catch { return 'disabled'; }
  try {
    if (document.cookie.split(';').some(c => /^__Host-siteLang=(off|en|es|de|fr|ja|pt)$/.test(c.trim()))) {
      return 'muted';
    }
  } catch { /* Cookies may be disabled separately. */ }
  return 'enabled';
}

export function subscribeLocalePreference(refresh: () => void) {
  const events = [change, 'storage', 'pageshow'];
  events.forEach(event => window.addEventListener(event, refresh));
  return () => events.forEach(event => window.removeEventListener(event, refresh));
}

export function setLocaleStorage(allow: boolean) {
  try {
    const storage = window.localStorage;
    if (allow) storage.setItem(permission, 'yes');
    else {
      storage.removeItem(permission);
      storage.removeItem(key);
      try { document.cookie = '__Host-siteLang=; Path=/; Max-Age=0; SameSite=Lax; Secure'; }
      catch { /* Legacy cookie unavailable. */ }
    }
    return (storage.getItem(permission) === 'yes') === allow;
  } catch { return false; }
  finally { window.dispatchEvent(new Event(change)); }
}

export function rememberHint(action: 'off' | 'chosen') {
  try {
    const storage = window.localStorage;
    if (storage.getItem(permission) !== 'yes' || storage.getItem(key) === 'off') return;
    storage.setItem(key, action === 'off' ? 'off' : String(Date.now() + 180 * 86_400_000));
    window.dispatchEvent(new Event(change));
  } catch { /* Saving must never block dismissal or a real link. */ }
}
