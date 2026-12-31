// @vitest-environment jsdom
import { act, createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CompatibilityPage } from '../pages/CompatibilityPage';
import { parseInviteHash } from '../lib/invite';
import { trackEvent } from '../lib/analytics';

vi.mock('../lib/analytics', () => ({ trackEvent: vi.fn() }));
const copy = vi.fn(), share = vi.fn();
let root: ReturnType<typeof createRoot>;
function Page() {
  return h(CompatibilityPage, {
    onNavigate: vi.fn(), onInspectNode: vi.fn(), onOpenPoster: vi.fn(), onOpenCheckout: vi.fn(), onOpenVault: vi.fn(),
    initialDateA: { name: 'A_MARK', year: '1980', month: '03', day: '09' },
    initialDateB: { name: 'B_MARK', year: '2005', month: '09', day: '14' } });
}
function button(text: string) {
  return [...document.querySelectorAll('button')].find(b => b.textContent?.includes(text))!;
}
function click(text: string) { act(() => button(text).click()); }
async function change(id: string, value: string) {
  const input = document.querySelector(id)!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  Object.defineProperties(navigator, { share: { value: share, configurable: true }, clipboard: { value: { writeText: copy }, configurable: true } });
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  root = createRoot(document.body.appendChild(document.createElement('div')));
  act(() => root.render(h(Page)));
  click('Seal Private Partner Invite');
});
afterEach(() => {
  act(() => root.unmount());
  document.body.replaceChildren();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
it('opens a native modal and sends only anonymous pair data', async () => {
  expect.soft(document.querySelector('dialog[open]')).toBeTruthy();
  expect.soft(document.querySelector<HTMLInputElement>('#invite-name-input')?.value).toBe('');
  click('Stamp wax');
  await act(async () => { button('Copy link').click(); [...document.querySelectorAll('button')].find(b => b.textContent === 'Share')!.click(); });
  const url = copy.mock.calls[0][0];
  const parsed = parseInviteHash(new URL(url).hash);
  expect(parsed).toMatchObject({ status: 'valid', payload: { name: 'Your partner' } });
  expect(share).toHaveBeenCalledWith(expect.objectContaining({ url, text: expect.stringContaining('Your partner') }));
  expect(JSON.stringify([parsed, copy.mock.calls, share.mock.calls, vi.mocked(trackEvent).mock.calls])).not.toMatch(/A_MARK|B_MARK|1980-03-09|2005-09-14/);
});
it.each([['a', '', '09'], ['b', '15', '14'], ['b', '', '14']])('discards %s day change to %s even after restoration', async (slot, day, original) => {
  if (day || slot === 'a') click('Stamp wax');
  await change(`#compat-${slot}-day`, day);
  expect(document.querySelector('#invite-name-input')).toBeNull();
  await change(`#compat-${slot}-day`, original);
  expect(document.querySelector('#invite-name-input')).toBeNull();
  click('Seal & invite partner');
  expect(document.querySelector('#generated-invite-url')).toBeNull();
});
it('drops generated actions on a B-only change that preserves center III and on leaving', async () => {
  click('Stamp wax');
  const old = document.querySelector('dialog')!;
  await change('#compat-b-year', '2014');
  expect(document.body.textContent).toContain('Shared Center III (3)');
  expect(old.isConnected).toBe(false);
  click('Seal & invite partner');
  expect(document.querySelector('#generated-invite-url')).toBeNull();
  click('Stamp wax');
  const next = document.querySelector('dialog')!;
  act(() => root.render(null));
  for (const dialog of [old, next]) {
    expect(dialog.open).toBe(false);
    dialog.querySelectorAll('button').forEach(b => b.click());
  }
  expect(copy).not.toHaveBeenCalled();
  expect(share).not.toHaveBeenCalled();
  expect(vi.mocked(trackEvent).mock.calls.filter(([event]) => event === 'invite_created')).toHaveLength(2);
});
