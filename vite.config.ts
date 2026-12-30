import { defineConfig, type Connect } from 'vite';
import react from '@vitejs/plugin-react';
import { resolveRoute } from './src/lib/routes';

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

          if (
            normalized.includes('/src/components/ArcanaCardArt') ||
            normalized.includes('/src/components/ArcanaFoilCard') ||
            normalized.includes('/src/components/ArcanaSigils')
          ) {
            return 'chunk-arcana-art';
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
}));
