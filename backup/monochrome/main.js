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
    image: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>'),
    person: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>')
  };

  const tagList = (tech) => (tech || []).map((t) => `<li class="tag">${esc(t)}</li>`).join('');

  const formatMonth = (ym) => {
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const linkFor = (l) => data.links.find((x) => x.icon === l);

  // ---------- header + hero ----------
  function renderHero(p) {
    $('brand').textContent = p.name;
    const cv = linkFor('cv');
    const photo = p.photo
      ? `<img src="${esc(p.photo)}" alt="Photo of ${esc(p.name)}">`
      : `<span class="photo-empty">${icons.person}</span>`;

    $('hero').innerHTML = `
      <div class="hero-text">
        <p class="eyebrow eyebrow--accent">${esc(p.role)}</p>
        <h1 class="hero-name">${esc(p.name)}</h1>
        ${p.bio.map((t) => `<p class="hero-bio">${esc(t)}</p>`).join('')}
        <div class="hero-actions">
          <a class="btn btn--primary" href="#projects">View projects ${icons.arrow}</a>
          ${cv ? `<a class="btn" href="${esc(cv.href)}"${cv.download ? ' download' : ''}>${icons.cv} ${esc(cv.label)}</a>` : ''}
        </div>
      </div>
      <figure class="hero-photo">${photo}</figure>`;
    document.title = `${p.name} · ${p.role}`;
  }

  // ---------- projects ----------
  const thumbOf = (p) => p.thumb || ((p.images || []).find((img) => img.src) || {}).src;

  function renderProjects(projects) {
    const grid = $('project-grid');
    grid.innerHTML = projects
      .map((p, i) => {
        const thumb = thumbOf(p);
        return `
        <article class="card${p.highlight ? ' card--featured' : ''}">
          <button type="button" class="card-hit" data-index="${i}" aria-haspopup="dialog"
                  aria-label="Open ${esc(p.title)} details"></button>
          <div class="card-media">
            ${thumb ? `<img src="${esc(thumb)}" alt="" loading="lazy">` : `<span class="media-empty">${icons.image}</span>`}
          </div>
          <div class="card-body">
            <div class="card-top">
              <h3 class="card-title">${esc(p.title)}</h3>
              ${p.year ? `<span class="card-year">${esc(p.year)}</span>` : ''}
            </div>
            ${p.highlight ? `<p class="badge">${icons.check}${esc(p.highlight)}</p>` : ''}
            <p class="card-summary">${esc(p.summary)}</p>
            ${p.tech && p.tech.length ? `<ul class="tags">${tagList(p.tech)}</ul>` : ''}
            <span class="card-more">View details ${icons.arrow}</span>
          </div>
        </article>`;
      })
      .join('');

    grid.addEventListener('click', (e) => {
      const hit = e.target.closest('.card-hit');
      if (hit) openProject(Number(hit.dataset.index), hit);
    });
  }

  // ---------- project modal ----------
  const modal = $('modal');
  const modalBody = $('modal-body');
  const closeBtn = modal.querySelector('.modal-close');
  let lastTrigger = null;

  function renderDetails(p) {
    const gallery = (p.images || [])
      .map((img) => {
        const inner = img.src
          ? `<a href="${esc(img.src)}" target="_blank" rel="noopener" title="Open full size"><img src="${esc(img.src)}" alt="${esc(img.caption)}" loading="lazy"></a>`
          : `<span class="media-empty">${icons.image}</span>`;
        return `<figure class="shot">${inner}<figcaption>${esc(img.caption)}</figcaption></figure>`;
      })
      .join('');

    // A blank link shows a disabled "coming soon" button instead of disappearing.
    const projectLink = (href, icon, label, primary) =>
      href
        ? `<a class="btn${primary ? ' btn--primary' : ''}" href="${esc(href)}"${linkAttrs(href)}>${icon} ${label}</a>`
        : `<span class="btn btn--disabled" aria-disabled="true">${icon} ${label} <small>Coming soon</small></span>`;
    const pl = p.links || {};
    const meta = [p.year, p.role].filter(Boolean).map(esc).join(' &middot; ');

    return `
      ${meta ? `<p class="eyebrow">${meta}</p>` : ''}
      <h2 class="modal-title" id="modal-title">${esc(p.title)}</h2>
      ${p.highlight ? `<p class="notice">${icons.check}<span>${esc(p.highlightDetail || p.highlight)}</span></p>` : ''}
      <div class="modal-text">${p.description.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
      ${p.tech && p.tech.length ? `<h3 class="label">Tech stack</h3><ul class="tags">${tagList(p.tech)}</ul>` : ''}
      <div class="modal-actions">
        ${projectLink(pl.demo, icons.demo, 'Live demo', true)}
        ${projectLink(pl.repo, icons.github, 'Source code', false)}
      </div>
      ${gallery ? `<h3 class="label">Screenshots</h3><div class="gallery">${gallery}</div>` : ''}`;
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

  modal.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeProject();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProject();
  });

  // ---------- skills ----------
  function renderSkills(groups) {
    $('skill-grid').innerHTML = groups
      .map(
        (g) => `
        <div class="skill-group">
          <h3 class="label">${esc(g.group)}</h3>
          <ul class="skill-list">${g.items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>`
      )
      .join('');
  }

  // ---------- hackathons ----------
  function renderHackathons(events) {
    const sorted = [...events].sort((a, b) => b.date.localeCompare(a.date));
    $('timeline').innerHTML = sorted
      .map(
        (ev) => `
        <li class="timeline-item">
          <time class="timeline-date" datetime="${esc(ev.date)}">${esc(formatMonth(ev.date))}</time>
          <div class="timeline-body">
            <div class="timeline-top">
              <h3 class="timeline-name">${esc(ev.name)}</h3>
              <span class="result">${esc(ev.result)}</span>
            </div>
            <p class="timeline-role">${esc(ev.role)}</p>
            <p class="timeline-note">${esc(ev.note)}</p>
          </div>
        </li>`
      )
      .join('');
  }

  // ---------- certificates ----------
  function renderCertificates(certs) {
    $('cert-grid').innerHTML = (certs || [])
      .map(
        (c) => `
        <article class="cert">
          <a class="cert-img" href="${esc(c.image)}" target="_blank" rel="noopener" title="Open full size">
            <img src="${esc(c.image)}" alt="${esc(c.title)} certificate" loading="lazy">
          </a>
          <div class="cert-body">
            <h3 class="cert-title">${esc(c.title)}</h3>
            <p class="cert-meta">${[c.issuer, c.date].filter(Boolean).map(esc).join(' &middot; ')}</p>
            ${c.credentialId ? `<p class="cert-meta">Credential ID <code>${esc(c.credentialId)}</code></p>` : ''}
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
        <a class="btn${i === 0 ? ' btn--primary' : ''}" href="${esc(l.href)}"${l.download ? ' download' : ''}${linkAttrs(l.href)}>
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

  renderHero(data.profile);
  renderProjects(data.projects);
  renderSkills(data.skills);
  renderHackathons(data.hackathons);
  renderCertificates(data.certificates);
  renderLinks();
  trackSections();
})();
