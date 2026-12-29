/**
 * Safe standalone Gmail SMTP verification utility.
 * Reads .env.local (never prints credentials).
 * Usage:
 *   npm run smtp:verify              -> checks config + TLS/auth handshake only
 *   npm run smtp:verify -- --send    -> also sends 1 real verification email
 */
import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';

function loadEnvLocal() {
  const filePath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
const port = Number.parseInt((process.env.SMTP_PORT || '465').trim(), 10);
const secure = (process.env.SMTP_SECURE || 'true').trim().toLowerCase() === 'true' || port === 465;
const user = (process.env.SMTP_USER || '').trim();
const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
const receiver = (process.env.CONTACT_RECEIVER || user).trim();

if (!user || !pass || pass.includes('YOUR_NEW')) {
  console.error('[smtp-verify] Missing SMTP_USER or SMTP_PASS in .env.local');
  process.exit(1);
}

console.log(`[smtp-verify] Host=${host} Port=${port} Secure=${secure} User=${user} Receiver=${receiver}`);
console.log(`[smtp-verify] App password configured: yes (${pass.length} chars, hidden)`);

const transporter = nodemailer.createTransport({
  host,
  port,
  secure,
  auth: { user, pass },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

try {
  await transporter.verify();
  console.log('[smtp-verify] PASS: Gmail SMTP TLS connection and authentication succeeded.');

  if (process.argv.includes('--send')) {
    const now = new Date().toISOString();
    const info = await transporter.sendMail({
      from: { name: 'Satyabrata Portfolio', address: user },
      to: receiver,
      replyTo: '"Portfolio Verification Test" <satyabrata2005n@gmail.com>',
      subject: 'New Portfolio Inquiry: SMTP Delivery Verification Test',
      text: [
        'NEW PORTFOLIO CONTACT INQUIRY',
        'Name: Portfolio Verification Test',
        'Email Address: satyabrata2005n@gmail.com',
        'Subject: SMTP Delivery Verification Test',
        '',
        'This confirms your portfolio contact backend connected to Gmail SMTP over TLS (port 465) and accepted a live message.',
        '',
        `Submission date and time: ${now}`,
      ].join('\n'),
    });
    console.log(
      `[smtp-verify] SEND OK: accepted=${JSON.stringify(info.accepted)} rejected=${JSON.stringify(info.rejected)} messageId=${info.messageId}`
    );
  }
} catch (err) {
  const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : 'UNKNOWN';
  const responseCode =
    err && typeof err === 'object' && 'responseCode' in err ? String(err.responseCode) : '';
  console.error(`[smtp-verify] FAIL: code=${code} responseCode=${responseCode}`);
  process.exit(1);
}
