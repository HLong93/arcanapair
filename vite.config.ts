import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isPreview }) => ({
  // Preview the prerendered site without rewriting missing paths to the calculator.
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react()],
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
