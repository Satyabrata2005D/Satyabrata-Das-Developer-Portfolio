import { loadEnv, type Connect, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import {
  FIELD_LIMITS,
  extractClientIp,
  handleContactSubmission,
  verifyRequestOrigin,
} from './server/contactHandler';

const LOCAL_SECURITY_HEADERS: Record<string, string> = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'X-Permitted-Cross-Domain-Policies': 'none',
};

function attachSecurityHeaders(middlewares: Connect.Server, isPreview: boolean) {
  middlewares.use((req, res, next) => {
    const pathname = (req.url ?? '').split('?')[0];
    const isDocumentAsset = pathname.startsWith('/documents/');
    for (const [k, v] of Object.entries(LOCAL_SECURITY_HEADERS)) {
      if (!isPreview && k === 'Content-Security-Policy') continue; // allow Vite HMR inline scripts in dev
      if (isDocumentAsset && k === 'Content-Security-Policy') {
        res.setHeader(
          k,
          "default-src 'self'; frame-ancestors 'self'; object-src 'self'; base-uri 'self'"
        );
        continue;
      }
      if (isDocumentAsset && k === 'X-Frame-Options') {
        res.setHeader(k, 'SAMEORIGIN');
        continue;
      }
      res.setHeader(k, v);
    }
    next();
  });
}

function attachContactMiddleware(middlewares: Connect.Server, serverEnv: NodeJS.ProcessEnv) {
  middlewares.use('/api/contact', (req, res) => {
    // Allow sufficient time for up to 3 MB base64 attachments uploading over TLS SMTP
    req.setTimeout?.(125000);
    res.setTimeout?.(125000);

    const method = (req.method ?? 'GET').toUpperCase();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    if (method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Allow', 'POST');
      res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
      return;
    }

    if (!verifyRequestOrigin(req.headers as Record<string, string | string[] | undefined>)) {
      res.statusCode = 403;
      res.end(JSON.stringify({ ok: false, error: 'Forbidden cross-origin request.' }));
      return;
    }

    const contentType = String(req.headers['content-type'] ?? '');
    if (contentType && !contentType.toLowerCase().includes('application/json')) {
      res.statusCode = 415;
      res.end(JSON.stringify({ ok: false, error: 'Content-Type must be application/json.' }));
      return;
    }

    let bytes = 0;
    const chunks: Buffer[] = [];
    let aborted = false;

    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      bytes += chunk.length;
      if (bytes > FIELD_LIMITS.maxBodyBytes) {
        aborted = true;
        res.statusCode = 413;
        res.end(JSON.stringify({ ok: false, error: 'Request payload is too large.' }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('error', () => {
      if (!res.writableEnded) {
        res.statusCode = 400;
        res.end(JSON.stringify({ ok: false, error: 'Upload connection was interrupted.' }));
      }
    });

    req.on('end', () => {
      if (aborted) return;
      let parsed: unknown = null;
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        parsed = raw ? JSON.parse(raw) : null;
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ ok: false, error: 'Malformed JSON request body.' }));
        return;
      }

      const clientIp = extractClientIp(
        req.headers as Record<string, string | string[] | undefined>,
        req.socket?.remoteAddress ?? '127.0.0.1'
      );

      void handleContactSubmission({
        method,
        body: parsed,
        clientIp,
        env: serverEnv,
      })
        .then((result) => {
          res.statusCode = result.status;
          if (result.headers) {
            for (const [k, v] of Object.entries(result.headers)) {
              res.setHeader(k, v);
            }
          }
          res.end(JSON.stringify(result.body));
        })
        .catch(() => {
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              ok: false,
              error: 'Unable to send your message right now. Please try again later.',
            })
          );
        });
    });
  });
}

function contactApiPlugin(): Plugin {
  return {
    name: 'portfolio-contact-api',
    configureServer(server) {
      const fileEnv = loadEnv(server.config.mode, process.cwd(), '');
      const mergedEnv: NodeJS.ProcessEnv = { ...fileEnv, ...process.env };
      attachSecurityHeaders(server.middlewares, false);
      attachContactMiddleware(server.middlewares, mergedEnv);
    },
    configurePreviewServer(server) {
      const fileEnv = loadEnv(server.config.mode, process.cwd(), '');
      const mergedEnv: NodeJS.ProcessEnv = { ...fileEnv, ...process.env };
      attachSecurityHeaders(server.middlewares, true);
      attachContactMiddleware(server.middlewares, mergedEnv);
    },
  };
}

export default defineConfig({
  plugins: [react(), contactApiPlugin()],
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
  preview: {
    port: 4173,
    host: '127.0.0.1',
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
});
