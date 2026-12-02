import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: {
    // same "@/..." shortcut as in jsconfig.json
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) },
  },
  test: {
    include: ['tests/**/*.test.{js,mjs}'],
    environment: 'node',
    // Unit tests never need a database. Make sure no real DB settings leak into them.
    env: { NODE_ENV: 'test', SUPABASE_URL: '', SUPABASE_SERVICE_ROLE_KEY: '' },
  },
});
