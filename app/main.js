(function () {
  'use strict';

  const data = window.PORTFOLIO;
  if (!data) return;
  document.documentElement.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- helpers ----------
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESC_MAP[c]);
  const isExternal = (href) => /^https?:\/\//i.test(href);
  const linkAttrs = (href) => (isExternal(href) ? ' target="_blank" rel="noopener"' : '');
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');

  const svg = (paths) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  const icons = {
    cv: svg('<path d="M6 3h9l5 5v13H6z"/><path d="M15 3v5h5M9 13h8M9 17h6"/>'),
    linkedin: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.01M12 17v-7M12 13c0-2 1.5-3 3-3s2 1 2 3v4"/>'),
    github: svg('<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>'),
    email: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    demo: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    image: svg('<rect x="3" y="4" width="18" height="16" rx="1"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>'),
    person: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>')
  };

  const formatDate = (d) => {
    const [y, m] = String(d).split('-').map(Number);
    if (!m) return String(y);
    return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };
  const thumbOf = (p) => p.thumb || ((p.images || []).find((img) => img.src) || {}).src || '';

  const FLOOR_ACCENTS = [
    { color: '#5CF2B5', rgb: '92, 242, 181' },
    { color: '#FF6482', rgb: '255, 100, 130' },
    { color: '#B8F24A', rgb: '184, 242, 74' },
    { color: '#56D9FF', rgb: '86, 217, 255' }
  ];
  const FALLBACK_ACCENT = { color: '#5BE7FF', rgb: '91, 231, 255' };
  const INV_ACCENTS = ['#5BE7FF', '#B38CFF', '#5CF2B5', '#F7C95C'];
  const INV_ICONS = [
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4h14v16H5zM8 9h8M8 13h8M8 17h5" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="7" ry="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M5 5.5v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-6M5 11.5v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-6" stroke="currentColor" stroke-width="1.6"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5.5a4 4 0 0 0-5.1 5.1L4 16v4h4l5.4-5.4a4 4 0 0 0 5.1-5.1l-2.6 2.6-2.4-2.4-2.5 2.5" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  ];

  const cvLink = (data.links || []).find((l) => l.icon === 'cv');
  const projects = (data.projects || [])
    .map((p, i) => ({ ...p, _source: i, _accent: FLOOR_ACCENTS[i % FLOOR_ACCENTS.length] || FALLBACK_ACCENT }))
    .sort((a, b) => (b.highlight ? 1 : 0) - (a.highlight ? 1 : 0));

  // ---------- world mode state ----------
  const STATION_IDS = ['intro', 'projects', 'about', 'skills', 'proof', 'links'];
  const STATION_LABELS = { intro: 'Intro', projects: 'Floors', about: 'Player', skills: 'Inventory', proof: 'Raid Log', links: 'Contact' };

  function supportsWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }

  const worldMode = supportsWebGL();
  if (worldMode) document.documentElement.classList.add('world');
  let worldFallback = !worldMode;
  let worldReady = false;
  let bootDone = false;
  let revealed = false;
  let fallbackSetup = false;
  let worldFailTimer = 0;
  let initialStation = 'intro';
  let bootOverlay = null;
  const worldActive = () => worldMode && !worldFallback;
  const dispatchWorld = (type, detail) => document.dispatchEvent(new CustomEvent(type, { detail: detail || {} }));
  const stationFromHash = () => {
    const id = (window.location.hash || '').slice(1);
    return STATION_IDS.indexOf(id) !== -1 ? id : null;
  };

  function setInert(on) {
    [document.querySelector('.site-header'), $('main'), document.querySelector('.site-footer'), $('powers'), $('station-cue')].forEach((el) => {
      if (el && 'inert' in el) el.inert = on;
    });
  }

  function showStation(id) {
    STATION_IDS.forEach((sid) => {
      const el = $(sid);
      if (el) el.hidden = sid !== id;
    });
    document.body.dataset.station = id;
  }

  function revealWorld() {
    if (!worldActive() || revealed) return;
    revealed = true;
    document.documentElement.classList.add('is-ready');
    document.body.classList.add('is-ready');
    document.body.classList.remove('is-booting');
    setInert(false);
    const cue = $('station-cue');
    if (cue) cue.hidden = false;
    if (bootOverlay && !bootOverlay.hidden) {
      bootOverlay.classList.add('is-done');
      window.setTimeout(() => { bootOverlay.hidden = true; }, 720);
    }
    if (worldReady) dispatchWorld('aincrad:station', { id: initialStation, instant: reduceMotion });
  }

  function revealFallback(instant) {
    revealed = true;
    document.documentElement.classList.add('is-ready');
    document.body.classList.add('is-ready');
    document.body.classList.remove('is-booting');
    setInert(false);
    if (!bootOverlay || bootOverlay.hidden) return;
    bootOverlay.classList.add('is-done');
    if (instant) bootOverlay.hidden = true;
    else window.setTimeout(() => { bootOverlay.hidden = true; }, 720);
  }

  function initFallbackOnly() {
    initParticles();
    initHeroFx();
    initHeroParallax();
    initScrollFx();
    initNavTracking();
    initReveals();
  }

  function setupFallback(reason) {
    if (fallbackSetup) return;
    fallbackSetup = true;
    worldFallback = true;
    window.clearTimeout(worldFailTimer);
    document.documentElement.classList.remove('world');
    document.documentElement.dataset.fallback = reason || 'failed';
    STATION_IDS.forEach((sid) => { const el = $(sid); if (el) el.hidden = false; });
    const cue = $('station-cue');
    if (cue) cue.hidden = true;
    document.querySelectorAll('.contact-footer').forEach((el) => el.remove());
    delete document.body.dataset.station;
    initFallbackOnly();
    if (bootDone && !revealed) revealFallback(true);
  }

  function failWorld(reason) {
    if (worldActive()) setupFallback(reason);
  }

  function initWorldBridge() {
    document.addEventListener('aincrad:ready', () => {
      worldReady = true;
      window.clearTimeout(worldFailTimer);
      if (!worldActive()) return;
      if (revealed) dispatchWorld('aincrad:station', { id: initialStation, instant: reduceMotion });
      else if (bootDone) revealWorld();
    });
    document.addEventListener('aincrad:failed', (e) => failWorld(e.detail && e.detail.reason));
  }

  function loadWorld() {
    worldFailTimer = window.setTimeout(() => { if (!worldReady) failWorld('timeout'); }, 6000);
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'world.js?v=2026123101';
    script.onerror = () => failWorld('script-load');
    document.body.appendChild(script);
  }

  // ---------- header + mobile menu ----------
  function renderChrome() {
    const p = data.profile;
    document.title = `${p.name} | ${p.role}`;
    const links = [
      ['#projects', 'Floors', 'Project floors'],
      ['#about', 'Player', 'Status window'],
      ['#skills', 'Inventory', 'Equipped skills'],
      ['#proof', 'Raid log', 'Boss clears & titles'],
      ['#links', 'Contact', 'Log out / say hi']
    ];
    $('mobile-menu').innerHTML = `
      <p class="micro mobile-menu-label">System menu / 05 routes</p>
      ${links.map(([href, label, note]) => `<a class="mobile-link" href="${href}">${label}<small>${note}</small></a>`).join('')}
      <div class="mobile-menu-actions">
        <button type="button" class="btn btn--ghost btn--sm" data-system-toggle aria-controls="powers" aria-expanded="false">Sword skills</button>
        <button type="button" class="btn btn--ghost btn--sm" data-bgm aria-pressed="false"><span data-bgm-label>Tap for BGM</span></button>
        ${cvLink ? `<a class="btn btn--primary btn--sm" href="${esc(cvLink.href)}"${cvLink.download ? ' download' : ''}>${icons.cv}${esc(cvLink.label)}</a>` : ''}
      </div>`;
  }

  // ---------- Link Start boot + ambient BGM ----------
  let audioCtx = null;
  let masterGain = null;
  let bgmTimer = null;
  let bgmOn = false;
  let bgmStep = 0;
  const BGM_NOTES = [220, 261.63, 329.63, 392, 440, 523.25, 392, 329.63];

  function ensureAudio() {
    if (audioCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioCtx.destination);
  }

  function playTone(freq, dur, gainValue, type) {
    if (!audioCtx || !masterGain) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const now = audioCtx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainValue, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  function scheduleBgm() {
    if (!bgmOn) return;
    const note = BGM_NOTES[bgmStep % BGM_NOTES.length];
    playTone(note, 1.5, 0.035, 'triangle');
    if (bgmStep % 4 === 0) playTone(note / 2, 3.2, 0.045, 'sine');
    bgmStep += 1;
    bgmTimer = window.setTimeout(scheduleBgm, 430);
  }

  function updateBgmUI() {
    document.querySelectorAll('[data-bgm]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(bgmOn));
      btn.classList.toggle('is-on', bgmOn);
      const label = btn.querySelector('[data-bgm-label]');
      if (label) label.textContent = bgmOn ? 'BGM: ON' : 'Tap for BGM';
    });
  }

  function toggleBgm() {
    ensureAudio();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    bgmOn = !bgmOn;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.linearRampToValueAtTime(bgmOn ? 0.55 : 0, now + 0.35);
    if (bgmOn) {
      if (!bgmTimer) scheduleBgm();
    } else {
      window.clearTimeout(bgmTimer);
      bgmTimer = null;
    }
    updateBgmUI();
  }

  function initBgm() {
    document.querySelectorAll('[data-bgm]').forEach((btn) => btn.addEventListener('click', toggleBgm));
  }

  function initBoot() {
    const boot = $('boot');
    bootOverlay = boot;
    const fill = $('boot-fill');
    const percent = $('boot-percent');
    const status = $('boot-status');
    const bar = $('boot-bar');
    const skip = $('boot-skip');
    const messages = [
      [0, 'Initializing NerveGear…'],
      [26, 'Synchronizing Aincrad floors…'],
      [52, 'Loading player profile…'],
      [76, 'Rendering the floating castle…'],
      [94, 'Welcome, Christian.']
    ];
    let done = false;
    let stored = false;
    try { stored = window.sessionStorage.getItem('saoBootDone') === '1'; } catch (e) { stored = false; }

    const finish = (save, revealNow) => {
      if (done) return;
      done = true;
      bootDone = true;
      if (save) { try { window.sessionStorage.setItem('saoBootDone', '1'); } catch (e) { /* ignore */ } }
      if (!worldActive()) { revealFallback(false); return; }
      if (revealNow || worldReady) revealWorld();
      else status.textContent = 'Entering Aincrad…';
    };

    skip.addEventListener('click', () => finish(true, true));

    if (reduceMotion || stored || initialStation !== 'intro') {
      done = true;
      bootDone = true;
      boot.hidden = true;
      boot.classList.add('is-done');
      revealed = true;
      document.documentElement.classList.add('is-ready');
      document.body.classList.add('is-ready');
      setInert(false);
      if (worldActive()) {
        $('station-cue').hidden = false;
        if (worldReady) dispatchWorld('aincrad:station', { id: initialStation, instant: reduceMotion });
      }
      return;
    }

    document.body.classList.add('is-booting');
    setInert(true);
    const duration = 2400;
    const start = performance.now();
    const tick = (now) => {
      if (done) return;
      const t = Math.min(1, (now - start) / duration);
      const pct = Math.round(t * 100);
      fill.style.width = pct + '%';
      percent.textContent = pct + '%';
      bar.setAttribute('aria-valuenow', String(pct));
      const msg = messages.filter((m) => pct >= m[0]).pop();
      if (msg) status.textContent = msg[1];
      if (t < 1) window.requestAnimationFrame(tick);
      else window.setTimeout(() => finish(true), 340);
    };
    window.requestAnimationFrame(tick);
  }

  // ---------- particles + cursor + hero parallax ----------
  function initParticles() {
    if (reduceMotion) return;
    const wrap = $('particles');
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 46; i++) {
      const s = document.createElement('span');
      s.className = 'particle' + (i % 6 === 0 ? ' particle--gold' : '');
      const size = (2 + Math.random() * 3.4).toFixed(1);
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (6 + Math.random() * 88).toFixed(2) + '%';
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.animationDuration = (8 + Math.random() * 14).toFixed(1) + 's';
      s.style.animationDelay = '-' + (Math.random() * 20).toFixed(1) + 's';
      s.style.setProperty('--drift-x', (Math.random() * 90 - 30).toFixed(0) + 'px');
      frag.appendChild(s);
    }
    for (let i = 0; i < 2; i++) {
      const star = document.createElement('span');
      star.className = 'shooting-star';
      star.style.left = (45 + Math.random() * 40).toFixed(1) + '%';
      star.style.top = (5 + Math.random() * 34).toFixed(1) + '%';
      star.style.animationDuration = (8 + i * 5 + Math.random() * 3).toFixed(1) + 's';
      star.style.animationDelay = (-i * 4).toFixed(1) + 's';
      frag.appendChild(star);
    }
    wrap.appendChild(frag);
  }

  function initScrollFx() {
    if (reduceMotion) return;
    const heroBg = document.querySelector('.hero-bg');
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY || 0;
      if (heroBg && y < window.innerHeight * 1.5) heroBg.style.setProperty('--sy', (y * 0.16).toFixed(1) + 'px');
    };
    window.addEventListener('scroll', () => { if (!raf) raf = window.requestAnimationFrame(update); }, { passive: true });
    update();
  }

  function initCursor() {
    if (!finePointer || reduceMotion) return;
    const cursor = $('cursor');
    if (!cursor) return;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    let raf = 0;
    const loop = () => {
      raf = 0;
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.abs(x - cx) > 0.2 || Math.abs(y - cy) > 0.2) raf = window.requestAnimationFrame(loop);
    };
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      if (!cursor.classList.contains('is-active')) cursor.classList.add('is-active');
      if (!raf) raf = window.requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const hit = e.target.closest && e.target.closest('a, button, .chip, .floor-level, .power');
      cursor.classList.toggle('is-hover', !!hit);
    });
  }

  function initHeroParallax() {
    if (!finePointer || reduceMotion) return;
    const hero = $('intro');
    if (!hero) return;
    let raf = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      raf = 0;
      hero.style.setProperty('--px', px.toFixed(3));
      hero.style.setProperty('--py', py.toFixed(3));
    };
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      if (!r.width || !r.height) return;
      px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      if (!raf) raf = window.requestAnimationFrame(apply);
    });
    hero.addEventListener('pointerleave', () => { px = 0; py = 0; if (!raf) raf = window.requestAnimationFrame(apply); });
  }

  // ---------- hero ----------
  function renderHero() {
    const p = data.profile;
    const hud = [
      [pad((data.projects || []).length), 'Projects'],
      [pad((data.hackathons || []).length), 'Hackathon awards'],
      [pad((data.certificates || []).length), 'Certification']
    ];
    const photo = p.photo ? `<img src="${esc(p.photo)}" alt="">` : icons.person;

    $('hero-copy').innerHTML = `
      <p class="kicker">// Link start — player profile</p>
      <h1 class="hero-title" id="hero-title"><span>Christian Paul</span><em>Narido</em></h1>
      <p class="hero-role">${esc(p.role)}</p>
      <p class="hero-lead">I plan the roadmap and I write the code. Turning messy ideas into clear sprints and shipped products — from database to UI.</p>
      <div class="hero-actions">
        <a class="btn btn--primary" href="#projects">Enter the floors</a>
        ${cvLink ? `<a class="btn btn--ghost" href="${esc(cvLink.href)}"${cvLink.download ? ' download' : ''}>${icons.cv}${esc(cvLink.label)}</a>` : ''}
      </div>`;

    $('hero-hud').innerHTML = `
      <div class="hud-head"><span class="micro">Player status</span><span class="hud-status"><i></i>Online</span></div>
      <div class="hud-profile">
        <div class="hud-avatar">${photo}</div>
        <div>
          <strong>${esc(p.name)}</strong>
          <span>${esc(p.role)}</span>
          <div class="hp"><span class="hp-label">HP</span><span class="hp-bar"><i style="width:100%"></i></span><b>100%</b></div>
        </div>
      </div>
      <div class="hud-stats">
        ${hud.map(([n, label]) => `<div><b>${esc(n)}</b><span>${esc(label)}</span></div>`).join('')}
      </div>
      <span class="hud-scan" aria-hidden="true"></span>`;
  }

  // ---------- ambient hero FX (rings, clouds, rising motes) ----------
  function initHeroFx() {
    const fx = $('hero-fx');
    if (!fx) return;
    fx.innerHTML = `
      <div class="hero-cloud hero-cloud--a"></div>
      <div class="hero-cloud hero-cloud--b"></div>
      <div class="hero-rings"><i></i><i></i><i></i></div>`;
    if (reduceMotion) return;
    for (let i = 0; i < 16; i++) {
      const m = document.createElement('span');
      m.className = 'hero-mote' + (i % 4 === 0 ? ' hero-mote--gold' : '');
      m.style.left = (4 + Math.random() * 92).toFixed(1) + '%';
      m.style.setProperty('--s', (3 + Math.random() * 6).toFixed(1) + 'px');
      m.style.setProperty('--dur', (8 + Math.random() * 9).toFixed(1) + 's');
      m.style.setProperty('--delay', '-' + (Math.random() * 17).toFixed(1) + 's');
      m.style.setProperty('--sway', (Math.random() * 90 - 45).toFixed(0) + 'px');
      fx.appendChild(m);
    }
  }

  // ---------- floors (projects) ----------
  const floors = { index: 0, levels: [], dots: [], map: null, grid: null };

  const primaryLinkOf = (p) => {
    const tabs = p.tabs || [];
    const website = tabs.find((t) => /website/i.test(t.label)) || tabs[0];
    const tabLinks = (website && website.links) || {};
    const links = p.links || {};
    if (tabLinks.demo || links.demo) return { href: tabLinks.demo || links.demo, label: 'View live website' };
    if (tabLinks.repo || links.repo) return { href: tabLinks.repo || links.repo, label: 'View source on GitHub' };
    return null;
  };

  function renderBoss(project, index) {
    const boss = $('boss-window');
    const tech = project.tech || [];
    const link = primaryLinkOf(project);
    const status = project.highlight || (project.year ? project.year : 'Case study');
    boss.innerHTML = `
      <div class="boss-inner">
        <div class="boss-top">
          <span class="boss-kicker">Boss room // Floor ${pad(index + 1)}</span>
          <span class="boss-tag">${esc(status)}</span>
        </div>
        <h3 class="boss-title">${esc(project.title)}</h3>
        <p class="boss-summary">${esc(project.summary || '')}</p>
        ${project.highlight ? `<p class="boss-notice">${esc(project.highlightDetail || project.highlight)}</p>` : ''}
        ${tech.length
          ? `<div class="boss-tech"><p class="micro">Loadout</p><ul class="chips">${tech.map((t) => `<li class="chip">${esc(t)}</li>`).join('')}</ul></div>`
          : `<p class="boss-muted">Loadout data coming soon.</p>`}
        <div class="boss-actions">
          <button type="button" class="btn btn--primary" data-open-case aria-haspopup="dialog">Open case file</button>
          ${link
            ? `<a class="btn btn--ghost" href="${esc(link.href)}"${linkAttrs(link.href)}>${esc(link.label)} →</a>`
            : `<span class="boss-muted">Links coming soon</span>`}
        </div>
        <p class="boss-foot"><span>Narido // Aincrad portfolio</span><span>Floor ${pad(index + 1)} of ${pad(projects.length)}</span></p>
      </div>`;
  }

  function initFloors() {
    const map = $('floor-map');
    const dotsEl = $('floor-dots');
    const grid = document.querySelector('.floors-grid');
    if (!map || !grid) return;
    floors.map = map;
    floors.grid = grid;
    floors.index = 0;

    map.innerHTML = `
      <div class="map-bg" aria-hidden="true"></div>
      <span class="map-label" aria-hidden="true">Aincrad // Floor select</span>
      <span class="map-coord" aria-hidden="true">${pad(projects.length)} floors</span>
      <span class="tower-spire" aria-hidden="true"></span>
      <div class="tower-levels" role="group" aria-label="Aincrad floors">
        ${[...projects.keys()].reverse().map((i) => `
          <button type="button" class="floor-level" data-floor="${i}" aria-pressed="false">
            <span class="floor-code">F${pad(i + 1)}</span>
            <span class="floor-name">${esc(projects[i].title)}</span>
            <span class="floor-meta">${esc(projects[i].year || 'Case study')}</span>
          </button>`).join('')}
      </div>`;
    dotsEl.innerHTML = projects
      .map((p, i) => `<button type="button" class="dot" data-floor-dot="${i}" aria-label="Show Floor ${pad(i + 1)}: ${esc(p.title)}">${pad(i + 1)}</button>`)
      .join('');

    floors.levels = [...map.querySelectorAll('.floor-level')];
    floors.dots = [...dotsEl.querySelectorAll('.dot')];

    function render() {
      const p = projects[floors.index];
      const acc = p._accent;
      grid.style.setProperty('--floor-accent', acc.color);
      grid.style.setProperty('--floor-rgb', acc.rgb);
      floors.levels.forEach((btn) => {
        const on = Number(btn.dataset.floor) === floors.index;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', String(on));
      });
      floors.dots.forEach((dot, i) => {
        if (i === floors.index) {
          dot.setAttribute('aria-current', 'true');
          dot.setAttribute('aria-label', `Show Floor ${pad(i + 1)}: ${projects[i].title}, current floor`);
        } else {
          dot.removeAttribute('aria-current');
          dot.setAttribute('aria-label', `Show Floor ${pad(i + 1)}: ${projects[i].title}`);
        }
      });
      const count = $('floor-count');
      if (count) count.innerHTML = `<span>Floor ${pad(floors.index + 1)} / ${pad(projects.length)}</span><span class="sr-only">: ${esc(p.title)}</span>`;
      map.setAttribute('aria-label', `Aincrad floor map. Floor ${pad(floors.index + 1)}, ${p.title}, selected. Use arrow keys to change floor; press Enter to open the case file.`);
      renderBoss(p, floors.index);
    }

    function select(i) {
      const n = projects.length;
      if (!n) return;
      const next = ((i % n) + n) % n;
      if (next === floors.index) return;
      floors.index = next;
      render();
    }
    function stepF(delta) { select(floors.index + delta); }
    const focusActive = () => {
      if (document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('floor-level')) {
        const active = floors.levels.find((el) => el.classList.contains('is-active'));
        if (active) active.focus();
      }
    };

    map.addEventListener('click', (e) => {
      const level = e.target.closest('.floor-level');
      if (!level) return;
      const i = Number(level.dataset.floor);
      if (i === floors.index) openProject(i, level);
      else select(i);
    });
    map.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); stepF(1); focusActive(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); stepF(-1); focusActive(); }
      else if (e.key === 'Home') { e.preventDefault(); select(0); focusActive(); }
      else if (e.key === 'End') { e.preventDefault(); select(projects.length - 1); focusActive(); }
      else if ((e.key === 'Enter' || e.key === ' ') && e.target === map) {
        e.preventDefault();
        openProject(floors.index, map);
      }
    });
    dotsEl.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-floor-dot]');
      if (dot) select(Number(dot.dataset.floorDot));
    });
    document.querySelectorAll('[data-floor-step]').forEach((btn) =>
      btn.addEventListener('click', () => stepF(Number(btn.dataset.floorStep)))
    );
    $('boss-window').addEventListener('click', (e) => {
      const open = e.target.closest('[data-open-case]');
      if (open) openProject(floors.index, open);
    });
    render();
  }

  // ---------- player status / about ----------
  function renderAbout() {
    const p = data.profile;
    const photo = p.photo
      ? `<img src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}">`
      : `<span class="media-empty">${icons.person}</span>`;
    const n = (list) => pad((list || []).length);
    $('about-inner').innerHTML = `
      <div class="player-card" aria-hidden="true">
        <div class="player-card-top">
          <span class="micro">Status // Player file</span>
          <span class="micro mono">ID 0001</span>
        </div>
        <div class="player-card-body">
          <div class="player-photo">${photo}</div>
          <div class="player-info">
            <p class="player-name">${esc(p.name)}</p>
            <p class="player-class">${esc(p.role)}</p>
            <div class="hud-bar"><span>HP</span><i><b style="width:100%"></b></i><em>100%</em></div>
            <div class="hud-bar hud-bar--sp"><span>SP</span><i><b style="width:100%"></b></i><em>100%</em></div>
            <p class="player-quote">"I plan the roadmap. I write the code."</p>
          </div>
        </div>
        <div class="player-stats">
          <div><strong>${n(data.projects)}</strong><span>Projects</span></div>
          <div><strong>${n(data.hackathons)}</strong><span>Hackathon awards</span></div>
          <div><strong>${n(data.certificates)}</strong><span>Certification</span></div>
        </div>
      </div>
      <div class="player-copy">
        <p class="kicker">// Player status</p>
        <h2 class="section-title">Planner brain.<br>Builder hands.</h2>
        <div class="about-text">${(p.bio || []).map((t) => `<p>${esc(t)}</p>`).join('')}</div>
        <div class="actions">
          <a class="btn btn--primary" href="#projects">View floors</a>
          ${cvLink ? `<a class="btn btn--ghost" href="${esc(cvLink.href)}"${cvLink.download ? ' download' : ''}>${icons.cv}${esc(cvLink.label)}</a>` : ''}
        </div>
      </div>`;
  }

  // ---------- inventory / skills + filter ----------
  function initSkills() {
    const groups = data.skills || [];
    const filtersEl = $('skill-filters');
    const listEl = $('skills-list');
    filtersEl.innerHTML = `<button type="button" class="filter-chip" data-filter="all" aria-pressed="true">All</button>` +
      groups.map((g, i) => `<button type="button" class="filter-chip" data-filter="${i}" aria-pressed="false">${esc(g.group)}</button>`).join('');
    listEl.innerHTML = groups
      .map((g, i) => `
        <article class="inv-card" data-group="${i}" style="--card-accent:${INV_ACCENTS[i % INV_ACCENTS.length]}">
          <header class="inv-head">
            <span class="inv-icon" aria-hidden="true">${INV_ICONS[i % INV_ICONS.length]}</span>
            <div>
              <h3>${esc(g.group)}</h3>
              <span class="inv-count">${pad((g.items || []).length)} skills</span>
            </div>
          </header>
          <ul class="chips">${(g.items || []).map((s) => `<li class="chip">${esc(s)}</li>`).join('')}</ul>
        </article>`)
      .join('');

    filtersEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      const value = btn.dataset.filter;
      filtersEl.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      listEl.querySelectorAll('.inv-card').forEach((card) => {
        card.hidden = value !== 'all' && card.dataset.group !== value;
      });
    });
  }

  // ---------- raid log: hackathons + certificates ----------
  const proofSlot = (src, label, alt) =>
    src
      ? `<a class="proof-link" href="${esc(src)}" target="_blank" rel="noopener" title="Open full size">
           <img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"><span class="proof-label">${label}</span>
         </a>`
      : '';

  function renderProof() {
    const raidAccents = [
      { color: 'var(--gold)', rgb: '247, 201, 92' },
      { color: '#FF6B8B', rgb: '255, 107, 139' },
      { color: 'var(--accent)', rgb: '91, 231, 255' }
    ];
    const events = [...(data.hackathons || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));
    $('awards').innerHTML = events
      .map((ev, i) => {
        const acc = raidAccents[i % raidAccents.length];
        const year = ev.date && !String(ev.name).includes(formatDate(ev.date)) ? formatDate(ev.date) : '';
        const meta = [ev.role, year].filter(Boolean).map(esc).join(', ');
        const proofs = proofSlot(ev.photo, 'Photo', `${ev.name} photo`) + proofSlot(ev.certificate, 'Certificate', `${ev.name} certificate`);
        const medal = String(ev.date || '').replace(/\D/g, '').slice(-2) || pad(i + 1);
        return `
          <li class="raid-card" style="--raid-accent:${acc.color};--raid-rgb:${acc.rgb}">
            <div class="raid-top">
              <span class="micro">World boss / ${pad(i + 1)}</span>
              ${ev.result ? `<span class="raid-badge">${esc(ev.result)}</span>` : ''}
            </div>
            <h3 class="raid-name">${esc(ev.name)}</h3>
            ${meta ? `<p class="raid-meta">${meta}</p>` : ''}
            ${ev.result ? `<p class="raid-result">Cleared — ${esc(ev.result)}</p>` : ''}
            ${ev.note ? `<p class="raid-note">${esc(ev.note)}</p>` : ''}
            ${proofs ? `<div class="raid-proofs">${proofs}</div>` : ''}
            <span class="raid-medal" aria-hidden="true">${esc(medal)}</span>
          </li>`;
      })
      .join('');

    $('certs').innerHTML = (data.certificates || [])
      .map((c, i) => {
        const image = c.image
          ? `<a class="title-image" href="${esc(c.image)}" target="_blank" rel="noopener" title="Open full size"><img src="${esc(c.image)}" alt="${esc(c.title)} certificate" loading="lazy"></a>`
          : `<span class="title-image media-empty">${icons.image}</span>`;
        const metaCols = [
          c.issuer ? `<div class="title-col"><span class="micro">Issuer</span><strong>${esc(c.issuer)}</strong></div>` : '',
          c.date ? `<div class="title-col"><span class="micro">Awarded</span><strong>${esc(c.date)}</strong></div>` : '',
          c.credentialId ? `<div class="title-col"><span class="micro">Credential ID</span><strong class="mono-val">${esc(c.credentialId)}</strong></div>` : ''
        ].filter(Boolean).join('');
        return `
          <article class="title-card">
            <div class="title-top">
              ${image}
              <div class="title-copy">
                <p class="title-kicker">Title acquired / ${pad(i + 1)}</p>
                <h3 class="title-name">${esc(c.title)}</h3>
                ${c.verify ? `<a class="btn btn--primary btn--sm title-verify" href="${esc(c.verify)}"${linkAttrs(c.verify)}>Verify credential ${icons.demo}</a>` : ''}
              </div>
            </div>
            ${metaCols ? `<div class="title-meta-row">${metaCols}</div>` : ''}
          </article>`;
      })
      .join('');
  }

  // ---------- contact + footer ----------
  function renderContact() {
    $('contact-inner').innerHTML = `
      <p class="kicker">// Log out</p>
      <h2 class="contact-title" id="contact-title"><span>The next floor</span><em>is waiting.</em></h2>
      <p class="contact-intro">${esc(data.linksIntro || '')}</p>
      <div class="link-row">
        ${(data.links || [])
          .map((l, i) => `<a class="btn ${i === 0 ? 'btn--primary' : 'btn--ghost'}" href="${esc(l.href)}"${l.download ? ' download' : ''}${linkAttrs(l.href)}>${icons[l.icon] || ''}${esc(l.label)}</a>`)
          .join('')}
      </div>`;
    const p = data.profile;
    $('footer').innerHTML = `
      <span>&copy; ${new Date().getFullYear()} ${esc(p.name)}</span>
      ${data.signoff ? `<span>${esc(data.signoff)}</span>` : ''}
      <a href="#intro">Back to top ↑</a>`;
  }

  // ---------- sword skills / powers ----------
  let powersOpen = false;
  const isPowerDrawer = () => window.matchMedia('(max-width: 1180px)').matches;

  function setPower(mode) {
    document.body.classList.remove('power-change');
    void document.body.offsetWidth;
    document.body.classList.add('power-change');
    window.setTimeout(() => document.body.classList.remove('power-change'), 650);
    document.body.dataset.power = mode === 'base' ? '' : mode;
    document.querySelectorAll('.power').forEach((btn) => {
      const on = btn.dataset.power === mode;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function setPowers(open) {
    powersOpen = !!open;
    const powers = $('powers');
    powers.classList.toggle('is-open', powersOpen);
    document.querySelectorAll('#system-toggle, [data-system-toggle]').forEach((b) => b.setAttribute('aria-expanded', String(powersOpen)));
    const backdrop = $('powers-backdrop');
    backdrop.hidden = !(powersOpen && isPowerDrawer());
  }

  function initPowers() {
    document.querySelectorAll('.power').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.power;
        const current = document.body.dataset.power || 'base';
        const next = mode === 'base' ? 'base' : (current === mode ? 'base' : mode);
        setPower(next);
        if (isPowerDrawer()) setPowers(false);
      });
    });
    const systemToggle = $('system-toggle');
    if (systemToggle) systemToggle.addEventListener('click', () => setPowers(!powersOpen));
    const close = $('powers-close');
    if (close) close.addEventListener('click', () => setPowers(false));
    const backdrop = $('powers-backdrop');
    if (backdrop) backdrop.addEventListener('click', () => setPowers(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && powersOpen && isPowerDrawer()) { setPowers(false); if (systemToggle) systemToggle.focus(); }
    });
    window.matchMedia('(max-width: 1180px)').addEventListener('change', (e) => setPowers(!e.matches));
    setPowers(!isPowerDrawer());
  }

  // ---------- mobile menu, nav, reveal ----------
  function initHeader() {
    const header = document.querySelector('.site-header');
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  function initMobileMenu() {
    const header = document.querySelector('.site-header');
    const toggle = $('nav-toggle');
    const menu = $('mobile-menu');
    const setOpen = (open) => {
      header.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.hidden = !open;
    };
    toggle.addEventListener('click', () => setOpen(menu.hidden));
    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) { setOpen(false); return; }
      if (e.target.closest('[data-system-toggle]')) { setOpen(false); setPowers(true); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (!menu.hidden && !header.contains(e.target) && !e.target.closest('[data-system-toggle]')) setOpen(false);
    });
    window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  }

  function initNavTracking() {
    if (!('IntersectionObserver' in window)) return;
    const links = new Map([...document.querySelectorAll('.nav-link')].map((a) => [a.getAttribute('href').slice(1), a]));
    const sections = ['intro', 'projects', 'about', 'skills', 'proof', 'links']
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a, id) => {
          if (id === entry.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px' });
    sections.forEach((s) => observer.observe(s));
  }

  function initReveals() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll('.section-head, .floors-grid, .player-grid, .inventory-grid, .raid-grid, .contact-inner');
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
    targets.forEach((el) => { el.classList.add('reveal'); observer.observe(el); });
  }

  // ---------- case-file modal ----------
  const modal = $('modal');
  const modalPanel = $('modal-panel');
  const modalBody = $('modal-body');
  const closeBtn = modal.querySelector('.modal-close');
  let lastTrigger = null;

  const projectLink = (href, icon, label, primary) =>
    href
      ? `<a class="btn ${primary ? 'btn--primary' : 'btn--ghost'}" href="${esc(href)}"${linkAttrs(href)}>${icon}${label}</a>`
      : `<span class="btn btn--ghost btn--disabled" aria-disabled="true">${icon}${label} <small>Coming soon</small></span>`;

  const actionsOf = (l) => {
    if (!l) return '';
    const btns = [
      'demo' in l ? projectLink(l.demo, icons.demo, esc(l.demoLabel || 'Live demo'), true) : '',
      'repo' in l ? projectLink(l.repo, icons.github, 'Source code', !('demo' in l)) : ''
    ].join('');
    return btns.trim() ? `<div class="modal-actions">${btns}</div>` : '';
  };

  const galleryOf = (images) =>
    (images || [])
      .map((img) => {
        const inner = img.src
          ? `<a href="${esc(img.src)}" target="_blank" rel="noopener" title="Open full size"><img src="${esc(img.src)}" alt="${esc(img.caption || '')}" loading="lazy"></a>`
          : `<span class="media-empty">${icons.image}</span>`;
        return `<figure class="shot">${inner}<figcaption>${esc(img.caption || '')}</figcaption></figure>`;
      })
      .join('');

  const tabsOf = (tabs) => `
    <div class="tabs" role="tablist" aria-label="Project parts">
      ${tabs
        .map((t, k) => `<button type="button" class="tab" role="tab" id="ptab-${k}" aria-controls="ppanel-${k}" aria-selected="${k === 0}" tabindex="${k === 0 ? 0 : -1}">${esc(t.label)}</button>`)
        .join('')}
    </div>
    ${tabs
      .map((t, k) => `
        <div class="tab-panel" role="tabpanel" id="ppanel-${k}" aria-labelledby="ptab-${k}"${k === 0 ? '' : ' hidden'}>
          ${t.status ? `<p class="tab-status${/not yet/i.test(t.status) ? ' tab-status--pending' : ''}">${esc(t.status)}</p>` : ''}
          ${t.description ? `<p class="tab-desc">${esc(t.description)}</p>` : ''}
          ${t.links ? actionsOf(t.links).replace('modal-actions', 'modal-actions modal-actions--tab') : ''}
          ${galleryOf(t.images) ? `<div class="gallery">${galleryOf(t.images)}</div>` : ''}
        </div>`)
      .join('')}`;

  const tagList = (tech) => (tech || []).map((t) => `<li class="chip">${esc(t)}</li>`).join('');

  function renderDetails(p) {
    const meta = [p.year, p.role].filter(Boolean).map(esc);
    const gallery = galleryOf(p.images);
    return `
      <div class="modal-top"><span class="modal-kicker">Case file // Floor ${pad((p._source || 0) + 1)}</span></div>
      <h2 class="modal-title" id="modal-title">${esc(p.title)}</h2>
      ${meta.length ? `<p class="modal-meta">${meta.join(' / ')}</p>` : ''}
      ${p.highlight ? `<p class="notice">${esc(p.highlightDetail || p.highlight)}</p>` : ''}
      <div class="modal-text">${(p.description || []).map((t) => `<p>${esc(t)}</p>`).join('')}</div>
      ${p.tech && p.tech.length ? `<h3 class="label">Loadout</h3><ul class="chips modal-tags">${tagList(p.tech)}</ul>` : ''}
      ${p.tabs && p.tabs.length
        ? `${tabsOf(p.tabs)}`
        : `${actionsOf(p.links)}${gallery ? `<h3 class="label">Screenshots</h3><div class="gallery">${gallery}</div>` : ''}`}`;
  }

  function openProject(index, trigger) {
    const project = projects[index];
    if (!project) return;
    const accent = project._accent || FALLBACK_ACCENT;
    modalPanel.style.setProperty('--accent', accent.color);
    modalPanel.style.setProperty('--accent-rgb', accent.rgb);
    modalBody.innerHTML = renderDetails(project);
    lastTrigger = trigger || document.activeElement;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    modalPanel.scrollTop = 0;
    closeBtn.focus({ preventScroll: true });
  }

  function closeProject() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    lastTrigger = null;
  }

  function selectTab(tab) {
    const list = tab.closest('[role="tablist"]');
    if (!list) return;
    list.querySelectorAll('[role="tab"]').forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = $(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
  }

  function initModal() {
    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) { closeProject(); return; }
      const tab = e.target.closest('[role="tab"]');
      if (tab) selectTab(tab);
    });
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeProject(); return; }
      const tab = e.target.closest && e.target.closest('[role="tab"]');
      if (tab && ['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
        e.preventDefault();
        const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
        let i = tabs.indexOf(tab);
        if (e.key === 'ArrowRight') i = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') i = (i + tabs.length - 1) % tabs.length;
        else if (e.key === 'Home') i = 0;
        else i = tabs.length - 1;
        selectTab(tabs[i]);
        tabs[i].focus();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = [...modalPanel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
          .filter((el) => el.offsetParent !== null);
        if (!focusables.length) { e.preventDefault(); modalPanel.focus(); return; }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === modalPanel)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // ---------- boot ----------
  initialStation = stationFromHash() || 'intro';
  renderChrome();
  renderHero();
  renderAbout();
  initSkills();
  renderProof();
  renderContact();
  initHeader();
  initBgm();
  if (worldActive()) showStation(initialStation);
  initBoot();
  initMobileMenu();
  initFloors();
  initModal();
  initPowers();
  initCursor();
  if (worldActive()) {
    initWorldBridge();
    loadWorld();
  } else {
    initFallbackOnly();
  }
})();
