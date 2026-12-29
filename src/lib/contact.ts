import { PROFILE } from '../data/profile';

export interface ContactAttachmentPayload {
  filename: string;
  contentType: string;
  contentBase64: string;
  sizeBytes: number;
}

export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Optional cloud share link (Google Drive / Dropbox / OneDrive) for files > 3 MB */
  fileLink?: string;
  /** Hidden honeypot anti-spam field — leave empty for human submissions */
  website?: string;
}

export interface ContactValidationResult {
  valid: boolean;
  error?: string;
}

export interface ContactSubmitResponse {
  ok: boolean;
  status: number;
  message?: string;
  error?: string;
}

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  subjectMin: 3,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 5000,
  fileLinkMax: 500,
  maxAttachments: 5,
  maxAttachmentBytes: 3 * 1024 * 1024, // 3 MB combined (safe under Vercel 4.5 MB body cap)
} as const;

export const ACCEPTED_ATTACHMENT_TYPES =
  '.pdf,.doc,.docx,.txt,.csv,.xlsx,.xls,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.gif,.zip';

const ALLOWED_EXTENSIONS = new Set(
  ACCEPTED_ATTACHMENT_TYPES.split(',').map((ext) => ext.trim().toLowerCase())
);

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isAllowedAttachment(file: File): boolean {
  const dot = file.name.lastIndexOf('.');
  if (dot < 0) return false;
  const ext = file.name.slice(dot).toLowerCase();
  return ALLOWED_EXTENSIONS.has(ext);
}

/** Convert a browser File object into base64 payload (stripping data-URL prefix). */
export function readFileAsBase64(file: File): Promise<ContactAttachmentPayload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error(`Unable to read ${file.name}.`));
        return;
      }
      const comma = result.indexOf(',');
      const base64 = comma >= 0 ? result.slice(comma + 1) : result;
      resolve({
        filename: file.name,
        contentType: file.type || 'application/octet-stream',
        contentBase64: base64,
        sizeBytes: file.size,
      });
    };
    reader.onerror = () => reject(new Error(`Unable to read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

export function validateContactForm(
  values: ContactFormValues
): ContactValidationResult {
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!name || !email || !subject || !message) {
    return {
      valid: false,
      error:
        'Please complete all fields with a valid email address before submitting.',
    };
  }

  if (name.length < CONTACT_LIMITS.nameMin || name.length > CONTACT_LIMITS.nameMax) {
    return {
      valid: false,
      error: `Name must be between ${CONTACT_LIMITS.nameMin} and ${CONTACT_LIMITS.nameMax} characters.`,
    };
  }

  if (email.length > CONTACT_LIMITS.emailMax || !EMAIL_PATTERN.test(email)) {
    return {
      valid: false,
      error: 'Please enter a valid email address before submitting.',
    };
  }

  if (
    subject.length < CONTACT_LIMITS.subjectMin ||
    subject.length > CONTACT_LIMITS.subjectMax
  ) {
    return {
      valid: false,
      error: `Subject must be between ${CONTACT_LIMITS.subjectMin} and ${CONTACT_LIMITS.subjectMax} characters.`,
    };
  }

  if (
    message.length < CONTACT_LIMITS.messageMin ||
    message.length > CONTACT_LIMITS.messageMax
  ) {
    return {
      valid: false,
      error: `Message must be between ${CONTACT_LIMITS.messageMin} and ${CONTACT_LIMITS.messageMax} characters.`,
    };
  }

  const fileLink = (values.fileLink ?? '').trim();
  if (fileLink) {
    if (fileLink.length > CONTACT_LIMITS.fileLinkMax) {
      return {
        valid: false,
        error: `Cloud file link must not exceed ${CONTACT_LIMITS.fileLinkMax} characters.`,
      };
    }
    try {
      const parsed = new URL(fileLink);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return {
          valid: false,
          error: 'Cloud file link must start with https:// or http://.',
        };
      }
    } catch {
      return {
        valid: false,
        error: 'Please enter a valid cloud share link (https://...).',
      };
    }
  }

  return { valid: true };
}

export function buildMailtoUrl(values: ContactFormValues): string {
  const subject = encodeURIComponent(values.subject.trim());
  const body = encodeURIComponent(
    `Hi Satyabrata,\n\n${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`
  );
  return `mailto:${PROFILE.contact.email}?subject=${subject}&body=${body}`;
}

/**
 * Sends contact form payload (including optional attachments) to /api/contact.
 * Returns ok=true ONLY when the server confirms SMTP acceptance (HTTP 2xx + ok:true).
 */
export async function submitContactMessage(
  values: ContactFormValues,
  attachments: ContactAttachmentPayload[] = []
): Promise<ContactSubmitResponse> {
  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim() || '/api/contact';
  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller
    ? window.setTimeout(() => controller.abort(), 120000)
    : undefined;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      signal: controller?.signal,
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
        fileLink: (values.fileLink ?? '').trim(),
        website: values.website ?? '',
        attachments: attachments.map(({ filename, contentType, contentBase64 }) => ({
          filename,
          contentType,
          contentBase64,
        })),
      }),
    });
  } finally {
    if (timeoutId !== undefined) window.clearTimeout(timeoutId);
  }

  let data: { ok?: boolean; message?: string; error?: string } = {};
  try {
    data = (await response.json()) as { ok?: boolean; message?: string; error?: string };
  } catch {
    data = {};
  }

  if (!response.ok || data.ok !== true) {
    const allowedStatuses = new Set([400, 413, 415, 429, 502, 503]);
    return {
      ok: false,
      status: response.status,
      error:
        allowedStatuses.has(response.status) && typeof data.error === 'string' && data.error.trim()
          ? data.error
          : 'Unable to send your message right now. Please try again later.',
    };
  }

  return {
    ok: true,
    status: response.status,
    message: data.message,
  };
}
