import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { COMPATIBILITY_META } from './src/lib/routeMetadata';

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function compatibilityHtml(): Plugin {
  return {
    name: 'arcanapair-compatibility-html',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        // Reuse Vite's finished HTML, including its hashed scripts and styles.
        const index = bundle['index.html'];
        if (index?.type !== 'asset' || typeof index.source !== 'string') {
          this.error('Expected the transformed index.html asset.');
        }

        const { title, description, canonical, ogTitle } = COMPATIBILITY_META;
        let html = index.source;
        const replacements: Array<[RegExp, string]> = [
          [/(<title>)[^<]*(<\/title>)/g, title],
          [/(<meta\s+name="description"\s+content=")[^"]*(")/g, description],
          [/(<link\s+rel="canonical"\s+href=")[^"]*(")/g, canonical],
          [/(<meta\s+property="og:url"\s+content=")[^"]*(")/g, canonical],
          [/(<meta\s+property="og:title"\s+content=")[^"]*(")/g, ogTitle],
          [/(<meta\s+property="og:description"\s+content=")[^"]*(")/g, description],
          [/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/g, ogTitle],
          [/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/g, description],
        ];

        for (const [pattern, value] of replacements) {
          if (html.match(pattern)?.length !== 1) {
            this.error(`Expected exactly one metadata field in index.html: ${pattern}`);
          }
          html = html.replace(pattern, (_, start: string, end: string) =>
            `${start}${escapeHtml(value)}${end}`
          );
        }

        this.emitFile({ type: 'asset', fileName: 'compatibility.html', source: html });
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), compatibilityHtml()],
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
});
