import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function shouldCopyPagesEntry(srcRoot, filePath) {
  const rel = relative(resolve(srcRoot), resolve(filePath));
  if (!rel) return true;
  if (isAbsolute(rel)) return false;
  const segments = rel.split(/[\\/]+/).filter(Boolean);
  if (segments[0] === '..') return false;
  return !segments.some((segment) => segment.startsWith('.'));
}

export function copyAllowlistEntries(entries, srcDir, destDir) {
  const resolvedSrcDir = resolve(srcDir);
  const resolvedDestDir = resolve(destDir);
  for (const entry of entries) {
    const srcPath = resolve(resolvedSrcDir, entry);
    const destPath = join(resolvedDestDir, entry);
    cpSync(srcPath, destPath, {
      recursive: true,
      filter: (file) => shouldCopyPagesEntry(srcPath, file),
    });
  }
}

export function runPagesGate(repoDir = process.cwd()) {
  // Use the release allowlist, not the working tree or its dev dependencies.
  const workflow = readFileSync(join(resolve(repoDir), '.github/workflows/pages.yml'), 'utf8').replaceAll('\r', '');
  const paths = workflow.match(/uses: actions\/upload-artifact@[^\n]+[\s\S]*?\n          path: \|\n((?:            [\w./-]+\n)+)          if-no-files-found:/)?.[1];
  const cli = workflow.match(/npm install -g (wrangler@\d+\.\d+\.\d+) /)?.[1];
  if (!paths || !cli) throw new Error('Check the Pages artifact paths and Wrangler pin in pages.yml');
  const cwd = mkdtempSync(join(tmpdir(), 'ap-pages-'));
  function npm(...args) {
    execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
      cwd, stdio: 'inherit', env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
    });
  }
  try {
    copyAllowlistEntries(paths.trim().split(/\s+/), repoDir, cwd);
    npm('ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund', '--registry=https://registry.npmjs.org/', '--replace-registry-host=always');
    const config = readFileSync(join(cwd, 'wrangler.toml'), 'utf8');
    const date = config.match(/^compatibility_date = "([\d-]+)"/m)?.[1];
    if (!date || !config.includes('compatibility_flags = ["nodejs_compat"]')) throw new Error('Review Pages compatibility settings');
    npm('exec', '--yes', `--package=${cli}`, '--', 'wrangler', 'pages', 'functions', 'build',
      '--compatibility-flags=nodejs_compat', `--compatibility-date=${date}`, '--outdir=bundle');
    console.log(`Pages artifact compiled with ${cli}`);
  } finally {
    rmSync(cwd, { recursive: true, force: true, maxRetries: 3 });
  }
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isMainModule()) {
  runPagesGate();
}
