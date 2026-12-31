import { defineConfig, type Connect } from 'vite';
import react from '@vitejs/plugin-react';
import { resolveRoute } from './src/lib/routes';

const VERSION_PATTERN = /^ver_[a-zA-Z0-9_.-]{1,76}$/;

function resolveEnvVersionId(): string | undefined {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  const explicit = env?.SHIPSITE_VERSION_ID?.trim();
  if (explicit && VERSION_PATTERN.test(explicit)) return explicit;
  const sha = env?.GITHUB_SHA || env?.CF_PAGES_COMMIT_SHA;
  if (sha && /^[0-9a-f]{7,40}$/i.test(sha.trim())) {
    return `ver_ap_${sha.trim().slice(0, 12).toLowerCase()}`;
  }
  return undefined;
}

const SITE_VERSION_ID = resolveEnvVersionId();

// Vite has neither Pages Functions nor its 404.html convention. Never serve
// index.html for an unregistered path, even in local development.
function pagesRoutes(dev: boolean): Connect.NextHandleFunction {
  return (req, res, next) => {
    if (!('url' in req) || typeof req.url !== 'string') return next();
    const [path, query] = req.url.split(/\?(.*)/, 2);
    if (path === '/404') {
      res.writeHead(404, { 'X-Robots-Tag': 'noindex' });
      return res.end();
    }
    const route = resolveRoute(/^\/(?:es|de|fr|ja|pt)$/.test(path) ? path + '/' : path);
    if (route && path !== route) {
      res.writeHead(308, { Location: route + (query ? '?' + query : ''), 'Cache-Control': 'private, no-store' });
      return res.end();
    }
    if (dev && route) req.url = '/index.html';
    next();
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), {
    name: 'arcanapair-pages-routes',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        let out = html;
        if (SITE_VERSION_ID && !out.includes('data-shipsite-version-id=')) {
          out = out.replace(/<html\b/, `<html data-shipsite-version-id="${SITE_VERSION_ID}"`);
        }
        // Prioritize critical entry stylesheets ahead of JS module/modulepreload tags.
        const sheets = out.match(/^[ \t]*<link rel="stylesheet" crossorigin href="\/assets\/[^"]+\.css">\r?\n?/gm);
        if (sheets && sheets.length > 0 && /<script type="module" crossorigin /.test(out)) {
          for (const tag of sheets) out = out.replace(tag, '');
          out = out.replace(
            /([ \t]*<script type="module" crossorigin )/,
            sheets.join('') + '$1'
          );
        }
        return out;
      },
    },
    configureServer(server) { server.middlewares.use(pagesRoutes(true)); },
    configurePreviewServer(server) { server.middlewares.use(pagesRoutes(false)); },
  }],
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');

          if (
            normalized.includes('/node_modules/react/') ||
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }

          if (normalized.includes('/node_modules/lucide-react/')) {
            return 'vendor-icons';
          }

          if (normalized.includes('/src/components/ArcanaFoilCard')) {
            return 'chunk-foil-cards';
          }

          if (
            normalized.includes('/src/components/ArcanaCardArt') ||
            normalized.includes('/src/components/ArcanaSigils')
          ) {
            return 'chunk-arcana-art';
          }

          if (
            normalized.includes('/src/lib/analytics') ||
            normalized.includes('/src/lib/routes') ||
            normalized.includes('/src/lib/invite') ||
            normalized.includes('/src/lib/vault') ||
            normalized.includes('/src/lib/checkout') ||
            normalized.includes('/src/lib/localePreference') ||
            normalized.includes('/src/lib/matrix') ||
            normalized.includes('/src/lib/text') ||
            normalized.includes('/src/lib/atelierAudio') ||
            normalized.includes('/src/billing') ||
            normalized.includes('/src/components/Print') ||
            normalized.includes('/src/components/Header') ||
            normalized.includes('/src/components/Footer') ||
            normalized.includes('/src/components/LanguageLinks') ||
            normalized.includes('/src/components/CheckoutDialog') ||
            normalized.includes('/src/i18n/landings')
          ) {
            return 'chunk-core';
          }

          if (normalized.includes('/src/data/arcana')) {
            return 'chunk-data-arcana';
          }

          if (normalized.includes('/src/data/karmicTails')) {
            return 'chunk-data-karmic';
          }

          if (normalized.includes('/src/data/compatibility')) {
            return 'chunk-data-compat';
          }

          if (
            normalized.includes('/src/data/ancestral') ||
            normalized.includes('/src/data/childMatrix') ||
            normalized.includes('/src/data/workbook')
          ) {
            return 'chunk-data-guides';
          }

          if (
            normalized.includes('/src/components/PosterExport') ||
            normalized.includes('/src/lib/posterCanvas') ||
            normalized.includes('/src/lib/svgExport')
          ) {
            return 'chunk-export-studio';
          }

          if (
            normalized.includes('/src/components/ReportView') ||
            normalized.includes('/src/components/OctagramSvg')
          ) {
            return 'chunk-monograph-print';
          }

          return undefined;
        },
      },
    },
  },
});
