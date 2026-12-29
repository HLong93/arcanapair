import { dailyDeck, dailyIndex, DAY_MS, utcDay } from './daily';

const params = new URLSearchParams(location.hash.slice(1));
const theme = params.get('theme');
if (params.getAll('theme').length === 1 && (theme === 'light' || theme === 'dark')) {
  document.documentElement.dataset.theme = theme;
}
const byId = (id: string) => document.getElementById(id)!;
byId('credit').hidden = params.getAll('credit').length === 1 && params.get('credit') === 'off';
const month = byId('month') as HTMLSelectElement;
const day = byId('day') as HTMLInputElement;
const fields = byId('fields');
const message = byId('message');
const result = byId('result');
const reset = byId('reset');
let currentDay = utcDay(Date.now());
let rollover: number;

function clearInputs() {
  month.value = day.value = '';
  message.textContent = '';
  day.removeAttribute('aria-invalid');
  month.removeAttribute('aria-invalid');
}

function clearCard() {
  clearInputs();
  byId('card').textContent = byId('prompt').textContent = byId('theme').textContent = '';
  fields.hidden = false;
  result.hidden = reset.hidden = true;
}

function syncDay() {
  const now = Date.now();
  const next = utcDay(now);
  if (currentDay !== next) clearCard();
  currentDay = next;
  byId('today').textContent = new Date(now).toISOString().slice(0, 10) + ' UTC';
  clearTimeout(rollover);
  rollover = window.setTimeout(syncDay, DAY_MS - (now % DAY_MS));
}

function reveal() {
  const now = Date.now();
  if (utcDay(now) !== currentDay) return syncDay();
  const id = dailyIndex(Number(month.value), /^\d{1,2}$/.test(day.value) ? Number(day.value) : 0, now);
  if (id === null) {
    const invalid = month.value ? day : month;
    invalid.setAttribute('aria-invalid', 'true');
    message.textContent = month.value ? 'Enter a valid day for this month.' : 'Choose your birth month.';
    invalid.focus();
    return;
  }
  clearInputs();
  const entry = dailyDeck[id];
  if (dailyDeck.length !== 22 || !entry || dailyDeck.some(card => !card || card.length !== 3 || card.some(text => !text))) {
    message.textContent = 'This reflection is unavailable.';
    return;
  }
  fields.hidden = true;
  result.hidden = reset.hidden = false;
  byId('card').textContent = entry[0];
  byId('theme').textContent = entry[1];
  byId('prompt').textContent = entry[2];
  reset.focus({ preventScroll: true });
}

fields.addEventListener('input', () => {
  month.removeAttribute('aria-invalid');
  day.removeAttribute('aria-invalid');
  message.textContent = '';
});
day.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing) return;
  // Focus moves to Reset on success. Don't activate it with this same Enter.
  e.preventDefault();
  if (!e.repeat) reveal();
});
byId('reveal').addEventListener('click', reveal);
reset.addEventListener('click', () => { clearCard(); month.focus(); });
window.addEventListener('pagehide', () => { clearTimeout(rollover); clearCard(); });
window.addEventListener('pageshow', () => { clearCard(); syncDay(); });
document.addEventListener('visibilitychange', syncDay);
clearCard();
syncDay();
