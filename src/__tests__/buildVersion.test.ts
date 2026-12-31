import { expect, it } from 'vitest';
import { resolveBuildVersion } from '../lib/buildVersion';

it('uses the checked-out GitHub revision even with a stale Shipsite override', () => {
  expect(resolveBuildVersion({ GITHUB_SHA: ' A123456789abcdef ', SHIPSITE_VERSION_ID: 'ver_ap_stale', CF_PAGES_COMMIT_SHA: '1234567' })).toBe('ver_ap_a123456789ab');
});

it('preserves explicit versions outside GitHub and validates fallback revisions', () => {
  expect(resolveBuildVersion({ GITHUB_SHA: 'bad', SHIPSITE_VERSION_ID: 'ver_preview', CF_PAGES_COMMIT_SHA: '1234567' })).toBe('ver_preview');
  expect(resolveBuildVersion({ GITHUB_SHA: ' ', SHIPSITE_VERSION_ID: 'ver_"', CF_PAGES_COMMIT_SHA: 'ABCDEF0' })).toBe('ver_ap_abcdef0');
  expect(resolveBuildVersion({})).toBeUndefined();
});
