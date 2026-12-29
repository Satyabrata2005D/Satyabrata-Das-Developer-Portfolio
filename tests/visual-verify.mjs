import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:4173';
const OUT_DIR = path.resolve(
  '/Users/satyabratadas/.gemini/antigravity/brain/e6af0d0b-f1a5-4e3e-9358-1f50d91c5080/scratch/verify'
);
fs.mkdirSync(OUT_DIR, { recursive: true });

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'satya-cdp-'));
const port = 9333;

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--hide-scrollbars',
    'about:blank',
  ],
  { stdio: ['ignore', 'pipe', 'pipe'] }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForJson(url, retries = 40) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return res.json();
    } catch {
      // retry
    }
    await sleep(150);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(evt.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(JSON.stringify(res.exceptionDetails));
    }
    return res.result?.value;
  }
  async setViewport(width, height, mobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
    });
  }
  async goto(url) {
    await this.send('Page.navigate', { url });
    await sleep(900);
    await this.eval('document.fonts.ready');
    await sleep(250);
  }
  async screenshotFull(filename, clipY = 0, clipH = null) {
    const params = { format: 'png', captureBeyondViewport: true };
    if (clipH !== null) {
      const metrics = await this.send('Page.getLayoutMetrics');
      const w = Math.ceil(metrics.contentSize.width);
      params.clip = { x: 0, y: clipY, width: w, height: clipH, scale: 1 };
    }
    const { data } = await this.send('Page.captureScreenshot', params);
    const outPath = path.join(OUT_DIR, filename);
    fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
    return outPath;
  }
  close() {
    this.ws.close();
  }
}

try {
  const targets = await waitForJson(`http://127.0.0.1:${port}/json/list`);
  const pageTarget = targets.find((t) => t.type === 'page') ?? targets[0];
  const client = new CDPClient(pageTarget.webSocketDebuggerUrl);
  await client.connect();

  await client.send('Page.enable');
  await client.send('Runtime.enable');
  await client.send('Network.enable');

  const failedUrls = [];
  client.ws.addEventListener('message', (evt) => {
    const msg = JSON.parse(evt.data.toString());
    if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400) {
      failedUrls.push(`${msg.params.response.status} ${msg.params.response.url}`);
    }
    if (msg.method === 'Network.loadingFailed') {
      failedUrls.push(`LOAD_FAIL ${msg.params.errorText} ${msg.params.type}`);
    }
  });

  // 1. Desktop 1440px homepage
  await client.setViewport(1440, 900, false);
  await client.goto(`${BASE_URL}/`);

  // Scroll through once to trigger lazy-loaded thumbnails
  await client.eval(`(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y <= h; y += 700) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
    await new Promise(r => setTimeout(r, 400));
    await Promise.all([...document.querySelectorAll('img')].map(img => img.complete ? null : new Promise(res => { img.onload = res; img.onerror = res; setTimeout(res, 1500); })));
  })()`);

  const desktopAudit = await client.eval(`({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    fonts: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ':' + f.weight),
    projectOrder: [...document.querySelectorAll('#projects h3')].map(el => el.textContent.trim()),
    brokenImages: [...document.querySelectorAll('img')].filter(img => !img.complete || img.naturalWidth === 0).map(img => img.getAttribute('src')),
  })`);
  console.log('DESKTOP_AUDIT:', JSON.stringify(desktopAudit, null, 2));

  // Slice desktop full page into manageable visual verification bands
  const h = desktopAudit.scrollHeight;
  const band = 1800;
  let bandIdx = 1;
  for (let y = 0; y < h; y += band) {
    const clipH = Math.min(band, h - y);
    await client.screenshotFull(`verify_desktop_${bandIdx}.png`, y, clipH);
    bandIdx++;
  }
  console.log(`Captured ${bandIdx - 1} desktop slices (total height ${h}px)`);

  // 2. Overflow sweep across all requested viewports
  const viewports = [
    [320, 700, true],
    [375, 812, true],
    [390, 844, true],
    [430, 932, true],
    [768, 1024, true],
    [1440, 900, false],
  ];
  for (const [w, vh, mobile] of viewports) {
    await client.setViewport(w, vh, mobile);
    await sleep(250);
    const res = await client.eval(`({
      vw: window.innerWidth,
      sw: document.documentElement.scrollWidth,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    })`);
    console.log(`OVERFLOW_${w}px:`, JSON.stringify(res));
  }

  // 3. Mobile 390px slices (top, mid, and bottom footer)
  await client.setViewport(390, 844, true);
  await sleep(300);
  const mobileH = await client.eval('document.documentElement.scrollHeight');
  await client.screenshotFull('verify_mobile_top.png', 0, 1500);
  await client.screenshotFull(
    'verify_mobile_bottom.png',
    Math.max(0, mobileH - 2200),
    Math.min(2200, mobileH)
  );
  console.log(`Captured mobile top & bottom slices (total height ${mobileH}px)`);

  // 4. Tablet 768px top & projects view
  await client.setViewport(768, 1024, true);
  await sleep(300);
  await client.screenshotFull('verify_tablet_top.png', 0, 1400);

  // 5. Case study screenshots at 1440px
  await client.setViewport(1440, 900, false);
  for (const [slug, file] of [
    ['/projects/svasthnexis', 'verify_case_svasthnexis.png'],
    ['/projects/sure-savings', 'verify_case_sure_savings.png'],
    ['/projects/orbinetra', 'verify_case_orbinetra.png'],
    ['/experiments', 'verify_experiments.png'],
  ]) {
    await client.goto(`${BASE_URL}${slug}`);
    const info = await client.eval(`({
      path: location.pathname,
      h1: document.querySelector('h1')?.textContent?.trim(),
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      scrollH: document.documentElement.scrollHeight,
    })`);
    console.log(`ROUTE_${slug}:`, JSON.stringify(info));
    await client.screenshotFull(file, 0, Math.min(1500, info.scrollH));
  }

  // 6. Interactive check on homepage: mobile menu, modal, privacy toggle, contact validation
  await client.setViewport(1440, 900, false);
  await client.goto(`${BASE_URL}/`);
  const interact = await client.eval(`(async () => {
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const privacyBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Student IDs'));
    privacyBtn?.click();
    await wait(80);
    const afterToggle = privacyBtn?.textContent?.trim();

    const previewBtn = [...document.querySelectorAll('#certificates button')].find(b => b.textContent.includes('Preview'));
    previewBtn?.click();
    await wait(120);
    const modalOpen = Boolean(document.querySelector('dialog[open]'));
    document.querySelector('dialog[open] button[aria-label="Close document preview"]')?.click();
    await wait(80);

    document.getElementById('c-name').value = '';
    document.querySelector('#contact-form button[type="submit"]')?.click();
    await wait(80);
    const validationMsg = document.querySelector('#contact-form [role="status"]')?.textContent?.trim();

    return { afterToggle, modalOpen, validationMsg };
  })()`);
  console.log('INTERACTIVE:', JSON.stringify(interact));

  // Filter console errors excluding expected portrait missing check
  const consoleErrors = client.events.filter(
    (e) => e.method === 'Runtime.exceptionThrown'
  );
  console.log('RUNTIME_EXCEPTIONS:', consoleErrors.length);
  console.log('HTTP_4XX_5XX:', JSON.stringify(failedUrls));

  client.close();
} finally {
  chrome.kill('SIGKILL');
  fs.rmSync(userDataDir, { recursive: true, force: true });
}
