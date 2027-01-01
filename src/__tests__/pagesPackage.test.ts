import { describe, expect, it } from 'vitest';

const META_FILES = import.meta.glob<string>(
  [
    '../../.github/workflows/pages.yml',
    '../../package.json',
    '../../scripts/check-pages-package.mjs',
  ],
  { query: '?raw', import: 'default', eager: true },
);

const SOURCE_FILES = import.meta.glob<string>(
  [
    '../../functions/**/*.{ts,tsx,js,mjs}',
    '../../edge/**/*.{ts,tsx,js,mjs}',
    '../../analytics/**/*.mjs',
    '../../billing/**/*.mjs',
    '../../src/**/*.{ts,tsx,js,mjs}',
  ],
  { query: '?raw', import: 'default', eager: true },
);

function normalizeRepoPath(rawPath: string): string {
  const parts = rawPath.replace(/\\/g, '/').split('/');
  const stack: string[] = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return stack.join('/');
}

function resolveRelative(fromRepoPath: string, specifier: string): string {
  const dir = fromRepoPath.includes('/') ? fromRepoPath.slice(0, fromRepoPath.lastIndexOf('/')) : '';
  return normalizeRepoPath(`${dir}/${specifier}`);
}

function extractRelativeSpecifiers(source: string): string[] {
  const specs = new Set<string>();
  const pattern = /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?['"](\.\.?\/[^'"]+)['"]|import\(\s*['"](\.\.?\/[^'"]+)['"]\s*\)/g;
  for (const match of source.matchAll(pattern)) {
    const spec = match[1] ?? match[2];
    if (spec) specs.add(spec);
  }
  return [...specs];
}

function isInAllowlist(repoRelPath: string, allowlist: string[]): boolean {
  return allowlist.some((entry) =>
    entry.endsWith('/') ? repoRelPath.startsWith(entry) : repoRelPath === entry,
  );
}

describe('Pages production artifact self-containment gate', () => {
  it('ensures every Pages Function and its transitive relative imports stay inside the pages.yml upload allowlist', () => {
    const workflow = (META_FILES['../../.github/workflows/pages.yml'] ?? '').replaceAll('\r', '');
    const rawPaths = workflow.match(
      /uses: actions\/upload-artifact@[^\n]+[\s\S]*?\n          path: \|\n((?:            [\w./-]+\n)+)          if-no-files-found:/,
    )?.[1];
    expect(rawPaths).toBeTruthy();

    const allowlist = rawPaths!.trim().split(/\s+/);
    expect(allowlist).toContain('functions/');
    expect(allowlist).toContain('edge/');
    expect(allowlist).not.toContain('src/');

    const repoSources = new Map<string, string>();
    for (const [key, content] of Object.entries(SOURCE_FILES)) {
      repoSources.set(key.replace(/^\.\.\/\.\.\//, ''), content);
    }

    const resolveModule = (fromPath: string, specifier: string): string => {
      const base = resolveRelative(fromPath, specifier);
      const candidates = [
        base,
        `${base}.ts`,
        `${base}.tsx`,
        `${base}.js`,
        `${base}.mjs`,
        `${base}/index.ts`,
        `${base}/index.js`,
        `${base}/index.mjs`,
      ];
      for (const candidate of candidates) {
        if (repoSources.has(candidate)) return candidate;
      }
      if (base === 'edge/manifest.json') return base;
      throw new Error(`Unresolved import "${specifier}" from ${fromPath} (base: ${base})`);
    };

    const queue = [...repoSources.keys()].filter((p) => p.startsWith('functions/'));
    expect(queue.length).toBeGreaterThan(0);

    const visited = new Set<string>();
    const violations: string[] = [];

    while (queue.length > 0) {
      const current = queue.pop()!;
      if (visited.has(current)) continue;
      visited.add(current);

      if (!isInAllowlist(current, allowlist)) {
        violations.push(current);
        continue;
      }

      const source = repoSources.get(current);
      if (!source) continue;

      for (const spec of extractRelativeSpecifiers(source)) {
        const resolved = resolveModule(current, spec);
        if (!isInAllowlist(resolved, allowlist)) {
          violations.push(`${current} -> ${resolved}`);
        } else if (!visited.has(resolved)) {
          queue.push(resolved);
        }
      }
    }

    expect(violations).toEqual([]);
    expect(visited.has('functions/api/soul-mirror.ts')).toBe(true);
    expect(visited.has('edge/lib/soulMirrorEngine.ts')).toBe(true);
  });

  it('wires the clean-unpack Wrangler compile gate script in package.json', () => {
    const pkg = JSON.parse(META_FILES['../../package.json'] ?? '{}') as {
      scripts?: Record<string, string>;
    };
    expect(pkg.scripts?.['pages:gate']).toBe('node scripts/check-pages-package.mjs');
    expect(META_FILES['../../scripts/check-pages-package.mjs']).toContain('wrangler');
  });
});
