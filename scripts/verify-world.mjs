#!/usr/bin/env node
// Dependency-free headless Chrome (CDP) checks for the Guided Aincrad 3D portfolio.
// Usage: node scripts/verify-world.mjs [--shots <dir>] [--filter <substr>]
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(ROOT, 'app');

const args = process.argv.slice(2);
const argValue = (flag, fallback = '') => {
  const i = args.indexOf(flag);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};
const SHOTS_DIR = argValue('--shots', '');
const FILTER = argValue('--filter', '');
if (SHOTS_DIR) fs.mkdirSync(SHOTS_DIR, { recursive: true });

// ---------------------------------------------------------------- syntax checks
function syntaxChecks() {
  const checks = [
    ['app/main.js', ['--check', path.join(APP, 'main.js')]],
    ['app/data.js', ['--check', path.join(APP, 'data.js')]],
    ['app/world.js', ['--input-type=module', '--check'], path.join(APP, 'world.js')]
  ];
  let ok = true;
  for (const [label, nodeArgs, stdinFile] of checks) {
    if (stdinFile && !fs.existsSync(stdinFile)) {
      console.error(`SYNTAX FAIL ${label}: file missing`);
      ok = false;
      continue;
    }
    const res = stdinFile
      ? spawnSync(process.execPath, nodeArgs, { input: fs.readFileSync(stdinFile, 'utf8'), encoding: 'utf8' })
      : spawnSync(process.execPath, nodeArgs, { encoding: 'utf8' });
    if (res.status !== 0) {
      console.error(`SYNTAX FAIL ${label}\n${res.stderr}`);
      ok = false;
    }
  }
  if (ok) console.log('syntax ok (main.js, data.js, world.js)');
  return ok;
}

// ---------------------------------------------------------------- static server
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf'
};
function startServer() {
  const server = http.createServer((req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { pathname = '/'; }
    if (pathname.endsWith('/')) pathname += 'index.html';
    const file = path.normalize(path.join(APP, pathname));
    if (!file.startsWith(APP)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return; }
      res.writeHead(200, {
        'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'cache-control': 'no-store'
      });
      res.end(buf);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => {
    resolve({ server, base: `http://127.0.0.1:${server.address().port}/` });
  }));
}

// ---------------------------------------------------------------- Chrome + CDP
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
  });
}

async function launchChrome() {
  const exe = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
  if (!exe) throw new Error('Chrome not found; set CHROME_PATH');
  const port = await freePort();
  const profile = await fsp.mkdtemp(path.join(os.tmpdir(), 'aincrad-chrome-'));
  const proc = spawn(exe, [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--hide-scrollbars',
    '--window-size=1440,1000', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--autoplay-policy=no-user-gesture-required', 'about:blank'
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  proc.stderr.on('data', () => {});
  let version = null;
  for (let i = 0; i < 100 && !version; i++) {
    try {
      version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    } catch { await sleep(100); }
  }
  if (!version) { proc.kill(); throw new Error('Chrome DevTools endpoint did not start'); }
  const browserWs = version.webSocketDebuggerUrl;
  return {
    port, browserWs, exe,
    async kill() {
      try { proc.kill(); } catch {}
      await sleep(150);
      try { await fsp.rm(profile, { recursive: true, force: true }); } catch {}
    }
  };
}

class RawCDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.handlers = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', () => reject(new Error('CDP websocket error')), { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString('utf8'));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message} (${msg.error.code})`));
        else resolve(msg.result);
      } else if (msg.method) {
        const list = this.handlers.get(msg.method) || [];
        list.forEach((fn) => fn(msg.params));
      }
    });
  }
  on(method, fn) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(fn);
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { try { this.ws.close(); } catch {} }
}

class Page {
  constructor(chrome, cdp, targetId, label) {
    this.chrome = chrome;
    this.cdp = cdp;
    this.targetId = targetId;
    this.label = label || 'page';
    this.errors = [];
    this.networkErrors = [];
  }
  static async open(chrome, { width = 1440, height = 1000, mobile = false, reducedMotion = false, blockedUrls = [], label = 'page' } = {}) {
    const target = await (await fetch(`http://127.0.0.1:${chrome.port}/json/new?about:blank`, { method: 'PUT' })).json();
    const cdp = new RawCDP(target.webSocketDebuggerUrl);
    await cdp.connect();
    const page = new Page(chrome, cdp, target.id, label);
    cdp.on('Runtime.exceptionThrown', ({ exceptionDetails }) => {
      const d = exceptionDetails;
      page.errors.push(`exception: ${d.text} ${d.exception && d.exception.description ? d.exception.description : ''}`.trim());
    });
    cdp.on('Runtime.consoleAPICalled', ({ type, args }) => {
      if (type !== 'error' && type !== 'assert') return;
      page.errors.push(`console.${type}: ${args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
    });
    cdp.on('Log.entryAdded', ({ entry }) => {
      if (entry.level !== 'error') return;
      const text = `${entry.text}${entry.url ? ` (${entry.url})` : ''}`;
      if (entry.source === 'network' || /net::ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(entry.text)) page.networkErrors.push(text);
      else page.errors.push(`log: ${text}`);
    });
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Network.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    if (mobile) await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    if (reducedMotion) await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    if (blockedUrls.length) await cdp.send('Network.setBlockedURLs', { urls: blockedUrls });
    page.viewport = { width, height, mobile };
    return page;
  }
  async goto(url) {
    await this.cdp.send('Page.navigate', { url });
    await this.waitFor(() => document.readyState === 'complete', 15000, 60);
  }
  async reload() {
    await this.cdp.send('Page.reload', {});
    await sleep(120);
    await this.waitFor(() => document.readyState === 'complete', 15000, 60);
  }
  async eval(fn, ...params) {
    const expression = `(${fn.toString()})(${params.map((p) => JSON.stringify(p)).join(',')})`;
    return this.evalExpr(expression);
  }
  async evalExpr(expression) {
    const res = await this.cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      const d = res.exceptionDetails;
      throw new Error(`eval failed: ${d.text} ${d.exception ? d.exception.description : ''}`);
    }
    return res.result.value;
  }
  async waitFor(fn, timeout = 10000, interval = 60, ...params) {
    const start = Date.now();
    let last;
    for (;;) {
      try {
        const v = await this.eval(fn, ...params);
        if (v) return v;
        last = v;
      } catch (e) { last = e.message; }
      if (Date.now() - start > timeout) throw new Error(`waitFor timeout after ${timeout}ms (last=${JSON.stringify(last)})\n  fn: ${String(fn).slice(0, 240)}`);
      await sleep(interval);
    }
  }
  async click(selector) {
    const ok = await this.eval((sel) => {
      const el = document.querySelector(sel);
      if (!el) return false;
      el.click();
      return true;
    }, selector);
    if (!ok) throw new Error(`click: no element for ${selector}`);
  }
  async center(selector) {
    return this.eval((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, selector);
  }
  async mouseMove(x, y) { await this.cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); }
  async mouseClick(x, y) {
    await this.cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await this.cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await this.cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }
  async wheel(x, y, deltaY) {
    await this.cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY });
  }
  async key(key, code = key, keyCode = 0, extra = {}) {
    await this.cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, ...extra });
    await this.cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
  }
  async press(selector) {
    await this.eval((sel) => { const el = document.querySelector(sel); if (!el) throw new Error('no ' + sel); el.focus(); }, selector);
    await this.key('Enter', 'Enter', 13, { text: '\r' });
  }
  async setViewport(width, height, mobile = false) {
    await this.cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    if (mobile) await this.cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    this.viewport = { width, height, mobile };
    await sleep(150);
  }
  async screenshot(name) {
    if (!SHOTS_DIR) return;
    const { data } = await this.cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOTS_DIR, `${name}.png`), Buffer.from(data, 'base64'));
  }
  failures() { return this.errors.slice(); }
  assertNoErrors(extraIgnore = []) {
    const bad = this.errors.filter((e) => !extraIgnore.some((re) => re.test(e)));
    if (bad.length) throw new Error(`page errors:\n  ${bad.join('\n  ')}`);
  }
  async close() {
    try { await fetch(`http://127.0.0.1:${this.chrome.port}/json/close/${this.targetId}`); } catch {}
    this.cdp.close();
  }
}

// ---------------------------------------------------------------- tiny test runner
const tests = [];
function test(name, fn) { tests.push({ name, fn }); }
function assert(cond, msg) { if (!cond) throw new Error(msg || 'assertion failed'); }
function eq(actual, expected, msg) {
  if (actual !== expected) throw new Error(`${msg ? msg + ': ' : ''}expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

let CHROME = null;
let BASE = '';
const pages = [];
async function openPage(opts = {}) {
  const page = await Page.open(CHROME, opts);
  pages.push(page);
  return page;
}
async function closePage(page) {
  const i = pages.indexOf(page);
  if (i !== -1) pages.splice(i, 1);
  await page.close();
}

// helpers used by tests
async function waitWorldReady(page, timeout = 12000) {
  await page.waitFor(() => {
    const c = document.getElementById('world');
    return c && c.dataset.ready === '1';
  }, timeout);
}
async function waitRevealed(page, timeout = 12000) {
  await page.waitFor(() => {
    const boot = document.getElementById('boot');
    return boot && boot.hidden === true && document.documentElement.classList.contains('is-ready');
  }, timeout);
}
async function waitStation(page, id, timeout = 10000) {
  await page.waitFor((sid) => document.body.dataset.station === sid, timeout, 60, id);
}
const visibleSections = (page) => page.eval(() => ['intro', 'projects', 'about', 'skills', 'proof', 'links'].filter((id) => {
  const el = document.getElementById(id);
  return el && !el.hidden;
}));
const activeSection = (page) => page.eval(() => ['intro', 'projects', 'about', 'skills', 'proof', 'links'].find((id) => {
  const el = document.getElementById(id);
  return el && !el.hidden;
}));

// ================================================================ TESTS
// ---------------------------------------------------------------- Task 1: foundation
test('world boots to ready', async () => {
  const page = await openPage({ label: 'boots' });
  await page.goto(BASE);
  const early = await page.eval(() => ({
    world: document.documentElement.classList.contains('world'),
    bootHidden: document.getElementById('boot').hidden,
    inert: document.getElementById('main').inert,
    cueHidden: document.getElementById('station-cue').hidden
  }));
  assert(early.world, 'html.world class missing');
  assert(early.bootHidden === false, 'boot should be visible initially');
  assert(early.inert === true, 'main should be inert while booting');
  assert(early.cueHidden === true, 'cue should be hidden while booting');
  await waitRevealed(page);
  await waitWorldReady(page);
  eq(await activeSection(page), 'intro', 'active section');
  eq((await visibleSections(page)).length, 1, 'only one section visible');
  const after = await page.eval(() => ({
    inert: document.getElementById('main').inert,
    cueHidden: document.getElementById('station-cue').hidden,
    station: document.getElementById('world').dataset.station
  }));
  eq(after.inert, false, 'main inert after reveal');
  eq(after.cueHidden, false, 'cue visible after reveal');
  eq(after.station, 'intro', 'world received intro station');
  await page.screenshot('01-boot-intro');
  page.assertNoErrors();
  await closePage(page);
});

test('skip intro reveals the world', async () => {
  const page = await openPage({ label: 'skip' });
  await page.goto(BASE);
  await page.click('#boot-skip');
  await waitRevealed(page, 3000);
  await waitWorldReady(page);
  eq(await activeSection(page), 'intro');
  eq(await page.eval(() => document.getElementById('main').inert), false);
  page.assertNoErrors();
  await closePage(page);
});

test('session skip on reload', async () => {
  const page = await openPage({ label: 'session' });
  await page.goto(BASE);
  await page.click('#boot-skip');
  await waitRevealed(page, 3000);
  await page.reload();
  const state = await page.eval(() => ({
    bootHidden: document.getElementById('boot').hidden,
    ready: document.documentElement.classList.contains('is-ready'),
    inert: document.getElementById('main').inert,
    station: document.getElementById('world').dataset.station
  }));
  assert(state.bootHidden === true, 'boot should be hidden on session reload');
  assert(state.ready === true, 'page should be revealed on session reload');
  eq(state.inert, false);
  eq(state.station, 'intro');
  await waitWorldReady(page);
  page.assertNoErrors();
  await closePage(page);
});

test('deep link skips boot and lands on station', async () => {
  const page = await openPage({ label: 'deeplink' });
  await page.goto(BASE + '#projects');
  await sleep(150);
  const state = await page.eval(() => ({
    bootHidden: document.getElementById('boot').hidden,
    hash: location.hash,
    active: ['intro', 'projects', 'about', 'skills', 'proof', 'links'].find((id) => !document.getElementById(id).hidden)
  }));
  assert(state.bootHidden === true, 'boot should be skipped for deep link');
  eq(state.hash, '#projects');
  eq(state.active, 'projects');
  await waitWorldReady(page);
  await page.waitFor(() => document.getElementById('world').dataset.station === 'projects', 5000);
  page.assertNoErrors();
  await closePage(page);
});

test('reduced motion skips boot', async () => {
  const page = await openPage({ label: 'reduced', reducedMotion: true });
  await page.goto(BASE);
  await sleep(150);
  const state = await page.eval(() => ({
    bootHidden: document.getElementById('boot').hidden,
    active: ['intro', 'projects', 'about', 'skills', 'proof', 'links'].find((id) => !document.getElementById(id).hidden)
  }));
  assert(state.bootHidden === true, 'boot should be skipped under reduced motion');
  eq(state.active, 'intro');
  await waitWorldReady(page);
  eq(await page.eval(() => document.getElementById('world').dataset.station), 'intro');
  page.assertNoErrors();
  await closePage(page);
});

async function expectFallback(page, label) {
  await page.waitFor(() => {
    const boot = document.getElementById('boot');
    return !document.documentElement.classList.contains('world') && boot.hidden === true && !document.getElementById('main').inert;
  }, 9000);
  const state = await page.eval(() => ({
    sections: ['intro', 'projects', 'about', 'skills', 'proof', 'links'].filter((id) => !document.getElementById(id).hidden),
    cueHidden: document.getElementById('station-cue').hidden,
    overflow: getComputedStyle(document.body).overflow,
    isReady: document.documentElement.classList.contains('is-ready')
  }));
  eq(state.sections.length, 6, `${label}: all six sections visible in fallback`);
  eq(state.cueHidden, true, `${label}: cue hidden in fallback`);
  eq(state.isReady, true, `${label}: fallback revealed`);
  assert(state.overflow !== 'hidden', `${label}: body should scroll in fallback (got ${state.overflow})`);
}
test('fallback when world.js is blocked', async () => {
  const page = await openPage({ label: 'fallback-worldjs', blockedUrls: ['*world.js*'] });
  await page.goto(BASE);
  await expectFallback(page, 'world.js blocked');
  page.assertNoErrors();
  await closePage(page);
});
test('fallback when three.js is blocked', async () => {
  const page = await openPage({ label: 'fallback-three', blockedUrls: ['*vendor/three.module.min.js*'] });
  await page.goto(BASE);
  await expectFallback(page, 'three blocked');
  page.assertNoErrors([/Failed to load|dynamic import|Importing a module/i]);
  await closePage(page);
});

// ---------------------------------------------------------------- runner
async function main() {
  const { server, base } = await startServer();
  BASE = base;
  const syntaxOk = syntaxChecks();
  CHROME = await launchChrome();
  const selected = tests.filter((t) => !FILTER || t.name.toLowerCase().includes(FILTER.toLowerCase()));
  let pass = 0; const failures = [];
  for (const t of selected) {
    const started = Date.now();
    try {
      await t.fn();
      pass++;
      console.log(`PASS ${t.name} (${Date.now() - started}ms)`);
    } catch (e) {
      failures.push({ name: t.name, error: e });
      console.log(`FAIL ${t.name} (${Date.now() - started}ms)\n  ${String(e.message || e).split('\n').join('\n  ')}`);
    }
  }
  for (const p of [...pages]) { try { await p.close(); } catch {} }
  await CHROME.kill();
  server.close();
  console.log(`\n${pass}/${selected.length} passed${failures.length ? `, ${failures.length} failed` : ''}`);
  if (failures.length || !syntaxOk) process.exitCode = 1;
}
main().catch(async (e) => {
  console.error(e);
  try { if (CHROME) await CHROME.kill(); } catch {}
  process.exit(1);
});
