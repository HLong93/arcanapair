import { describe, expect, it } from 'vitest';
import { copyAllowlistEntries, shouldCopyPagesEntry } from '../../scripts/check-pages-package.mjs';

interface NodeFs {
  existsSync(path: string): boolean;
  mkdirSync(path: string, options?: { recursive?: boolean }): void;
  mkdtempSync(prefix: string): string;
  readFileSync(path: string, encoding: 'utf8'): string;
  rmSync(path: string, options?: { recursive?: boolean; force?: boolean; maxRetries?: number }): void;
  writeFileSync(path: string, content: string, encoding?: 'utf8'): void;
}

interface NodeOs {
  tmpdir(): string;
}

interface NodePath {
  dirname(p: string): string;
  join(...paths: string[]): string;
}

async function loadNodeModules(): Promise<{ fs: NodeFs; os: NodeOs; path: NodePath }> {
  const mod = (name: string) => `node:${name}`;
  const [fs, os, path] = await Promise.all([
    import(/* @vite-ignore */ mod('fs')) as Promise<NodeFs>,
    import(/* @vite-ignore */ mod('os')) as Promise<NodeOs>,
    import(/* @vite-ignore */ mod('path')) as Promise<NodePath>,
  ]);
  return { fs, os, path };
}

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

  it('filters only dotfiles relative to each source root, ignoring hidden parent directories', async () => {
    const { path } = await loadNodeModules();
    const repoRoot = path.join('workspace', '.paperclip', 'instances', 'default', 'arcanapair');
    const functionsRoot = path.join(repoRoot, 'functions');

    expect(shouldCopyPagesEntry(functionsRoot, functionsRoot)).toBe(true);
    expect(shouldCopyPagesEntry(functionsRoot, path.join(functionsRoot, '_middleware.js'))).toBe(true);
    expect(shouldCopyPagesEntry(functionsRoot, path.join(functionsRoot, 'api', 'order-events.mjs'))).toBe(true);
    expect(shouldCopyPagesEntry(functionsRoot, path.join(functionsRoot, 'assets', 'index-a1b2.js'))).toBe(true);
    expect(shouldCopyPagesEntry(functionsRoot, path.join(functionsRoot, 'api', 'soul-mirror.ts'))).toBe(true);

    expect(shouldCopyPagesEntry(functionsRoot, path.join(functionsRoot, '.DS_Store'))).toBe(false);
    expect(shouldCopyPagesEntry(functionsRoot, path.join(functionsRoot, '.env'))).toBe(false);
    expect(shouldCopyPagesEntry(functionsRoot, path.join(functionsRoot, 'api', '.env.local'))).toBe(false);
    expect(shouldCopyPagesEntry(functionsRoot, path.join(functionsRoot, '.cache', 'chunk.js'))).toBe(false);
    expect(shouldCopyPagesEntry(functionsRoot, path.join(repoRoot, 'src', 'index.ts'))).toBe(false);

    const worktreeRoot = path.join('repo', '.worktrees', 'fix-pages-gate', 'edge');
    expect(shouldCopyPagesEntry(worktreeRoot, path.join(worktreeRoot, 'lib', 'matrix.ts'))).toBe(true);
    expect(shouldCopyPagesEntry(worktreeRoot, path.join(worktreeRoot, '.hidden', 'ignored.ts'))).toBe(false);
  });

  it('copies allowlisted files from a repo under a hidden .paperclip parent while skipping hidden children', async () => {
    const { fs, os, path } = await loadNodeModules();
    const tempBase = fs.mkdtempSync(path.join(os.tmpdir(), 'ap-pages-filter-'));
    try {
      const fakeRepoRoot = path.join(tempBase, '.paperclip', 'instances', 'default', 'arcanapair');
      const destDir = path.join(tempBase, 'out');
      fs.mkdirSync(destDir, { recursive: true });

      const files: Record<string, string> = {
        'functions/api/soul-mirror.ts': 'export const ok = true;\n',
        'functions/.DS_Store': 'skip-ds-store\n',
        'edge/lib/matrix.ts': 'export const matrix = 22;\n',
        'edge/.cache/ignored.ts': 'skip-cache\n',
        'dist/index.html': '<!doctype html><title>ArcanaPair</title>\n',
        'dist/.env': 'SECRET=skip\n',
        'package.json': '{"name":"arcanapair"}\n',
      };

      for (const [relPath, content] of Object.entries(files)) {
        const fullPath = path.join(fakeRepoRoot, ...relPath.split('/'));
        fs.mkdirSync(path.dirname(fullPath), { recursive: true });
        fs.writeFileSync(fullPath, content, 'utf8');
      }

      copyAllowlistEntries(['dist/', 'functions/', 'edge/', 'package.json'], fakeRepoRoot, destDir);

      for (const relPath of ['functions/api/soul-mirror.ts', 'edge/lib/matrix.ts', 'dist/index.html', 'package.json']) {
        const copiedPath = path.join(destDir, ...relPath.split('/'));
        expect(fs.existsSync(copiedPath), `expected ${relPath} to be copied`).toBe(true);
        expect(fs.readFileSync(copiedPath, 'utf8')).toBe(files[relPath]);
      }

      for (const relPath of ['functions/.DS_Store', 'edge/.cache/ignored.ts', 'dist/.env']) {
        const skippedPath = path.join(destDir, ...relPath.split('/'));
        expect(fs.existsSync(skippedPath), `expected ${relPath} to be skipped`).toBe(false);
      }
    } finally {
      fs.rmSync(tempBase, { recursive: true, force: true, maxRetries: 3 });
    }
  });
});
