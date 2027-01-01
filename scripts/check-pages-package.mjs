import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Use the release allowlist, not the working tree or its dev dependencies.
const workflow = readFileSync('.github/workflows/pages.yml', 'utf8').replaceAll('\r', '');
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
  for (const path of paths.trim().split(/\s+/)) {
    cpSync(path, join(cwd, path), { recursive: true, filter: file => !/(^|[\\/])\./.test(file) });
  }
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
