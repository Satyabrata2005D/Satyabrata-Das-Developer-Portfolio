import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { parseEnvSmtpBundle } from './tee/keyProvisioner.js';

export interface ContactAttachmentInput {
  filename: string;
  contentType: string;
  contentBase64: string;
}

export interface ValidatedAttachment {
  filename: string;
  contentType: string;
  content: Buffer;
  sizeBytes: number;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Optional cloud share URL (Google Drive / Dropbox / OneDrive) for large files > 3 MB */
  fileLink?: string;
  /** Optional hidden honeypot field to catch automated spam bots */
  website?: string;
  /** Optional base64-encoded document or photo attachments */
  attachments?: ContactAttachmentInput[];
}

export interface ValidatedContactData {
  name: string;
  email: string;
  subject: string;
  message: string;
  fileLink?: string;
  attachments: ValidatedAttachment[];
}

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  receiver: string;
}

export interface ContactApiResult {
  status: number;
  body: {
    ok: boolean;
    message?: string;
    error?: string;
    messageId?: string;
  };
  headers?: Record<string, string>;
}

export const FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  subjectMin: 3,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 5000,
  fileLinkMax: 500,
  maxAttachments: 5,
  maxAttachmentBytes: 3 * 1024 * 1024, // 3 MB combined decoded bytes (fits under Vercel 4.5 MB limit as base64)
  maxFilenameLength: 120,
  maxBodyBytes: Math.round(4.4 * 1024 * 1024),
} as const;

const ALLOWED_ATTACHMENT_EXTENSIONS: Record<string, string[]> = {
  '.pdf': ['application/pdf'],
  '.doc': ['application/msword'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  '.txt': ['text/plain'],
  '.csv': ['text/csv', 'application/csv', 'text/plain'],
  '.xlsx': ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  '.xls': ['application/vnd.ms-excel'],
  '.ppt': ['application/vnd.ms-powerpoint'],
  '.pptx': ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.png': ['image/png'],
  '.webp': ['image/webp'],
  '.gif': ['image/gif'],
  '.zip': ['application/zip', 'application/x-zip-compressed'],
};

const BASE64_PATTERN = /^[A-Za-z0-9+/]*={0,2}$/;

/** Strip path traversal, CR/LF, and unsafe chars from uploaded filenames. */
export function sanitizeAttachmentFilename(raw: string): string {
  const cleaned = sanitizeHeaderValue(raw).replace(/[/\\:*?"<>|]+/g, '_').replace(/\.{2,}/g, '.');
  const trimmed = cleaned.replace(/^\.+/, '').trim();
  if (!trimmed) return 'attachment';
  if (trimmed.length <= FIELD_LIMITS.maxFilenameLength) return trimmed;
  const dot = trimmed.lastIndexOf('.');
  if (dot > 0 && trimmed.length - dot <= 10) {
    const ext = trimmed.slice(dot);
    return `${trimmed.slice(0, FIELD_LIMITS.maxFilenameLength - ext.length)}${ext}`;
  }
  return trimmed.slice(0, FIELD_LIMITS.maxFilenameLength);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS_PER_WINDOW = 25; // broad anti-bot burst limit (includes invalid requests)
const MAX_DELIVERIES_PER_WINDOW = 10; // real accepted email sends per IP per window
const DUPLICATE_WINDOW_MS = 60 * 1000; // 60 seconds identical-message dedup
const MAX_TRACKED_KEYS = 5000; // bounded memory cap against spoofed-IP OOM attacks
const MAX_CONCURRENT_SENDS = 5; // prevents unbounded simultaneous SMTP TLS sockets

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

let activeSmtpSends = 0;

/** Detect prototype-pollution keys anywhere in a parsed JSON object tree. */
export function hasDangerousObjectKeys(value: unknown, depth = 0): boolean {
  if (depth > 6) return true; // reject abnormally deeply nested JSON payloads
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasDangerousObjectKeys(item, depth + 1));
  }
  const obj = value as Record<string, unknown>;
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_KEYS.has(key)) return true;
    if (hasDangerousObjectKeys(obj[key], depth + 1)) return true;
  }
  return false;
}

/**
 * Inspect binary file magic bytes against the claimed extension to block
 * disguised executables (MZ/ELF/Mach-O), scripts (<?php, #!/), and HTML/SVG XSS.
 * Note: This stops type-spoofing & raw executables, not zero-day macros inside
 * genuine Office/PDF files — pair with Gmail / cloud antivirus scanning.
 */
export function verifyFileMagicBytes(ext: string, buffer: Buffer): { valid: boolean; reason?: string } {
  if (buffer.length < 2) {
    return { valid: false, reason: 'File appears incomplete or empty.' };
  }

  const headAscii = buffer.subarray(0, Math.min(256, buffer.length)).toString('utf8').trimStart().toLowerCase();

  // Globally block executable signatures regardless of extension
  const isMz = buffer[0] === 0x4d && buffer[1] === 0x5a; // Windows PE / EXE / DLL
  const isElf = buffer.length >= 4 && buffer[0] === 0x7f && buffer[1] === 0x45 && buffer[2] === 0x4c && buffer[3] === 0x46;
  const isMachO =
    buffer.length >= 4 &&
    ((buffer[0] === 0xfe && buffer[1] === 0xed && buffer[2] === 0xfa && (buffer[3] === 0xce || buffer[3] === 0xcf)) ||
      (buffer[0] === 0xcf && buffer[1] === 0xfa && buffer[2] === 0xed && buffer[3] === 0xfe) ||
      (buffer[0] === 0xca && buffer[1] === 0xfe && buffer[2] === 0xba && buffer[3] === 0xbe));
  const isScriptOrMarkup =
    headAscii.startsWith('#!/') ||
    headAscii.startsWith('<?php') ||
    headAscii.startsWith('<script') ||
    headAscii.startsWith('<!doctype html') ||
    headAscii.startsWith('<html') ||
    headAscii.startsWith('<svg');

  if (isMz || isElf || isMachO || isScriptOrMarkup) {
    return { valid: false, reason: 'Executable, script, or active markup content is not permitted.' };
  }

  const startsWithBytes = (sig: number[], offset = 0) =>
    buffer.length >= offset + sig.length && sig.every((b, idx) => buffer[offset + idx] === b);

  switch (ext) {
    case '.pdf':
      return startsWithBytes([0x25, 0x50, 0x44, 0x46, 0x2d])
        ? { valid: true }
        : { valid: false, reason: 'File content does not match a valid PDF header.' };
    case '.jpg':
    case '.jpeg':
      return startsWithBytes([0xff, 0xd8, 0xff])
        ? { valid: true }
        : { valid: false, reason: 'File content does not match a valid JPEG image.' };
    case '.png':
      return startsWithBytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        ? { valid: true }
        : { valid: false, reason: 'File content does not match a valid PNG image.' };
    case '.gif': {
      const tag = buffer.subarray(0, 6).toString('ascii');
      return tag === 'GIF87a' || tag === 'GIF89a'
        ? { valid: true }
        : { valid: false, reason: 'File content does not match a valid GIF image.' };
    }
    case '.webp':
      return startsWithBytes([0x52, 0x49, 0x46, 0x46], 0) &&
        startsWithBytes([0x57, 0x45, 0x42, 0x50], 8)
        ? { valid: true }
        : { valid: false, reason: 'File content does not match a valid WebP image.' };
    case '.zip':
    case '.docx':
    case '.xlsx':
    case '.pptx':
      return startsWithBytes([0x50, 0x4b, 0x03, 0x04]) ||
        startsWithBytes([0x50, 0x4b, 0x05, 0x06]) ||
        startsWithBytes([0x50, 0x4b, 0x07, 0x08])
        ? { valid: true }
        : { valid: false, reason: 'File content does not match a valid Office/ZIP archive.' };
    case '.doc':
    case '.xls':
    case '.ppt':
      return startsWithBytes([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
        ? { valid: true }
        : { valid: false, reason: 'File content does not match a valid legacy Office document.' };
    case '.txt':
    case '.csv':
      return buffer.includes(0x00)
        ? { valid: false, reason: 'Binary data is not allowed in text/CSV attachments.' }
        : { valid: true };
    default:
      return { valid: false, reason: 'Unsupported file signature.' };
  }
}

/** Basic same-origin CSRF guard for browser POSTs (permits server/CLI calls lacking Origin). */
export function verifyRequestOrigin(
  headers: Record<string, string | string[] | undefined>
): boolean {
  const originRaw = headers.origin;
  const origin = Array.isArray(originRaw) ? originRaw[0] : originRaw;
  if (!origin) return true; // non-browser CLI/curl call

  const hostRaw = headers['x-forwarded-host'] ?? headers.host;
  const host = (Array.isArray(hostRaw) ? hostRaw[0] : hostRaw)?.split(',')[0]?.trim().toLowerCase();
  if (!host) return false;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    return originHost === host;
  } catch {
    return false;
  }
}

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

/** Strip CR/LF and ASCII control characters to prevent SMTP/email header injection. */
export function sanitizeHeaderValue(value: string): string {
  let cleaned = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13) {
      cleaned += ' ';
    } else if (code >= 32 && code !== 127) {
      cleaned += value[i];
    }
  }
  return cleaned.replace(/\s+/g, ' ').trim();
}

/** Escape untrusted user text for safe inclusion inside the HTML email body. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Independent server-side validation for contact form payloads.
 * Rejects missing fields, malformed emails, control chars, oversized inputs, and bot honeypots.
 */
export function validateContactPayload(input: unknown): {
  valid: boolean;
  error?: string;
  data?: ValidatedContactData;
  isSpamBot?: boolean;
} {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, error: 'Malformed request body.' };
  }

  if (hasDangerousObjectKeys(input)) {
    return { valid: false, error: 'Invalid request structure.' };
  }

  const raw = input as Record<string, unknown>;

  // Hidden honeypot check
  if (typeof raw.website === 'string' && raw.website.trim().length > 0) {
    return { valid: false, isSpamBot: true, error: 'Unable to process submission.' };
  }

  if (
    typeof raw.name !== 'string' ||
    typeof raw.email !== 'string' ||
    typeof raw.subject !== 'string' ||
    typeof raw.message !== 'string'
  ) {
    return {
      valid: false,
      error: 'Please complete all required fields (Name, Email, Subject, Message).',
    };
  }

  // Reject explicit CR/LF injection attempts in header-bound fields
  if (/[\r\n]/.test(raw.name) || /[\r\n]/.test(raw.email) || /[\r\n]/.test(raw.subject)) {
    return {
      valid: false,
      error: 'Invalid characters detected in header fields.',
    };
  }

  const name = sanitizeHeaderValue(raw.name);
  const email = sanitizeHeaderValue(raw.email).toLowerCase();
  const subject = sanitizeHeaderValue(raw.subject);
  const message = raw.message.replace(/\r\n/g, '\n').split(String.fromCharCode(0)).join('').trim();

  if (!name || !email || !subject || !message) {
    return {
      valid: false,
      error: 'Please complete all required fields (Name, Email, Subject, Message).',
    };
  }

  if (name.length < FIELD_LIMITS.nameMin || name.length > FIELD_LIMITS.nameMax) {
    return {
      valid: false,
      error: `Name must be between ${FIELD_LIMITS.nameMin} and ${FIELD_LIMITS.nameMax} characters.`,
    };
  }

  if (email.length > FIELD_LIMITS.emailMax || !EMAIL_PATTERN.test(email)) {
    return {
      valid: false,
      error: 'Please provide a valid email address.',
    };
  }

  if (
    subject.length < FIELD_LIMITS.subjectMin ||
    subject.length > FIELD_LIMITS.subjectMax
  ) {
    return {
      valid: false,
      error: `Subject must be between ${FIELD_LIMITS.subjectMin} and ${FIELD_LIMITS.subjectMax} characters.`,
    };
  }

  if (
    message.length < FIELD_LIMITS.messageMin ||
    message.length > FIELD_LIMITS.messageMax
  ) {
    return {
      valid: false,
      error: `Message must be between ${FIELD_LIMITS.messageMin} and ${FIELD_LIMITS.messageMax} characters.`,
    };
  }

  let fileLink: string | undefined;
  if (raw.fileLink !== undefined) {
    if (typeof raw.fileLink !== 'string') {
      return { valid: false, error: 'Invalid cloud file link format.' };
    }
    if (/[\r\n]/.test(raw.fileLink)) {
      return { valid: false, error: 'Invalid characters detected in cloud file link.' };
    }
    const trimmedLink = sanitizeHeaderValue(raw.fileLink);
    if (trimmedLink.length > 0) {
      if (trimmedLink.length > FIELD_LIMITS.fileLinkMax) {
        return {
          valid: false,
          error: `Cloud file link must not exceed ${FIELD_LIMITS.fileLinkMax} characters.`,
        };
      }
      try {
        const parsed = new URL(trimmedLink);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
          return {
            valid: false,
            error: 'Cloud file link must start with https:// or http://.',
          };
        }
        fileLink = parsed.href;
      } catch {
        return {
          valid: false,
          error: 'Please enter a valid cloud share link (https://...).',
        };
      }
    }
  }

  const attachments: ValidatedAttachment[] = [];
  if (raw.attachments !== undefined) {
    if (!Array.isArray(raw.attachments)) {
      return { valid: false, error: 'Invalid attachments format.' };
    }
    if (raw.attachments.length > FIELD_LIMITS.maxAttachments) {
      return {
        valid: false,
        error: `You can attach up to ${FIELD_LIMITS.maxAttachments} files per message.`,
      };
    }

    let totalDecodedBytes = 0;
    for (const item of raw.attachments) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        return { valid: false, error: 'Invalid attachment item.' };
      }
      const entry = item as Record<string, unknown>;
      if (
        typeof entry.filename !== 'string' ||
        typeof entry.contentBase64 !== 'string'
      ) {
        return { valid: false, error: 'Each attachment must include a filename and file data.' };
      }
      const safeName = sanitizeAttachmentFilename(entry.filename);
      const dot = safeName.lastIndexOf('.');
      const ext = dot >= 0 ? safeName.slice(dot).toLowerCase() : '';
      const allowedMimes = ALLOWED_ATTACHMENT_EXTENSIONS[ext];
      if (!allowedMimes) {
        return {
          valid: false,
          error: `Unsupported file type (${safeName}). Allowed: PDF, DOC, DOCX, TXT, CSV, XLS/XLSX, PPT/PPTX, JPG, PNG, WEBP, GIF, ZIP.`,
        };
      }

      const declaredMime =
        typeof entry.contentType === 'string'
          ? sanitizeHeaderValue(entry.contentType).toLowerCase().split(';')[0]
          : '';
      // Accept browser-declared mime if valid for extension, or fall back to canonical mime
      const resolvedMime =
        declaredMime && allowedMimes.includes(declaredMime)
          ? declaredMime
          : declaredMime === '' || declaredMime === 'application/octet-stream'
            ? allowedMimes[0]
            : null;
      if (!resolvedMime) {
        return {
          valid: false,
          error: `File MIME type does not match extension for ${safeName}.`,
        };
      }

      const cleanBase64 = entry.contentBase64.replace(/\s+/g, '');
      if (!cleanBase64 || cleanBase64.length % 4 !== 0 || !BASE64_PATTERN.test(cleanBase64)) {
        return {
          valid: false,
          error: `Corrupted attachment encoding for ${safeName}.`,
        };
      }

      const buffer = Buffer.from(cleanBase64, 'base64');
      if (buffer.length === 0) {
        return {
          valid: false,
          error: `Attachment ${safeName} is empty.`,
        };
      }
      totalDecodedBytes += buffer.length;
      if (totalDecodedBytes > FIELD_LIMITS.maxAttachmentBytes) {
        return {
          valid: false,
          error: 'Total attachment size must not exceed 3 MB.',
        };
      }

      const magic = verifyFileMagicBytes(ext, buffer);
      if (!magic.valid) {
        return {
          valid: false,
          error: `Rejected attachment (${safeName}): ${magic.reason ?? 'Invalid file signature.'}`,
        };
      }

      attachments.push({
        filename: safeName,
        contentType: resolvedMime,
        content: buffer,
        sizeBytes: buffer.length,
      });
    }
  }

  return {
    valid: true,
    data: { name, email, subject, message, ...(fileLink ? { fileLink } : {}), attachments },
  };
}

/** Read and validate SMTP config from server environment variables via modular provisioner. */
export function readSmtpConfig(env: NodeJS.ProcessEnv = process.env): SmtpConfig | null {
  return parseEnvSmtpBundle(env);
}

/** Build professional responsive HTML + plain-text email templates. */
export function buildContactEmail(
  data: ValidatedContactData,
  config: Pick<SmtpConfig, 'user' | 'receiver'>,
  now: Date = new Date()
) {
  const isoTimestamp = now.toISOString();
  const istTimestamp = new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'full',
    timeStyle: 'long',
    timeZone: 'Asia/Kolkata',
  }).format(now);

  const safeNameHtml = escapeHtml(data.name);
  const safeEmailHtml = escapeHtml(data.email);
  const safeSubjectHtml = escapeHtml(data.subject);
  const safeMessageHtml = escapeHtml(data.message).replace(/\n/g, '<br />');
  const quotedReplyName = data.name.replace(/["\\]/g, '');

  const mailSubject = `New Portfolio Inquiry: ${data.subject}`;

  const attachmentLines =
    data.attachments.length > 0
      ? data.attachments.map((att) => `- ${att.filename} (${formatBytes(att.sizeBytes)})`)
      : ['None'];

  const attachmentsHtmlSection =
    data.attachments.length > 0
      ? `
          <tr>
            <td style="padding:12px 32px 12px 32px;">
              <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#F45126;">
                Attached Files (${data.attachments.length})
              </p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#1A0D08;border:1px solid #302823;border-radius:10px;">
                ${data.attachments
                  .map(
                    (att, idx) => `<tr>
                  <td style="padding:10px 16px;${idx < data.attachments.length - 1 ? 'border-bottom:1px solid #302823;' : ''}font-size:13px;color:#FBFAF8;">
                    <strong style="color:#FF9B72;">${escapeHtml(att.filename)}</strong>
                    <span style="color:#A7A09B;"> &bull; ${escapeHtml(formatBytes(att.sizeBytes))}</span>
                  </td>
                </tr>`
                  )
                  .join('')}
              </table>
            </td>
          </tr>`
      : '';

  const fileLinkHtmlSection = data.fileLink
    ? `
          <tr>
            <td style="padding:12px 32px 12px 32px;">
              <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#F45126;">
                Large File Cloud Link
              </p>
              <div style="background-color:#1A0D08;border:1px solid #302823;border-radius:10px;padding:12px 16px;font-size:13px;word-break:break-all;">
                <a href="${escapeHtml(data.fileLink)}" target="_blank" rel="noopener noreferrer" style="color:#FF9B72;text-decoration:underline;">
                  ${escapeHtml(data.fileLink)}
                </a>
              </div>
            </td>
          </tr>`
    : '';

  const text = [
    'NEW PORTFOLIO CONTACT INQUIRY',
    '========================================',
    '',
    'PERSONAL INFORMATION',
    `Name: ${data.name}`,
    `Email Address: ${data.email}`,
    `Subject: ${data.subject}`,
    '',
    'MESSAGE DETAILS',
    data.message,
    '',
    'ATTACHMENTS',
    ...attachmentLines,
    ...(data.fileLink ? ['', 'LARGE FILE CLOUD LINK', data.fileLink] : []),
    '',
    'SOURCE',
    'Personal Portfolio Website',
    '',
    'SUBMISSION INFORMATION',
    `Submission date and time: ${istTimestamp} (${isoTimestamp})`,
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeSubjectHtml}</title>
</head>
<body style="margin:0;padding:0;background-color:#080808;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#FBFAF8;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#080808;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;background-color:#111111;border:1px solid #302823;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#F45126,#FF713B,#FF9B72);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:28px 32px 20px 32px;border-bottom:1px solid #302823;">
              <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#FF713B;">
                Personal Portfolio Website
              </p>
              <h1 style="margin:0;font-size:24px;line-height:1.25;font-weight:800;letter-spacing:0.02em;color:#FBFAF8;">
                NEW PORTFOLIO CONTACT INQUIRY
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px 8px 32px;">
              <p style="margin:0 0 12px 0;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#F45126;">
                Personal Information
              </p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#1A0D08;border:1px solid #302823;border-radius:10px;">
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #302823;width:130px;font-size:12px;font-weight:700;text-transform:uppercase;color:#A7A09B;">Name</td>
                  <td style="padding:12px 16px;border-bottom:1px solid #302823;font-size:15px;font-weight:600;color:#FBFAF8;">${safeNameHtml}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #302823;font-size:12px;font-weight:700;text-transform:uppercase;color:#A7A09B;">Email Address</td>
                  <td style="padding:12px 16px;border-bottom:1px solid #302823;font-size:15px;color:#FF9B72;">
                    <a href="mailto:${safeEmailHtml}" style="color:#FF9B72;text-decoration:none;">${safeEmailHtml}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;font-size:12px;font-weight:700;text-transform:uppercase;color:#A7A09B;">Subject</td>
                  <td style="padding:12px 16px;font-size:15px;font-weight:600;color:#FBFAF8;">${safeSubjectHtml}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px 12px 32px;">
              <p style="margin:0 0 12px 0;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#F45126;">
                Message Details
              </p>
              <div style="background-color:#F4F0E8;color:#080808;border-radius:10px;padding:18px 20px;font-size:15px;line-height:1.65;border-left:4px solid #F45126;">
                ${safeMessageHtml}
              </div>
            </td>
          </tr>
          ${attachmentsHtmlSection}
          ${fileLinkHtmlSection}
          <tr>
            <td style="padding:16px 32px 28px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="border-radius:999px;background-color:#F45126;">
                    <a href="mailto:${safeEmailHtml}?subject=${encodeURIComponent(`Re: ${data.subject}`)}" style="display:inline-block;padding:12px 24px;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#080808;text-decoration:none;">
                      Reply to ${safeNameHtml}
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:18px 0 0 0;padding-top:16px;border-top:1px solid #302823;font-size:12px;line-height:1.55;color:#A7A09B;">
                <strong style="color:#FBFAF8;">Source:</strong> Personal Portfolio Website<br />
                <strong style="color:#FBFAF8;">Submission date and time:</strong> ${escapeHtml(istTimestamp)} (${escapeHtml(isoTimestamp)})
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:14px 0 0 0;font-size:11px;color:#A7A09B;">
          Click <strong>Reply</strong> in Gmail to respond directly to ${safeEmailHtml}.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    from: {
      name: 'Satyabrata Portfolio',
      address: config.user,
    },
    to: config.receiver,
    replyTo: quotedReplyName
      ? `"${quotedReplyName}" <${data.email}>`
      : data.email,
    subject: mailSubject,
    text,
    html,
    attachments: data.attachments.map((att) => ({
      filename: att.filename,
      content: att.content,
      contentType: att.contentType,
    })),
  };
}

/**
 * Normalize loopback and IPv4-mapped IPv6 addresses so rate-limit keys stay consistent.
 */
export function normalizeClientIp(ip: string): string {
  const clean = ip.trim().toLowerCase();
  if (!clean) return 'unknown';
  if (clean === '::1' || clean === '::ffff:127.0.0.1') return '127.0.0.1';
  if (clean.startsWith('::ffff:')) return clean.slice(7);
  return clean;
}

/**
 * Map Nodemailer / SMTP errors to safe, specific visitor-facing HTTP status and message.
 * Never leaks credentials, SMTP responses, or internal host details.
 */
export function classifySmtpError(err: unknown): {
  code: string;
  status: number;
  error: string;
} {
  const errObj = err && typeof err === 'object' ? (err as Record<string, unknown>) : {};
  const code = typeof errObj.code === 'string' ? errObj.code.toUpperCase() : 'SMTP_ERROR';
  const responseCode =
    typeof errObj.responseCode === 'number' ? errObj.responseCode : undefined;

  if (code === 'EAUTH' || responseCode === 534 || responseCode === 535) {
    return {
      code,
      status: 503,
      error: 'Email service configuration needs attention. Please try again later.',
    };
  }

  if (
    code === 'ECONNECTION' ||
    code === 'ESOCKET' ||
    code === 'ETIMEDOUT' ||
    code === 'EDNS' ||
    code === 'ECONNREFUSED' ||
    code === 'ECONNRESET' ||
    code === 'EHOSTUNREACH' ||
    code === 'ENOTFOUND'
  ) {
    return {
      code,
      status: 503,
      error: 'Unable to connect to the email service. Please try again later.',
    };
  }

  return {
    code,
    status: 502,
    error: 'Unable to send your message right now. Please try again later.',
  };
}

/**
 * Two-tier in-memory per-IP rate limiter + duplicate submission detector.
 * - Attempt burst limit (25 / 10 min) shields against automated flooding.
 * - Delivery quota (10 accepted sends / 10 min) stops inbox spam without penalizing
 *   legitimate visitors for typos, validation failures, or transient SMTP errors.
 * Note: For multi-instance / serverless deployments (e.g., Vercel), pair with
 * Upstash Redis or Vercel WAF rate limiting for cross-instance persistence.
 */
export function createContactGuard() {
  const attemptHits = new Map<string, number[]>();
  const deliveryHits = new Map<string, number[]>();
  const recentFingerprints = new Map<string, number>();

  function capMapSize<T>(map: Map<string, T>) {
    while (map.size > MAX_TRACKED_KEYS) {
      const oldestKey = map.keys().next().value;
      if (oldestKey === undefined) break;
      map.delete(oldestKey);
    }
  }

  function pruneBucket(bucket: Map<string, number[]>, now: number) {
    for (const [ip, hits] of bucket.entries()) {
      const fresh = hits.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) bucket.delete(ip);
      else bucket.set(ip, fresh);
    }
    capMapSize(bucket);
  }

  function prune(now: number) {
    pruneBucket(attemptHits, now);
    pruneBucket(deliveryHits, now);
    for (const [fp, ts] of recentFingerprints.entries()) {
      if (now - ts >= DUPLICATE_WINDOW_MS) recentFingerprints.delete(fp);
    }
    capMapSize(recentFingerprints);
  }

  function retryAfter(hits: number[], now: number): number {
    const oldest = hits[0] ?? now;
    return Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
  }

  return {
    checkAttemptLimit(rawIp: string, now: number = Date.now()) {
      const ip = normalizeClientIp(rawIp);
      prune(now);
      const hits = attemptHits.get(ip) ?? [];
      if (hits.length >= MAX_ATTEMPTS_PER_WINDOW) {
        return { allowed: false, retryAfterSec: retryAfter(hits, now) };
      }
      hits.push(now);
      attemptHits.set(ip, hits);
      return { allowed: true, retryAfterSec: 0 };
    },
    checkDeliveryLimit(rawIp: string, now: number = Date.now()) {
      const ip = normalizeClientIp(rawIp);
      prune(now);
      const hits = deliveryHits.get(ip) ?? [];
      if (hits.length >= MAX_DELIVERIES_PER_WINDOW) {
        return { allowed: false, retryAfterSec: retryAfter(hits, now) };
      }
      return { allowed: true, retryAfterSec: 0 };
    },
    checkDuplicate(
      rawIp: string,
      data: ValidatedContactData,
      now: number = Date.now()
    ) {
      const ip = normalizeClientIp(rawIp);
      prune(now);
      const attachmentSig = data.attachments
        .map((a) => `${a.filename}:${a.sizeBytes}`)
        .join(',');
      const fp = crypto
        .createHash('sha256')
        .update(`${ip}|${data.email}|${data.subject}|${data.message}|${data.fileLink ?? ''}|${attachmentSig}`)
        .digest('hex');
      const prev = recentFingerprints.get(fp);
      if (prev && now - prev < DUPLICATE_WINDOW_MS) {
        return { duplicate: true, key: fp };
      }
      return { duplicate: false, key: fp };
    },
    recordSent(rawIp: string, key: string, now: number = Date.now()) {
      const ip = normalizeClientIp(rawIp);
      const hits = deliveryHits.get(ip) ?? [];
      hits.push(now);
      deliveryHits.set(ip, hits);
      recentFingerprints.set(key, now);
    },
    reset() {
      attemptHits.clear();
      deliveryHits.clear();
      recentFingerprints.clear();
    },
  };
}

export const defaultContactGuard = createContactGuard();

export type TransporterFactory = (config: SmtpConfig) => Pick<Transporter, 'sendMail'>;

export function createGmailTransporter(config: SmtpConfig): Transporter {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    connectionTimeout: 25000,
    greetingTimeout: 25000,
    socketTimeout: 120000,
  });
}

export function extractClientIp(
  headers: Record<string, string | string[] | undefined>,
  fallback = 'unknown'
): string {
  const fwd = headers['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd;
  if (raw && typeof raw === 'string') {
    const first = raw.split(',')[0]?.trim();
    if (first) return normalizeClientIp(first);
  }
  const realIp = headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) return normalizeClientIp(realIp);
  return normalizeClientIp(fallback);
}

/**
 * Core POST /api/contact handler used by both Vercel serverless (`api/contact.ts`)
 * and local Vite middleware (`vite.config.ts`). Never leaks credentials or internals.
 */
export async function handleContactSubmission(options: {
  method?: string;
  body: unknown;
  clientIp: string;
  env?: NodeJS.ProcessEnv;
  guard?: ReturnType<typeof createContactGuard>;
  transporterFactory?: TransporterFactory;
}): Promise<ContactApiResult> {
  const method = (options.method ?? 'GET').toUpperCase();
  if (method !== 'POST') {
    return {
      status: 405,
      headers: { Allow: 'POST' },
      body: { ok: false, error: 'Method not allowed.' },
    };
  }

  const guard = options.guard ?? defaultContactGuard;
  const attempt = guard.checkAttemptLimit(options.clientIp);
  if (!attempt.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(attempt.retryAfterSec) },
      body: {
        ok: false,
        error: 'Too many requests. Please wait before trying again.',
      },
    };
  }

  const validation = validateContactPayload(options.body);
  if (!validation.valid || !validation.data) {
    return {
      status: 400,
      body: {
        ok: false,
        error: validation.error ?? 'Invalid form submission.',
      },
    };
  }

  const dup = guard.checkDuplicate(options.clientIp, validation.data);
  if (dup.duplicate) {
    return {
      status: 429,
      headers: { 'Retry-After': '60' },
      body: {
        ok: false,
        error: 'This message was just sent. Please wait before trying again.',
      },
    };
  }

  const delivery = guard.checkDeliveryLimit(options.clientIp);
  if (!delivery.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(delivery.retryAfterSec) },
      body: {
        ok: false,
        error: 'Too many requests. Please wait before trying again.',
      },
    };
  }

  const smtpConfig = readSmtpConfig(options.env ?? process.env);
  if (!smtpConfig) {
    return {
      status: 503,
      body: {
        ok: false,
        error: 'Email service configuration needs attention. Please try again later.',
      },
    };
  }

  if (activeSmtpSends >= MAX_CONCURRENT_SENDS) {
    return {
      status: 503,
      headers: { 'Retry-After': '10' },
      body: {
        ok: false,
        error: 'Email service is currently busy. Please try again in a few seconds.',
      },
    };
  }

  const startedAt = Date.now();
  activeSmtpSends += 1;
  try {
    const factory = options.transporterFactory ?? createGmailTransporter;
    const transporter = factory(smtpConfig);
    const mail = buildContactEmail(validation.data, smtpConfig);
    const info = await transporter.sendMail(mail);

    if (!info || !info.accepted || info.accepted.length === 0) {
      console.error(`[contact-api] Rejected by SMTP (files=${validation.data.attachments.length})`);
      return {
        status: 502,
        body: {
          ok: false,
          error: 'Unable to send your message right now. Please try again later.',
        },
      };
    }

    guard.recordSent(options.clientIp, dup.key);
    console.info(
      `[contact-api] Accepted (files=${validation.data.attachments.length} elapsed=${Date.now() - startedAt}ms)`
    );
    return {
      status: 200,
      body: {
        ok: true,
        message: 'Your message has been sent successfully!',
        messageId: typeof info.messageId === 'string' ? info.messageId : undefined,
      },
    };
  } catch (err) {
    const classified = classifySmtpError(err);
    const responseCode =
      err && typeof err === 'object' && 'responseCode' in err
        ? String((err as { responseCode?: unknown }).responseCode)
        : '';
    // Log sanitized error code only — never print SMTP credentials or raw auth payloads
    console.error(
      `[contact-api] Delivery failed (code=${classified.code}${responseCode ? ` smtp=${responseCode}` : ''} files=${validation.data.attachments.length} elapsed=${Date.now() - startedAt}ms)`
    );
    return {
      status: classified.status,
      body: {
        ok: false,
        error: classified.error,
      },
    };
  } finally {
    activeSmtpSends = Math.max(0, activeSmtpSends - 1);
  }
}
