import { expect, it } from 'vitest';
import { resolveRoute } from '../lib/routes';
import { centerExample } from '../pages/SharedCenterPage';
import { getRouteSeo } from '../lib/seo';

it.each([3, 6, 7, 8, 10, 19] as const)('resolves shared center %i separately from personal meanings', n => {
  const path = `/shared-center/${n}/`;
  expect(centerExample(n).nodes.E.value).toBe(n);
  expect(resolveRoute(path)).toBe(path);
  expect(resolveRoute(path.slice(0, -1))).toBe(path);
  expect(getRouteSeo(path).canonical).toBe(`https://arcanapair.com${path}`);
  expect(getRouteSeo(path).title).toContain(`Shared Center ${n}`);
  expect(resolveRoute(`/arcana/${n}`)).toBe(`/arcana/${n}`);
});

it('does not invent guides', () => expect(resolveRoute('/shared-center/9/')).toBeNull());
