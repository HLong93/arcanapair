import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { CompatibilityPage } from '../pages/CompatibilityPage';
import * as matrix from '../lib/matrix';

const a = { name: 'A', year: '1980', month: '03', day: '09' };
const b = { name: 'B', year: '2005', month: '09', day: '14' };
const invalid = { month: '02', day: '31' };
function render(initialDateA = a, initialDateB = b) {
  return renderToStaticMarkup(createElement(CompatibilityPage, {
    initialDateA, initialDateB, onNavigate: vi.fn(), onInspectNode: vi.fn(),
    onOpenInvite: vi.fn(), onOpenPoster: vi.fn(), onOpenCheckout: vi.fn(), onOpenVault: vi.fn(),
  }));
}

it.each([[true, false], [false, true], [true, true]])('suppresses invalid pairs (A=%s, B=%s)', (badA, badB) => {
  const compute = vi.spyOn(matrix, 'computeCompatibilityFromCharts');
  const html = render(badA ? { ...a, ...invalid } : a, badB ? { ...b, ...invalid } : b);
  expect(html).toContain('That calendar date does not exist');
  expect(html).toContain('compat-a');
  expect(html).toContain('compat-b');
  expect(compute).not.toHaveBeenCalled();
  expect(html).not.toMatch(/id="pair-preview"|pair-dossier-heading|ap-email-summary-card|ap-vertex-chip|Seal Private Partner Invite|Export 9:16|Print reading|Unlock Couples Edition/i);
});

it('shows the valid pair and its summary', () => {
  const html = render();
  expect(html).toContain('Shared Center III (3)');
  expect(html).toContain('ap-email-summary-card');
});
