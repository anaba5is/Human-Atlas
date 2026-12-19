import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
export default defineConfig(({mode}) => ({
  root: path('./web'),
  publicDir: path(mode === 'atlas-dev' ? './node_modules/.cache/anatomy-studio/public' : './public'),
  base: './',
  plugins: [react()],
  build: {
    outDir: path('./dist'),
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three[\\/]/ },
            { name: 'react', test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/ },
            {
              name: 'curriculum',
              test: /app[\\/](?:lessons|practicals|course-content|question-links|curriculum)/,
            },
            { name: 'medical-notes', test: /app[\\/](?:medical-notes|bone-notes)/ },
          ],
        },
      },
    },
  },
}));
