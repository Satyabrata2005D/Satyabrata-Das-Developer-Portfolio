// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  FIELD_LIMITS,
  buildContactEmail,
  createContactGuard,
  handleContactSubmission,
  hasDangerousObjectKeys,
  normalizeClientIp,
  validateContactPayload,
  verifyFileMagicBytes,
  verifyRequestOrigin,
} from '../server/contactHandler';

const MOCK_ENV: NodeJS.ProcessEnv = {
  SMTP_HOST: 'smtp.gmail.com',
  SMTP_PORT: '465',
  SMTP_SECURE: 'true',
  SMTP_USER: 'satyabrataprojectsworkspaces@gmail.com',
  SMTP_PASS: 'mock-secret-app-password',
  CONTACT_RECEIVER: 'satyabrataprojectsworkspaces@gmail.com',
};

const VALID_PAYLOAD = {
  name: 'Alex Developer',
  email: 'alex@example.com',
  subject: 'Engineering Collaboration',
  message: 'Hello Satyabrata, I would love to discuss a full-stack collaboration opportunity.',
};

describe('Contact API & SMTP Handler', () => {
  it('validates and sends a well-formatted email with visitor Reply-To and authenticated From', async () => {
    const sendMail = vi.fn().mockResolvedValue({
      accepted: ['satyabrataprojectsworkspaces@gmail.com'],
      rejected: [],
      messageId: '<test-123@gmail.com>',
    });

    const result = await handleContactSubmission({
      method: 'POST',
      body: VALID_PAYLOAD,
      clientIp: '203.0.113.10',
      env: MOCK_ENV,
      guard: createContactGuard(),
      transporterFactory: () => ({ sendMail }),
    });

    expect(result.status).toBe(200);
    expect(result.body.ok).toBe(true);
    expect(result.body.message).toBe('Your message has been sent successfully!');
    expect(sendMail).toHaveBeenCalledTimes(1);

    const sentMail = sendMail.mock.calls[0][0];
    expect(sentMail.to).toBe('satyabrataprojectsworkspaces@gmail.com');
    expect(sentMail.from).toEqual({
      name: 'Satyabrata Portfolio',
      address: 'satyabrataprojectsworkspaces@gmail.com',
    });
    expect(sentMail.replyTo).toBe('"Alex Developer" <alex@example.com>');
    expect(sentMail.subject).toBe('New Portfolio Inquiry: Engineering Collaboration');
    expect(sentMail.text).toContain('NEW PORTFOLIO CONTACT INQUIRY');
    expect(sentMail.html).toContain('Engineering Collaboration');
  });

  it('normalizes loopback IPv4/IPv6 addresses consistently', () => {
    expect(normalizeClientIp('::1')).toBe('127.0.0.1');
    expect(normalizeClientIp('::ffff:127.0.0.1')).toBe('127.0.0.1');
    expect(normalizeClientIp('::ffff:203.0.113.7')).toBe('203.0.113.7');
  });

  it('does not block a legitimate send after multiple validation errors from the same IP', async () => {
    const guard = createContactGuard();
    const sendMail = vi.fn().mockResolvedValue({
      accepted: ['satyabrataprojectsworkspaces@gmail.com'],
      rejected: [],
      messageId: '<after-typos@gmail.com>',
    });

    // Simulate 8 validation errors / honeypots from the same IP
    for (let i = 0; i < 8; i++) {
      const bad = await handleContactSubmission({
        method: 'POST',
        body: { name: 'A', email: 'bad', subject: 'Hi', message: 'short' },
        clientIp: '::1',
        env: MOCK_ENV,
        guard,
        transporterFactory: () => ({ sendMail }),
      });
      expect(bad.status).toBe(400);
    }

    // Legitimate send right after MUST succeed (previously failed with 429!)
    const ok = await handleContactSubmission({
      method: 'POST',
      body: VALID_PAYLOAD,
      clientIp: '127.0.0.1',
      env: MOCK_ENV,
      guard,
      transporterFactory: () => ({ sendMail }),
    });
    expect(ok.status).toBe(200);
    expect(ok.body.ok).toBe(true);
  });

  it('rejects empty submissions, invalid emails, overly long messages, and CR/LF header injection', () => {
    expect(validateContactPayload({}).valid).toBe(false);
    expect(
      validateContactPayload({ ...VALID_PAYLOAD, email: 'not-an-email' }).valid
    ).toBe(false);
    expect(
      validateContactPayload({
        ...VALID_PAYLOAD,
        message: 'x'.repeat(FIELD_LIMITS.messageMax + 5),
      }).valid
    ).toBe(false);
    expect(
      validateContactPayload({
        ...VALID_PAYLOAD,
        subject: 'Hi\r\nBcc: evil@attacker.com',
      }).valid
    ).toBe(false);
    expect(
      validateContactPayload({
        ...VALID_PAYLOAD,
        website: 'http://spam-bot.example',
      }).isSpamBot
    ).toBe(true);
  });

  it('escapes HTML in visitor content inside email template', () => {
    const mail = buildContactEmail(
      {
        name: '<script>alert(1)</script>',
        email: 'user@example.com',
        subject: 'Test Subject',
        message: '<b>Hello</b> & welcome',
        attachments: [],
      },
      {
        user: 'satyabrataprojectsworkspaces@gmail.com',
        receiver: 'satyabrataprojectsworkspaces@gmail.com',
      }
    );
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(mail.html).toContain('&lt;b&gt;Hello&lt;/b&gt; &amp; welcome');
  });

  it('reports specific safe error for SMTP auth failure without exposing credentials', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const authErr = Object.assign(
      new Error('535 Invalid credentials mock-secret-app-password'),
      { code: 'EAUTH', responseCode: 535 }
    );
    const result = await handleContactSubmission({
      method: 'POST',
      body: VALID_PAYLOAD,
      clientIp: '203.0.113.11',
      env: MOCK_ENV,
      guard: createContactGuard(),
      transporterFactory: () => ({
        sendMail: vi.fn().mockRejectedValue(authErr),
      }),
    });

    expect(result.status).toBe(503);
    expect(result.body.error).toBe(
      'Email service configuration needs attention. Please try again later.'
    );
    expect(JSON.stringify(result.body)).not.toContain('mock-secret-app-password');
    expect(errSpy.mock.calls.flat().join(' ')).not.toContain('mock-secret-app-password');
    errSpy.mockRestore();
  });

  it('reports specific safe error for SMTP connection failure', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const connErr = Object.assign(new Error('connect ETIMEDOUT smtp.gmail.com'), {
      code: 'ETIMEDOUT',
    });
    const result = await handleContactSubmission({
      method: 'POST',
      body: VALID_PAYLOAD,
      clientIp: '203.0.113.12',
      env: MOCK_ENV,
      guard: createContactGuard(),
      transporterFactory: () => ({
        sendMail: vi.fn().mockRejectedValue(connErr),
      }),
    });

    expect(result.status).toBe(503);
    expect(result.body.error).toBe(
      'Unable to connect to the email service. Please try again later.'
    );
    errSpy.mockRestore();
  });

  it('enforces duplicate-submission protection and genuine delivery rate limit (10/10m)', async () => {
    const guard = createContactGuard();
    const sendMail = vi.fn().mockResolvedValue({
      accepted: ['satyabrataprojectsworkspaces@gmail.com'],
      rejected: [],
      messageId: '<dup@gmail.com>',
    });

    const first = await handleContactSubmission({
      method: 'POST',
      body: VALID_PAYLOAD,
      clientIp: '198.51.100.5',
      env: MOCK_ENV,
      guard,
      transporterFactory: () => ({ sendMail }),
    });
    expect(first.status).toBe(200);

    // Immediate identical duplicate blocked (429)
    const dup = await handleContactSubmission({
      method: 'POST',
      body: VALID_PAYLOAD,
      clientIp: '198.51.100.5',
      env: MOCK_ENV,
      guard,
      transporterFactory: () => ({ sendMail }),
    });
    expect(dup.status).toBe(429);

    // 9 more distinct legitimate sends succeed (total 10 delivered)
    for (let i = 0; i < 9; i++) {
      const r = await handleContactSubmission({
        method: 'POST',
        body: { ...VALID_PAYLOAD, subject: `Unique Inquiry ${i}` },
        clientIp: '198.51.100.5',
        env: MOCK_ENV,
        guard,
        transporterFactory: () => ({ sendMail }),
      });
      expect(r.status).toBe(200);
    }

    // 11th delivery blocked cleanly with HTTP 429
    const blocked = await handleContactSubmission({
      method: 'POST',
      body: { ...VALID_PAYLOAD, subject: 'Over Delivery Limit' },
      clientIp: '198.51.100.5',
      env: MOCK_ENV,
      guard,
      transporterFactory: () => ({ sendMail }),
    });
    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toBe(
      'Too many requests. Please wait before trying again.'
    );
    expect(blocked.headers?.['Retry-After']).toBeDefined();
  });

  it('accepts valid photo/document attachments, sanitizes filenames, and rejects unsafe types or oversized files', async () => {
    const samplePdfBase64 = Buffer.from('%PDF-1.4 sample test doc').toString('base64');
    const samplePngBase64 = Buffer.from('89504e470d0a1a0a', 'hex').toString('base64');
    const sendMail = vi.fn().mockResolvedValue({
      accepted: ['satyabrataprojectsworkspaces@gmail.com'],
      rejected: [],
      messageId: '<att@gmail.com>',
    });

    const ok = await handleContactSubmission({
      method: 'POST',
      body: {
        ...VALID_PAYLOAD,
        attachments: [
          {
            filename: '../../evil/path/resume.pdf',
            contentType: 'application/pdf',
            contentBase64: samplePdfBase64,
          },
          {
            filename: 'photo.png',
            contentType: 'image/png',
            contentBase64: samplePngBase64,
          },
        ],
      },
      clientIp: '203.0.113.50',
      env: MOCK_ENV,
      guard: createContactGuard(),
      transporterFactory: () => ({ sendMail }),
    });

    expect(ok.status).toBe(200);
    const mail = sendMail.mock.calls[0][0];
    expect(mail.attachments).toHaveLength(2);
    expect(mail.attachments[0].filename).not.toContain('..');
    expect(mail.attachments[0].filename).not.toContain('/');
    expect(mail.attachments[0].filename.endsWith('resume.pdf')).toBe(true);
    expect(Buffer.isBuffer(mail.attachments[0].content)).toBe(true);
    expect(mail.text).toContain('ATTACHMENTS');
    expect(mail.html).toContain('photo.png');

    // Disallowed executable/script extensions rejected
    expect(
      validateContactPayload({
        ...VALID_PAYLOAD,
        attachments: [
          {
            filename: 'payload.exe',
            contentType: 'application/octet-stream',
            contentBase64: samplePdfBase64,
          },
        ],
      }).valid
    ).toBe(false);

    // SVG blocked (XSS risk)
    expect(
      validateContactPayload({
        ...VALID_PAYLOAD,
        attachments: [
          {
            filename: 'icon.svg',
            contentType: 'image/svg+xml',
            contentBase64: Buffer.from('<svg></svg>').toString('base64'),
          },
        ],
      }).valid
    ).toBe(false);

    // Up to 5 valid attachments accepted; 6 rejected
    const fiveValid = Array.from({ length: 5 }, (_, idx) => ({
      filename: `doc-${idx + 1}.pdf`,
      contentType: 'application/pdf',
      contentBase64: samplePdfBase64,
    }));
    expect(validateContactPayload({ ...VALID_PAYLOAD, attachments: fiveValid }).valid).toBe(true);
    expect(
      validateContactPayload({
        ...VALID_PAYLOAD,
        attachments: [
          ...fiveValid,
          { filename: 'doc-6.pdf', contentType: 'application/pdf', contentBase64: samplePdfBase64 },
        ],
      }).valid
    ).toBe(false);

    // Optional cloud share link validation & inclusion
    const withLink = validateContactPayload({
      ...VALID_PAYLOAD,
      fileLink: 'https://drive.google.com/file/d/example123/view',
    });
    expect(withLink.valid).toBe(true);
    if (withLink.data) {
      const linkMail = buildContactEmail(withLink.data, {
        user: 'satyabrataprojectsworkspaces@gmail.com',
        receiver: 'satyabrataprojectsworkspaces@gmail.com',
      });
      expect(linkMail.text).toContain('LARGE FILE CLOUD LINK');
      expect(linkMail.text).toContain('https://drive.google.com/file/d/example123/view');
      expect(linkMail.html).toContain('https://drive.google.com/file/d/example123/view');
    }
    expect(
      validateContactPayload({ ...VALID_PAYLOAD, fileLink: 'javascript:alert(1)' }).valid
    ).toBe(false);
    expect(
      validateContactPayload({ ...VALID_PAYLOAD, fileLink: 'not-a-valid-url' }).valid
    ).toBe(false);

    // Combined > 3 MB rejected
    const bigBase64 = Buffer.alloc(FIELD_LIMITS.maxAttachmentBytes + 1024, 1).toString('base64');
    expect(
      validateContactPayload({
        ...VALID_PAYLOAD,
        attachments: [
          {
            filename: 'huge.pdf',
            contentType: 'application/pdf',
            contentBase64: bigBase64,
          },
        ],
      }).valid
    ).toBe(false);
  });

  it('blocks disguised executables, scripts, prototype pollution, and cross-origin CSRF', () => {
    // Windows EXE disguised as resume.pdf
    const fakePdfExe = Buffer.concat([Buffer.from([0x4d, 0x5a, 0x90, 0x00]), Buffer.alloc(16)]);
    expect(verifyFileMagicBytes('.pdf', fakePdfExe).valid).toBe(false);
    expect(
      validateContactPayload({
        ...VALID_PAYLOAD,
        attachments: [
          {
            filename: 'resume.pdf',
            contentType: 'application/pdf',
            contentBase64: fakePdfExe.toString('base64'),
          },
        ],
      }).valid
    ).toBe(false);

    // Script / SVG markup inside .txt blocked
    expect(verifyFileMagicBytes('.txt', Buffer.from('<script>alert(1)</script>')).valid).toBe(false);
    expect(verifyFileMagicBytes('.txt', Buffer.from('<?php system($_GET["c"]); ?>')).valid).toBe(false);

    // Genuine PDF & PNG pass magic-byte inspection
    expect(verifyFileMagicBytes('.pdf', Buffer.from('%PDF-1.4\nhello')).valid).toBe(true);
    expect(
      verifyFileMagicBytes('.png', Buffer.from('89504e470d0a1a0a0000000d', 'hex')).valid
    ).toBe(true);

    // Prototype pollution / deep nesting blocked
    const polluted = JSON.parse('{"name":"Test","__proto__":{"polluted":true}}');
    expect(hasDangerousObjectKeys(polluted)).toBe(true);
    expect(validateContactPayload(polluted).valid).toBe(false);

    // Cross-origin CSRF blocked, same-origin & CLI permitted
    expect(verifyRequestOrigin({ host: 'satyabrata.dev', origin: 'https://evil.example' })).toBe(false);
    expect(verifyRequestOrigin({ host: 'satyabrata.dev', origin: 'https://satyabrata.dev' })).toBe(true);
    expect(verifyRequestOrigin({ host: 'satyabrata.dev' })).toBe(true);
  });

  it('sheds load cleanly with 503 when concurrent SMTP sends hit cap', async () => {
    let release!: () => void;
    const gate = new Promise<void>((res) => {
      release = res;
    });
    const slowFactory = () => ({
      sendMail: vi.fn().mockImplementation(() =>
        gate.then(() => ({
          accepted: ['satyabrataprojectsworkspaces@gmail.com'],
          rejected: [],
          messageId: '<conc@gmail.com>',
        }))
      ),
    });

    const guard = createContactGuard();
    const pending = Array.from({ length: 5 }, (_, i) =>
      handleContactSubmission({
        method: 'POST',
        body: { ...VALID_PAYLOAD, subject: `Concurrent ${i}` },
        clientIp: `198.51.100.${i + 1}`,
        env: MOCK_ENV,
        guard,
        transporterFactory: slowFactory,
      })
    );

    const overflow = await handleContactSubmission({
      method: 'POST',
      body: { ...VALID_PAYLOAD, subject: 'Concurrent Overflow' },
      clientIp: '198.51.100.200',
      env: MOCK_ENV,
      guard,
      transporterFactory: slowFactory,
    });
    expect(overflow.status).toBe(503);

    release();
    const results = await Promise.all(pending);
    expect(results.every((r) => r.status === 200)).toBe(true);
  });

  it('rejects non-POST methods with 405', async () => {
    const res = await handleContactSubmission({
      method: 'GET',
      body: null,
      clientIp: '127.0.0.1',
      env: MOCK_ENV,
      guard: createContactGuard(),
    });
    expect(res.status).toBe(405);
  });
});
