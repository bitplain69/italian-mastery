import {defineConfig} from 'vitest/config';
export default defineConfig({test:{include:['**/*.{test,spec}.{ts,tsx,js,mjs}'],exclude:['node_modules/**','.next/**','e2e/**','dist/**'],maxWorkers:2}});
