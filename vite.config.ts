import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(), 
      tailwindcss(),
      {
        name: 'ical-proxy',
        configureServer(server) {
          const DEFAULT_HOST_ICAL = 'https://admin.booking.com/hotel/hoteladmin/ical.html?t=a808dd41-cffc-43ec-9f0b-7ec382c86825';
          server.middlewares.use(async (req, res, next) => {
            if (req.url && (req.url.startsWith('/api/proxy-ical') || req.url.startsWith('/api/public-booking-ical'))) {
              const urlObj = new URL(req.url, 'http://localhost');
              const targetUrl = req.url.startsWith('/api/public-booking-ical')
                ? DEFAULT_HOST_ICAL
                : urlObj.searchParams.get('url');
              if (!targetUrl) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                return res.end(JSON.stringify({ error: 'Missing url query parameter' }));
              }
              try {
                const response = await fetch(targetUrl, {
                  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; HMA-Guesthouse-Sync/1.0)' }
                });
                if (!response.ok) {
                  res.statusCode = response.status;
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ error: `Remote server responded with ${response.status}` }));
                }
                const text = await response.text();
                res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
                return res.end(text);
              } catch (err: unknown) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                const msg = err instanceof Error ? err.message : 'Failed to fetch calendar';
                return res.end(JSON.stringify({ error: msg }));
              }
            }
            next();
          });
        }
      }
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

