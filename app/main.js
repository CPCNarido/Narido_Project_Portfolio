(function () {
  'use strict';

  const data = window.PORTFOLIO;

  // ---------- helpers ----------
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ESC_MAP[c]);
  const isExternal = (href) => /^https?:\/\//i.test(href);
  const linkAttrs = (href) => (isExternal(href) ? ' target="_blank" rel="noopener"' : '');
  const $ = (id) => document.getElementById(id);

  const svg = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  const icons = {
    cv: svg('<path d="M6 3h9l5 5v13H6z"/><path d="M15 3v5h5M9 13h8M9 17h6"/>'),
    linkedin: svg('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-7M12 13c0-2 1.5-3 3-3s2 1 2 3v4"/>'),
    github: svg('<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>'),
    email: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    demo: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    check: svg('<path d="M20 6L9 17l-5-5"/>'),
    shield: svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    image: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>'),
    person: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    trophy: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
    // one icon per skill group (falls back to "code")
    'Project Management': svg('<path d="M9 5h11M9 12h11M9 19h11"/><path d="M4 5l1 1 2-2M4 12l1 1 2-2M4 19l1 1 2-2"/>'),
    Frontend: svg('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8"/>'),
    Backend: svg('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'),
    Tools: svg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'),
    code: svg('<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>')
  };

  const tagList = (tech) => (tech || []).map((t) => `<li class="tag">${esc(t)}</li>`).join('');
  // "2026" -> "2026", "2026-03" -> "Mar 2026"
  const formatDate = (d) => {
    const [y, m] = String(d).split('-').map(Number);
    if (!m) return String(y);
    return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };
  const hostOf = (url) => { try { return new URL(url).host; } catch (e) { return ''; } };
  const thumbOf = (p) => p.thumb || ((p.images || []).find((img) => img.src) || {}).src;
  const initials = (name) => name.split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 3).toUpperCase();
  const plural = (n, word) => `${word}${n === 1 ? '' : 's'}`;

  // ---------- header + hero ----------
  function renderHero(p) {
    $('brand-mark').textContent = initials(p.name);
    $('brand-name').textContent = p.name;
    const cv = data.links.find((l) => l.icon === 'cv');

    const live = data.projects.filter((x) => x.highlight).length;
    const stats = [
      [data.projects.length, plural(data.projects.length, 'Project')],
      live ? [live, live === 1 ? 'Live deployment' : 'Live deployments'] : null,
      [data.hackathons.length, plural(data.hackathons.length, 'Hackathon')],
      [(data.certificates || []).length, plural((data.certificates || []).length, 'Certification')]
    ].filter(Boolean);

    const photo = p.photo
      ? `<img src="${esc(p.photo)}" alt="Photo of ${esc(p.name)}">`
      : `<span class="photo-empty">${icons.person}</span>`;

    $('hero').innerHTML = `
      <div class="hero-inner">
        <div class="hero-text">
          <p class="pill reveal"><span class="pill-dot"></span>${esc(p.role)}</p>
          <h1 class="hero-name reveal">${esc(p.name.split(' ').slice(0, -1).join(' '))} <span class="gradient-text">${esc(p.name.split(' ').slice(-1)[0])}</span></h1>
          <div class="reveal">${p.bio.map((t) => `<p class="hero-bio">${esc(t)}</p>`).join('')}</div>
          <div class="hero-actions reveal">
            <a class="btn btn--primary" href="#projects">View my work ${icons.arrow}</a>
            ${cv ? `<a class="btn btn--ghost" href="${esc(cv.href)}"${cv.download ? ' download' : ''}>${icons.cv} ${esc(cv.label)}</a>` : ''}
          </div>
        </div>
        <figure class="hero-photo reveal">
          <div class="photo-ring">${photo}</div>
        </figure>
      </div>
      <dl class="stats reveal">
        ${stats.map(([n, label]) => `<div class="stat"><dt>${esc(label)}</dt><dd>${n}</dd></div>`).join('')}
      </dl>`;
    document.title = `${p.name} · ${p.role}`;
  }

  // ---------- projects: Cover Flow ----------
  const browserFrame = (src, url) => `
    <div class="browser">
      <div class="browser-bar"><span></span><span></span><span></span>${url ? `<em>${esc(url)}</em>` : ''}</div>
      <div class="browser-view">${src ? `<img src="${esc(src)}" alt="" loading="lazy" draggable="false">` : `<span class="media-empty">${icons.image}</span>`}</div>
    </div>`;

  const showcase = { pos: 0, n: 0, slides: [], dots: [] };
  const mod = (a, n) => ((a % n) + n) % n;
  // shortest signed distance from a to b around a loop of n items
  const loopOffset = (b, a, n) => {
    let d = mod(b - a, n);
    if (d > n / 2) d -= n;
    return d;
  };

  function renderProjects(projects) {
    // highlighted projects come first, so the showcase opens on them
    const order = projects
      .map((p, i) => ({ p, i }))
      .sort((a, b) => (b.p.highlight ? 1 : 0) - (a.p.highlight ? 1 : 0));

    const stage = $('stage');
    stage.innerHTML = order
      .map(({ p, i }, k) => {
        const pl = p.links || {};
        return `
        <article class="slide${p.highlight ? ' slide--featured' : ''}" data-slide="${k}" data-project="${i}"
                 aria-roledescription="slide" aria-label="${k + 1} of ${order.length}: ${esc(p.title)}">
          <div class="slide-face">
          ${browserFrame(thumbOf(p), p.tabs ? '' : hostOf(pl.demo))}
          <div class="slide-body">
            <div class="slide-top">
              ${p.highlight ? `<p class="badge">${icons.shield}${esc(p.highlight)}</p>` : ''}
              ${p.year ? `<span class="card-year">${esc(p.year)}</span>` : ''}
            </div>
            <h3 class="slide-title">${esc(p.title)}</h3>
            <p class="slide-summary">${esc(p.summary)}</p>
            ${p.tech && p.tech.length ? `<ul class="tags">${tagList(p.tech)}</ul>` : ''}
            <button type="button" class="slide-open" data-open="${i}" aria-haspopup="dialog">View case study ${icons.arrow}</button>
          </div>
          </div>
        </article>`;
      })
      .join('');

    showcase.n = order.length;
    showcase.slides = [...stage.querySelectorAll('.slide')];
    $('dots').innerHTML = order
      .map(({ p }, k) => `<button type="button" class="dot" data-dot="${k}" aria-label="Show ${esc(p.title)}"></button>`)
      .join('');
    showcase.dots = [...document.querySelectorAll('.dot')];

    // clicking the front slide opens it; clicking a side slide brings it to the front
    let dragged = false;
    stage.addEventListener('click', (e) => {
      if (dragged) { dragged = false; return; }
      const slide = e.target.closest('.slide');
      if (!slide) return;
      const k = Number(slide.dataset.slide);
      if (k === mod(showcase.pos, showcase.n)) openProject(Number(slide.dataset.project), slide.querySelector('.slide-open'));
      else goTo(k);
    });

    // drag or swipe to move between slides
    let startX = null;
    stage.addEventListener('pointerdown', (e) => { startX = e.clientX; dragged = false; });
    stage.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) { dragged = true; step(dx < 0 ? 1 : -1); }
    });
    stage.addEventListener('pointercancel', () => { startX = null; });

    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      if (e.key === 'Enter' && e.target === stage) {
        const front = showcase.slides[mod(showcase.pos, showcase.n)];
        openProject(Number(front.dataset.project), front.querySelector('.slide-open'));
      }
    });

    document.querySelectorAll('[data-step]').forEach((b) =>
      b.addEventListener('click', () => step(Number(b.dataset.step))));
    $('dots').addEventListener('click', (e) => {
      const d = e.target.closest('[data-dot]');
      if (d) goTo(Number(d.dataset.dot));
    });

    layout();
  }

  // the stage is as tall as the tallest slide, so the nav buttons never jump or overlap
  function fitStage() {
    const tallest = Math.max(...showcase.slides.map((s) => s.offsetHeight));
    $('stage').style.height = `${tallest + 30}px`;
  }

  function step(delta) { showcase.pos += delta; layout(); }
  function goTo(k) { showcase.pos += loopOffset(k, mod(showcase.pos, showcase.n), showcase.n); layout(); }

  function layout() {
    const { n, pos, slides } = showcase;
    if (!n) return;
    const front = mod(pos, n);

    slides.forEach((slide, k) => {
      // the front slide faces you; the others tilt away and dim
      const off = loopOffset(k, front, n);
      const dist = Math.abs(off);
      slide.style.transform = `translateX(${off * 62}%) translateZ(${-dist * 260}px) rotateY(${-off * 42}deg)`;
      slide.style.zIndex = String(300 - dist);
      slide.style.setProperty('--dim', dist ? '0.5' : '1');
      slide.style.visibility = dist > 2 ? 'hidden' : '';
      const isFront = k === front;
      slide.classList.toggle('is-front', isFront);
      slide.setAttribute('aria-hidden', String(!isFront));
      slide.querySelector('.slide-open').tabIndex = isFront ? 0 : -1;
    });

    showcase.dots.forEach((d, k) => {
      if (k === front) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    fitStage();
    const title = slides[front].querySelector('.slide-title').textContent;
    $('showcase-count').textContent = `${String(front + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')} · ${title}`;
  }

  // ---------- project modal ----------
  const modal = $('modal');
  const modalBody = $('modal-body');
  const closeBtn = modal.querySelector('.modal-close');
  let lastTrigger = null;

  const galleryOf = (images) => (images || [])
    .map((img) => {
      const inner = img.src
        ? `<a href="${esc(img.src)}" target="_blank" rel="noopener" title="Open full size"><img src="${esc(img.src)}" alt="${esc(img.caption)}" loading="lazy"></a>`
        : `<span class="media-empty">${icons.image}</span>`;
      return `<figure class="shot">${inner}<figcaption>${esc(img.caption)}</figcaption></figure>`;
    })
    .join('');

  // A blank link shows a disabled "coming soon" button; a missing one shows nothing.
  const projectLink = (href, icon, label, primary) =>
    href
      ? `<a class="btn${primary ? ' btn--primary' : ' btn--ghost'}" href="${esc(href)}"${linkAttrs(href)}>${icon} ${label}</a>`
      : `<span class="btn btn--disabled" aria-disabled="true">${icon} ${label} <small>Coming soon</small></span>`;
  const actionsOf = (l) => {
    if (!l) return '';
    const btns = [
      'demo' in l ? projectLink(l.demo, icons.demo, esc(l.demoLabel || 'Live demo'), true) : '',
      'repo' in l ? projectLink(l.repo, icons.github, 'Source code', !('demo' in l)) : ''
    ].join('');
    return btns.trim() ? `<div class="modal-actions">${btns}</div>` : '';
  };

  // Application / Website style tabs; each panel has its own status, links, description and screenshots
  const tabsOf = (tabs) => `
    <div class="tabs" role="tablist" aria-label="Project parts">
      ${tabs.map((t, k) => `
        <button type="button" class="tab" role="tab" id="ptab-${k}" aria-controls="ppanel-${k}"
                aria-selected="${k === 0}" tabindex="${k === 0 ? 0 : -1}">${esc(t.label)}</button>`).join('')}
    </div>
    ${tabs.map((t, k) => `
      <div class="tab-panel" role="tabpanel" id="ppanel-${k}" aria-labelledby="ptab-${k}"${k === 0 ? '' : ' hidden'}>
        ${t.status ? `<p class="tab-status${/not yet/i.test(t.status) ? ' tab-status--pending' : ''}">${/not yet/i.test(t.status) ? icons.clock : icons.shield}${esc(t.status)}</p>` : ''}
        ${t.description ? `<p class="tab-desc">${esc(t.description)}</p>` : ''}
        ${t.links ? actionsOf(t.links).replace('modal-actions', 'modal-actions modal-actions--tab') : ''}
        <div class="gallery">${galleryOf(t.images)}</div>
      </div>`).join('')}`;

  function renderDetails(p) {
    const gallery = galleryOf(p.images);

    const meta = [p.year, p.role].filter(Boolean).map(esc).join(' &middot; ');

    return `
      ${meta ? `<p class="kicker">${meta}</p>` : ''}
      <h2 class="modal-title" id="modal-title">${esc(p.title)}</h2>
      ${p.highlight ? `<p class="notice">${icons.shield}<span>${esc(p.highlightDetail || p.highlight)}</span></p>` : ''}
      <div class="modal-text">${p.description.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
      ${p.tech && p.tech.length ? `<h3 class="label">Tech stack</h3><ul class="tags">${tagList(p.tech)}</ul>` : ''}
      ${p.tabs && p.tabs.length ? '' : actionsOf({ demo: '', repo: '', ...(p.links || {}) })}
      ${p.tabs && p.tabs.length
        ? `<h3 class="label">Screenshots</h3>${tabsOf(p.tabs)}`
        : gallery ? `<h3 class="label">Screenshots</h3><div class="gallery">${gallery}</div>` : ''}`;
  }

  function openProject(index, trigger) {
    const project = data.projects[index];
    if (!project) return;
    modalBody.innerHTML = renderDetails(project);
    lastTrigger = trigger || null;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    modalBody.scrollTop = 0;
    closeBtn.focus();
  }

  function closeProject() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  }

  function selectTab(tab) {
    const list = tab.closest('[role="tablist"]');
    list.querySelectorAll('[role="tab"]').forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(t.getAttribute('aria-controls')).hidden = !on;
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) { closeProject(); return; }
    const tab = e.target.closest('[role="tab"]');
    if (tab) selectTab(tab);
  });
  modal.addEventListener('keydown', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (!tab || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
    const next = tabs[(tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    selectTab(next);
    next.focus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProject();
  });

  // ---------- skills ----------
  function renderSkills(groups) {
    $('skill-grid').innerHTML = groups
      .map(
        (g) => `
        <div class="panel skill-group reveal">
          <span class="icon-tile">${icons[g.group] || icons.code}</span>
          <h3 class="panel-title">${esc(g.group)}</h3>
          <ul class="tags tags--loose">${tagList(g.items)}</ul>
        </div>`
      )
      .join('');
  }

  // ---------- hackathons ----------
  // photo / certificate thumbnails appear only once a file path is filled in
  const proofSlot = (src, label, alt) =>
    src
      ? `<a class="proof" href="${esc(src)}" target="_blank" rel="noopener" title="Open full size">
           <img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"><span class="proof-label">${label}</span>
         </a>`
      : '';

  function renderHackathons(events) {
    const sorted = [...events].sort((a, b) => String(b.date).localeCompare(String(a.date)));
    $('timeline').innerHTML = sorted
      .map((ev) => {
        const meta = [
          ev.role ? esc(ev.role) : '',
          // skip the date when the event name already says it (e.g. "ICON Hackathon 2026")
          ev.date && !String(ev.name).includes(formatDate(ev.date))
            ? `<time datetime="${esc(ev.date)}">${esc(formatDate(ev.date))}</time>`
            : ''
        ].filter(Boolean).join(' &middot; ');
        const champion = /champion|1st place|winner/i.test(ev.result || '');
        return `
        <li class="timeline-item reveal">
          <span class="timeline-dot${champion ? ' timeline-dot--gold' : ''}" aria-hidden="true"></span>
          <div class="panel timeline-card">
            <div class="timeline-main">
              <div class="timeline-top">
                <div>
                  <h3 class="panel-title">${esc(ev.name)}</h3>
                  ${meta ? `<p class="timeline-role">${meta}</p>` : ''}
                </div>
                ${ev.result ? `<span class="result${champion ? ' result--gold' : ''}">${icons.trophy}${esc(ev.result)}</span>` : ''}
              </div>
              ${ev.note ? `<p class="timeline-note">${esc(ev.note)}</p>` : ''}
            </div>
            ${ev.photo || ev.certificate ? `<div class="proofs">
              ${proofSlot(ev.photo, 'Photo', `${ev.name} photo`)}
              ${proofSlot(ev.certificate, 'Certificate', `${ev.name} certificate`)}
            </div>` : ''}
          </div>
        </li>`;
      })
      .join('');
  }

  // ---------- certificates ----------
  function renderCertificates(certs) {
    $('cert-grid').innerHTML = (certs || [])
      .map(
        (c) => `
        <article class="panel cert reveal">
          <a class="cert-img" href="${esc(c.image)}" target="_blank" rel="noopener" title="Open full size">
            <img src="${esc(c.image)}" alt="${esc(c.title)} certificate" loading="lazy">
          </a>
          <div class="cert-body">
            <p class="badge">${icons.shield}Verified credential</p>
            <h3 class="panel-title">${esc(c.title)}</h3>
            <dl class="cert-meta">
              ${c.issuer ? `<div><dt>Issuer</dt><dd>${esc(c.issuer)}</dd></div>` : ''}
              ${c.date ? `<div><dt>Awarded</dt><dd>${esc(c.date)}</dd></div>` : ''}
              ${c.credentialId ? `<div><dt>Credential ID</dt><dd><code>${esc(c.credentialId)}</code></dd></div>` : ''}
            </dl>
            ${c.verify ? `<a class="text-link" href="${esc(c.verify)}"${linkAttrs(c.verify)}>Verify credential ${icons.arrow}</a>` : ''}
          </div>
        </article>`
      )
      .join('');
  }

  // ---------- contact + footer ----------
  function renderLinks() {
    $('links-intro').textContent = data.linksIntro;
    $('link-row').innerHTML = data.links
      .map(
        (l, i) => `
        <a class="btn${i === 0 ? ' btn--primary' : ' btn--ghost'}" href="${esc(l.href)}"${l.download ? ' download' : ''}${linkAttrs(l.href)}>
          ${icons[l.icon] || ''} ${esc(l.label)}
        </a>`
      )
      .join('');
    $('footer').innerHTML = `
      <span>&copy; ${new Date().getFullYear()} ${esc(data.profile.name)}</span>
      ${data.signoff ? `<span>${esc(data.signoff)}</span>` : ''}`;
  }

  // ---------- nav: mark the link for the section in view ----------
  function trackSections() {
    const links = new Map(
      [...document.querySelectorAll('.nav-link')].map((a) => [a.getAttribute('href').slice(1), a])
    );
    const sections = ['intro', ...links.keys()].map($).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a, id) => {
            if (id === entry.target.id) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
  }

  // ---------- fade elements in as they scroll into view ----------
  function revealOnScroll() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    items.forEach((el) => observer.observe(el));
  }

  // ---------- mobile menu ----------
  function mobileMenu() {
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('.nav-toggle');
    const setOpen = (open) => {
      header.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => setOpen(!header.classList.contains('menu-open')));
    document.querySelectorAll('.nav-link').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    window.matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  }

  // ---------- header gets a background once the page scrolls ----------
  function headerOnScroll() {
    const header = document.querySelector('.site-header');
    const update = () => header.classList.toggle('scrolled', window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  renderHero(data.profile);
  renderProjects(data.projects);
  renderSkills(data.skills);
  renderHackathons(data.hackathons);
  renderCertificates(data.certificates);
  renderLinks();
  trackSections();
  revealOnScroll();
  headerOnScroll();
  mobileMenu();
  // re-measure the stage once fonts/images settle and when the screen size changes
  window.addEventListener('load', fitStage);
  window.addEventListener('resize', fitStage);
})();
