(function () {
  'use strict';

  const data = window.PORTFOLIO;

  // ---------- helpers ----------
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ESC_MAP[c]);
  const isExternal = (href) => /^https?:\/\//i.test(href);
  const linkAttrs = (href) => (isExternal(href) ? ' target="_blank" rel="noopener"' : '');
  const $ = (id) => document.getElementById(id);

  const NOTE_COLORS = ['yellow', 'pink', 'blue', 'green', 'orange', 'purple'];
  const TILTS = [-2.4, 1.8, -1.2, 2.6, -0.8, 1.4, -2, 0.9];
  const tilt = (i) => TILTS[i % TILTS.length];

  const doodles = {
    person:
      '<svg class="doodle-person" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="50" cy="38" r="18"/><path d="M18 92 C 22 64, 78 64, 82 92"/>' +
      '<path d="M43 35 v3 M57 35 v3 M42 45 C 46 50, 54 50, 58 45"/></svg>',
    picture:
      '<svg class="doodle-picture" viewBox="0 0 64 48" aria-hidden="true">' +
      '<path d="M4 4 H60 V44 H4 Z"/><circle cx="20" cy="16" r="5"/>' +
      '<path d="M6 40 L 24 24 L 34 32 L 44 20 L 58 36"/></svg>',
    arrow:
      '<svg class="arrow-svg" viewBox="0 0 90 60" aria-hidden="true">' +
      '<path d="M4 10 C 32 2, 64 14, 78 50"/><path d="M64 42 L 79 52 L 84 35"/></svg>',
    checkbox:
      '<svg class="check" viewBox="0 0 30 30" aria-hidden="true">' +
      '<path class="box" d="M4 6 C 10 4.5, 18 4, 23 5 C 23.5 11, 24 18, 23 24 C 16 24.5, 10 25, 4.5 24 C 4 18, 3.5 11, 4 6 Z"/>' +
      '<path class="tick" d="M8 14 L 13 20 L 27 3"/></svg>',
    heart:
      '<svg class="heart" viewBox="0 0 40 36" aria-hidden="true">' +
      '<path d="M20 33 C 6 23, 2 15, 4 9 C 6 3, 15 2, 20 10 C 25 2, 34 3, 36 9 C 38 15, 33 23, 20 33 Z"/></svg>'
  };

  const icons = {
    cv: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l5 5v13H6z"/><path d="M15 3v5h5M9 13h8M9 17h6"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-7M12 13c0-2 1.5-3 3-3s2 1 2 3v4"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>',
    email: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    demo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>'
  };

  const tagList = (tech) => tech.map((t) => `<span class="tag">${esc(t)}</span>`).join('');

  const formatMonth = (ym) => {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1, 1);
    return { month: d.toLocaleDateString('en-US', { month: 'short' }), year: String(y) };
  };

  // ---------- intro ----------
  function renderIntro(p) {
    const photo = p.photo
      ? `<img src="${esc(p.photo)}" alt="Photo of ${esc(p.name)}">`
      : `${doodles.person}<span class="photo-label">photo goes here</span>`;

    $('intro').innerHTML = `
      <div class="intro-text">
        <p class="greeting">${esc(p.greeting)}</p>
        <h1 class="heading name">${esc(p.name)}</h1>
        <p class="role"><mark>${esc(p.role)}</mark></p>
        ${p.bio.map((t) => `<p class="bio">${esc(t)}</p>`).join('')}
        <a class="sketch-btn sketch-btn--primary" href="#projects">See my projects</a>
      </div>
      <div class="intro-photo">
        <p class="arrow-note" aria-hidden="true"><span>that's me!</span>${doodles.arrow}</p>
        <figure class="polaroid">
          <span class="tape" aria-hidden="true"></span>
          <div class="photo">${photo}</div>
          <figcaption>${esc(p.photoCaption)}</figcaption>
        </figure>
      </div>`;
    document.title = `${p.name} · Portfolio`;
  }

  // ---------- projects ----------
  // Small taped snapshot on the note: the project's first screenshot, or a doodle placeholder.
  function noteThumb(p, i) {
    const first = p.thumb || ((p.images || []).find((img) => img.src) || {}).src;
    const inner = first
      ? `<img src="${esc(first)}" alt="" loading="lazy">`
      : `${doodles.picture}`;
    return `
      <span class="note-thumb" style="--tilt:${i % 2 ? -2 : 2}deg" aria-hidden="true">
        <span class="tape" aria-hidden="true"></span>
        <span class="note-thumb-img${first ? '' : ' is-empty'}">${inner}</span>
      </span>`;
  }

  function renderProjects(projects) {
    const board = $('project-board');
    board.innerHTML = projects
      .map(
        (p, i) => `
        <button type="button" class="note note-${NOTE_COLORS[i % NOTE_COLORS.length]}${p.highlight ? ' note--featured' : ''}"
                style="--tilt:${tilt(i)}deg" data-index="${i}" aria-haspopup="dialog">
          <span class="pin" aria-hidden="true"></span>
          ${p.highlight ? `<span class="featured-label">${esc(p.highlight)}</span>` : ''}
          ${noteThumb(p, i)}
          <span class="note-title">${esc(p.title)}</span>
          <span class="note-summary">${esc(p.summary)}</span>
          ${p.tech && p.tech.length ? `<span class="tags">${tagList(p.tech)}</span>` : ''}
          <span class="note-more">tear out page &rarr;</span>
        </button>`
      )
      .join('');

    board.addEventListener('click', (e) => {
      const note = e.target.closest('.note');
      if (note) openProject(Number(note.dataset.index), note);
    });
  }

  // ---------- project overlay ----------
  const overlay = $('overlay');
  const pageScroll = $('page-scroll');
  const closeBtn = overlay.querySelector('.page-close');
  let lastTrigger = null;

  function renderPage(p) {
    const snapshots = p.images
      .map((img, k) => {
        const inner = img.src
          ? `<a href="${esc(img.src)}" target="_blank" rel="noopener" title="Open full size"><img src="${esc(img.src)}" alt="${esc(img.caption)}" loading="lazy"></a>`
          : `${doodles.picture}<span>screenshot placeholder</span>`;
        return `
          <figure class="snapshot" style="--tilt:${k % 2 ? 1.8 : -1.6}deg">
            <span class="tape tape-left" aria-hidden="true"></span>
            <span class="tape tape-right" aria-hidden="true"></span>
            <div class="snapshot-img${img.src ? ' has-img' : ''}">${inner}</div>
            <figcaption>${esc(img.caption)}</figcaption>
          </figure>`;
      })
      .join('');

    // A blank link shows a "coming soon" placeholder button instead of disappearing.
    const projectLink = (href, icon, label, extraClass) =>
      href
        ? `<a class="sketch-btn${extraClass}" href="${esc(href)}"${linkAttrs(href)}>${icon}<span>${label}</span></a>`
        : `<span class="sketch-btn sketch-btn--placeholder" aria-disabled="true" title="Link coming soon">${icon}<span>${label}</span><small>coming soon</small></span>`;
    const pl = p.links || {};
    const links = [
      projectLink(pl.demo, icons.demo, 'Live demo', ' sketch-btn--primary'),
      projectLink(pl.repo, icons.github, 'Source code', '')
    ];

    const meta = [p.year, p.role].filter(Boolean).map(esc).join(' &middot; ');
    const tech = p.tech && p.tech.length
      ? `<h3 class="subheading">Built with</h3><div class="tags tags--page">${tagList(p.tech)}</div>`
      : '';

    return `
      ${meta ? `<p class="page-meta">${meta}</p>` : ''}
      <h2 class="heading page-title" id="page-title">${esc(p.title)}</h2>
      ${p.highlight ? `<p class="featured-banner">${esc(p.highlightDetail || p.highlight)}</p>` : ''}
      ${p.description.map((t) => `<p>${esc(t)}</p>`).join('')}
      <div class="snapshots">${snapshots}</div>
      ${tech}
      ${links.length ? `<div class="page-links">${links.join('')}</div>` : ''}`;
  }

  function openProject(index, trigger) {
    const project = data.projects[index];
    if (!project) return;
    pageScroll.innerHTML = renderPage(project);
    lastTrigger = trigger || null;
    overlay.hidden = false;
    document.body.classList.add('no-scroll');
    pageScroll.scrollTop = 0;
    closeBtn.focus();
  }

  function closeProject() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  }

  overlay.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeProject();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProject();
  });

  // ---------- skills ----------
  function renderSkills(groups) {
    $('skill-grid').innerHTML = groups
      .map(
        (g, i) => `
        <div class="skill-card" style="--tilt:${tilt(i + 3) / 2}deg">
          <h3 class="subheading">${esc(g.group)}</h3>
          <ul class="checklist">
            ${g.items.map((s) => `<li>${doodles.checkbox}<span>${esc(s)}</span></li>`).join('')}
          </ul>
        </div>`
      )
      .join('');
  }

  // ---------- hackathons ----------
  function renderHackathons(events) {
    const sorted = [...events].sort((a, b) => b.date.localeCompare(a.date));
    $('ticket-list').innerHTML = sorted
      .map((ev, i) => {
        const d = formatMonth(ev.date);
        return `
          <article class="ticket-wrap ticket-${i % 4}" style="--tilt:${tilt(i + 1) / 2}deg">
            <span class="tape" aria-hidden="true"></span>
            <div class="ticket">
              <div class="ticket-stub">
                <span class="stub-month">${esc(d.month)}</span>
                <span class="stub-year">${esc(d.year)}</span>
              </div>
              <div class="ticket-body">
                <h3 class="ticket-name">${esc(ev.name)}</h3>
                <p class="ticket-role">${esc(ev.role)}</p>
                <span class="result">${esc(ev.result)}</span>
                <p class="ticket-note">${esc(ev.note)}</p>
              </div>
            </div>
          </article>`;
      })
      .join('');
  }

  // ---------- certificates ----------
  function renderCertificates(certs) {
    $('cert-grid').innerHTML = (certs || [])
      .map(
        (c, i) => `
        <article class="cert" style="--tilt:${i % 2 ? 1.2 : -1.2}deg">
          <span class="tape tape-left" aria-hidden="true"></span>
          <span class="tape tape-right" aria-hidden="true"></span>
          <a class="cert-img" href="${esc(c.image)}" target="_blank" rel="noopener" title="Open full size">
            <img src="${esc(c.image)}" alt="${esc(c.title)} certificate" loading="lazy">
          </a>
          <div class="cert-body">
            <h3 class="cert-title">${esc(c.title)}</h3>
            <p class="cert-meta">${[c.issuer, c.date].filter(Boolean).map(esc).join(' &middot; ')}</p>
            ${c.credentialId ? `<p class="cert-id">Credential ID: <code>${esc(c.credentialId)}</code></p>` : ''}
            ${c.verify ? `<a class="cert-verify" href="${esc(c.verify)}"${linkAttrs(c.verify)}>Verify credential &rarr;</a>` : ''}
          </div>
        </article>`
      )
      .join('');
  }

  // ---------- links ----------
  function renderLinks() {
    $('links-intro').textContent = data.linksIntro;
    $('link-row').innerHTML = data.links
      .map(
        (l, i) => `
        <a class="sketch-btn${i === 0 ? ' sketch-btn--primary' : ''}" href="${esc(l.href)}"${l.download ? ' download' : ''}${linkAttrs(l.href)}>
          ${icons[l.icon] || ''}<span>${esc(l.label)}</span>
        </a>`
      )
      .join('');
    $('signoff').innerHTML = `${esc(data.signoff)} ${doodles.heart}`;
    $('footer').textContent = `© ${new Date().getFullYear()} ${data.profile.name}`;
  }

  // ---------- nav: highlight the tab for the section in view ----------
  function trackSections() {
    const tabs = new Map(
      [...document.querySelectorAll('.tab')].map((t) => [t.getAttribute('href').slice(1), t])
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          tabs.forEach((tab, id) => {
            if (id === entry.target.id) tab.setAttribute('aria-current', 'true');
            else tab.removeAttribute('aria-current');
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    tabs.forEach((_, id) => {
      const section = $(id);
      if (section) observer.observe(section);
    });
  }

  renderIntro(data.profile);
  renderProjects(data.projects);
  renderSkills(data.skills);
  renderHackathons(data.hackathons);
  renderCertificates(data.certificates);
  renderLinks();
  trackSections();
})();
