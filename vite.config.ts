import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * The preview hostname of a hosted workspace can be added through the
 * PREVIEW_HOST environment variable. Nothing else is allowed by default.
 */
const previewHost = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
  ?.env?.PREVIEW_HOST;

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3001,
    allowedHosts: previewHost ? [previewHost] : undefined,
  },
});
