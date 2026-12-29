import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  FIELD_LIMITS,
  extractClientIp,
  handleContactSubmission,
  verifyRequestOrigin,
} from '../server/contactHandler.js';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (payload: unknown) => void;
}

async function parseJsonBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (Buffer.isBuffer(req.body)) {
      if (req.body.byteLength > FIELD_LIMITS.maxBodyBytes) {
        throw new Error('PAYLOAD_TOO_LARGE');
      }
      const raw = req.body.toString('utf8');
      return raw ? JSON.parse(raw) : null;
    }
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > FIELD_LIMITS.maxBodyBytes) {
        throw new Error('PAYLOAD_TOO_LARGE');
      }
      return JSON.parse(req.body);
    }
    return req.body;
  }

  return await new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      bytes += chunk.length;
      if (bytes > FIELD_LIMITS.maxBodyBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(
  res: VercelResponse,
  status: number,
  payload: unknown,
  extraHeaders?: Record<string, string>
) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const next = res.status(status);
    if (typeof next.json === 'function') {
      next.json(payload);
      return;
    }
  }
  res.statusCode = status;
  res.end(JSON.stringify(payload));
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const method = (req.method ?? 'GET').toUpperCase();
    if (method !== 'POST') {
      sendJson(res, 405, { ok: false, error: 'Method not allowed.' }, { Allow: 'POST' });
      return;
    }

    if (!verifyRequestOrigin(req.headers as Record<string, string | string[] | undefined>)) {
      sendJson(res, 403, { ok: false, error: 'Forbidden cross-origin request.' });
      return;
    }

    const contentType = String(req.headers['content-type'] ?? '');
    if (contentType && !contentType.toLowerCase().includes('application/json')) {
      sendJson(res, 415, { ok: false, error: 'Content-Type must be application/json.' });
      return;
    }

    let body: unknown;
    try {
      body = await parseJsonBody(req);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'PAYLOAD_TOO_LARGE') {
        sendJson(res, 413, { ok: false, error: 'Request payload is too large.' });
        return;
      }
      sendJson(res, 400, { ok: false, error: 'Malformed JSON request body.' });
      return;
    }

    const clientIp = extractClientIp(
      req.headers as Record<string, string | string[] | undefined>,
      req.socket?.remoteAddress ?? 'unknown'
    );

    const result = await handleContactSubmission({
      method,
      body,
      clientIp,
      env: process.env,
    });

    sendJson(res, result.status, result.body, result.headers);
  } catch (err) {
    const errName = err instanceof Error ? err.name : 'UnknownError';
    const errCode =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    console.error(`[api/contact] Unhandled error (name=${errName}${errCode ? ` code=${errCode}` : ''})`);
    sendJson(res, 500, {
      ok: false,
      error: 'Unable to send your message right now. Please try again later.',
    });
  }
}
