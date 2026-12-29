import { describe, expect, it } from 'vitest';
import { couplesFaq, filterHelp, helpArticles } from '../data/faq';
import { getRouteSeo } from '../lib/seo';

describe('Help Center', () => {
  it('has ten distinct, linkable articles and returns them all for an empty query', () => {
    expect(helpArticles).toHaveLength(10);
    expect(new Set(helpArticles.map(article => article.id)).size).toBe(10);
    for (const { id } of helpArticles) expect(id).toMatch(/^[a-z0-9-]+$/);
    expect(filterHelp('  ', 'All')).toEqual(helpArticles);
  });

  it('combines category with case-insensitive matches across the question and answer', () => {
    expect(filterHelp(' REFUND   calendar ', 'Reports & refunds').map(a => a.id)).toEqual(['refunds']);
    expect(filterHelp('refund', 'Charts')).toEqual([]);
    expect(filterHelp('birth time', 'Charts').map(a => a.id)).toContain('birth-time');
    expect(filterHelp('browser', 'Privacy').map(a => a.id)).toContain('privacy');
    expect(filterHelp('.*', 'All')).toEqual([]);
  });
});

for (const [path, entries, count] of [['/help/', helpArticles, 10], ['/for-couples/', couplesFaq, 4]] as const) {
  it(`keeps canonical URLs and FAQ answers aligned with ${path}`, () => {
    const meta = getRouteSeo(`${path}#privacy`);
    expect(meta.path).toBe(path);
    expect(getRouteSeo(path.slice(0, -1)).canonical).toBe(`https://arcanapair.com${path}`);
    const faq = meta.jsonLd.find(item => item['@type'] === 'FAQPage');
    expect(faq?.mainEntity).toHaveLength(count);
    expect(faq?.mainEntity).toEqual(entries.map(({ q, a }) => ({
      '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a },
    })));
  });
}
