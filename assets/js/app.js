/* =====================================================================
   المعتز المالكي — منطق الواجهة والحركة
   ===================================================================== */
(function () {
  'use strict';

  const SITE = window.SITE;
  const ART = window.ART;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let reduced = reduceMotionQuery.matches;
  reduceMotionQuery.addEventListener?.('change', (e) => (reduced = e.matches));

  /* ---------------- أدوات مساعدة ---------------- */
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const toAr = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
  const pad = (n) => toAr(String(n).padStart(2, '0'));
  const esc = (s = '') =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // عزل الكلمات اللاتينية داخل النص العربي
  // يجمع الجملة اللاتينية كاملة مع الأقواس والفواصل بينها، مثل: Government X · Predictive ... (PSFO)
  const bidi = (s = '') => esc(s).replace(/&(?:amp|lt|gt|quot|#39);|[A-Za-z(][A-Za-z0-9.\-()·\/+,:\s]*[A-Za-z0-9)]|[A-Za-z]/g, (m) => (m[0] === '&' ? m : `<bdi dir="ltr">${m}</bdi>`));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const filled = (v) => typeof v === 'string' && v.trim() !== '';

  function projectsCount(n) {
    if (n === 1) return 'مشروع واحد';
    if (n === 2) return 'مشروعان';
    if (n >= 3 && n <= 10) return `${toAr(n)} مشاريع`;
    return `${toAr(n)} مشروعًا`;
  }

  const ICONS = {
    arrowUpLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 17 7 7m0 0v8m0-8h8"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m0 0 6-6m-6 6 6 6"/></svg>',
    external: '<svg class="btn__ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    images: '<svg class="btn__ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM4 15l4-4 5 5 3-3 4 4"/><circle cx="15.5" cy="9" r="1.5"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.34l4.37 5.78L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58l11.09 14.47Z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57l-.02-2.04c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3"/></svg>',
  };

  /* ---------------- قنوات التواصل ---------------- */
  function contactChannels() {
    const c = SITE.contact || {};
    const list = [];
    if (filled(c.email)) list.push({ key: 'email', label: 'البريد الإلكتروني', value: c.email.trim(), href: `mailto:${c.email.trim()}`, ltr: true });
    if (filled(c.linkedin)) list.push({ key: 'linkedin', label: 'LinkedIn', value: '', href: c.linkedin.trim(), external: true });
    if (filled(c.github)) list.push({ key: 'github', label: 'GitHub', value: '', href: c.github.trim(), external: true });
    if (filled(c.x)) list.push({ key: 'x', label: 'X', value: '', href: c.x.trim(), external: true });
    if (filled(c.phone)) list.push({ key: 'phone', label: 'الجوال', value: c.phone.trim(), href: `tel:${c.phone.replace(/[^\d+]/g, '')}`, ltr: true });
    return list;
  }

  /* ---------------- العرض ---------------- */
  const P = SITE.profile;
  const projects = SITE.projects || [];
  const fullName = `${P.firstName} ${P.lastName}`;
  const baseTitle = document.title;

  function coverMarkup(item, fallbackArt) {
    if (filled(item.cover)) return `<img src="${esc(item.cover)}" alt="" loading="lazy" decoding="async">`;
    return fallbackArt;
  }

  function renderHeader() {
    $('[data-brand-name]').textContent = fullName;
    $('[data-menu-foot]').textContent = `${fullName} — ${P.title}`;
  }

  function renderHero() {
    $('[data-hero-title]').innerHTML = `${ART.sparkle()}<span>${esc(P.title)}</span>`;

    const h1 = $('[data-hero-name]');
    h1.setAttribute('aria-label', fullName);
    h1.innerHTML = `
      <span class="hero__name-line hero__name-line--first" aria-hidden="true">
        <span class="hero__name-first"><span class="mask"><span data-kashida>${esc(P.firstName)}</span></span></span>
        <span class="badge" aria-hidden="true">${ART.badge(projectsCount(projects.length).replace(' ', '<br>'))}</span>
      </span>
      <span class="hero__name-line" aria-hidden="true"><span class="mask"><span style="--d:.12s">${esc(P.lastName)}</span></span></span>`;

    $('[data-hero-latin]').textContent = P.nameLatin || '';
    if (!filled(P.nameLatin)) $('[data-hero-latin]').hidden = true;

    // العنوان مع تمييز متموّج
    const headline = P.headline || '';
    const hl = P.headlineHighlight || '';
    const i = hl ? headline.indexOf(hl) : -1;
    let html = esc(headline);
    if (i > -1) {
      const wave = Array.from({ length: 16 }, (_, k) => `${k === 0 ? 'M0 6' : ''} Q${k * 12.5 + 3.1} ${k % 2 ? 11 : 1} ${k * 12.5 + 6.25} 6 T${(k + 1) * 12.5} 6`).join(' ');
      html = `${esc(headline.slice(0, i))}<span class="squiggle">${esc(hl)}<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${wave}"/></svg></span>${esc(headline.slice(i + hl.length))}`;
    }
    $('[data-hero-headline]').innerHTML = html;
    $('[data-hero-desc]').textContent = P.description || '';

    // الغلاف الجانبي
    const visual = $('[data-hero-visual]');
    const capsuleInner = filled(P.photo)
      ? `<img src="${esc(P.photo)}" alt="${esc(fullName)}" decoding="async">`
      : ART.hero();
    visual.innerHTML = `
      <div class="capsule" data-parallax="0.08">${capsuleInner}</div>
      <span class="float-star" style="--s:58px;--c:var(--saffron);inset-block-start:-4%;inset-inline-start:-14%;--d:1s" data-pointer="18">${ART.sparkle()}</span>
      <span class="float-star" style="--s:34px;--c:var(--ink);inset-block-start:16%;inset-inline-end:-10%;--d:1.1s;--fd:-2s" data-pointer="-26">${ART.sparkle()}</span>
      <span class="float-star" style="--s:46px;--c:var(--clay);inset-block-end:8%;inset-inline-start:-12%;--d:1.2s;--fd:-4s" data-pointer="30">${ART.sparkle()}</span>
      <span class="float-star" style="--s:22px;--c:var(--ink);inset-block-end:-3%;inset-inline-end:6%;--d:1.3s;--fd:-1s" data-pointer="-14">${ART.sparkle()}</span>`;

    // الشريط المتحرك
    const items = projects.filter((p) => p.kind !== 'hackathon').map((p) => ({ id: p.id, name: p.entityShort || p.entity }));
    const groupItems = items.concat(items);
    const group = (hidden) =>
      `<div class="marquee__group"${hidden ? ' aria-hidden="true"' : ''}>${groupItems
        .map((it, idx) => {
          const inert = hidden || idx >= items.length;
          return `<span class="marquee__item"${inert && !hidden ? ' aria-hidden="true"' : ''}><a href="#/work/${esc(it.id)}" data-open-project="${esc(it.id)}"${inert ? ' tabindex="-1"' : ''}>${bidi(it.name)}</a>${ART.sparkle()}</span>`;
        })
        .join('')}</div>`;
    $('[data-marquee-track]').innerHTML = group(false) + group(true);
    $('[data-marquee]').setAttribute('aria-label', 'الجهات التي عملت معها');
  }

  // روابط المشروع المتوفرة فقط (المتجر، الموقع...)
  function linksOf(item) {
    const list = (item.links || []).filter((l) => l && filled(l.url) && filled(l.label));
    if (filled(item.previewUrl)) list.push({ label: 'معاينة المشروع', url: item.previewUrl });
    return list;
  }

  const shortName = (p) => (p.kind === 'hackathon' ? p.title : p.entityShort || p.entity);
  const clientProjects = projects.filter((p) => p.kind !== 'hackathon');
  const hackProjects = projects.filter((p) => p.kind === 'hackathon');
  const hackathons = (SITE.hackathons || []).filter((h) => h && filled(h.name));
  const research = (SITE.research || []).filter((r) => r && filled(r.title));

  function cardMarkup(p, i, variant) {
    const tasks = (p.tasks || []).filter(filled);
    const chipItems = (tasks.length ? tasks : (p.tags || []).filter(filled)).slice(0, 5);
    const media =
      variant === 'suite'
        ? `<div class="card__media"><div class="card__platforms" data-card-cover>${(p.platforms || [])
            .map(
              (pl, k) => `<div class="platform-tile"><div class="platform-tile__cover">${coverMarkup(pl, ART.platform(k, p.tone))}</div><span class="platform-tile__name">${bidi(pl.title)}</span></div>`
            )
            .join('')}</div></div>`
        : `<div class="card__media"><div class="card__cover" data-card-cover>${coverMarkup(p, ART.cover(p))}</div>${
            p.medal ? `<span class="card__medal">${ART.medal(p.medal)}</span>` : ''
          }</div>`;
    const chips = variant === 'suite' || !chipItems.length ? '' : `<ul class="chips" aria-label="${tasks.length ? 'الأعمال' : 'محاور المشروع'}">${chipItems.map((t) => `<li class="chip">${bidi(t)}</li>`).join('')}</ul>`;
    const links = linksOf(p);
    return `
      <article class="card card--${variant}" data-card="${esc(p.id)}" data-reveal>
        ${media}
        <div class="card__info">
          <p class="card__meta"><span class="card__index">${pad(i + 1)}</span><span>${bidi(p.entity)}</span>${filled(p.award) ? `<span class="card__award">${esc(p.award)}</span>` : ''}</p>
          <h3 class="card__title"><a class="card__link" href="#/work/${esc(p.id)}">${bidi(p.title)}<span class="visually-hidden">، ${esc(p.entity)}، عرض التفاصيل</span></a></h3>
          ${filled(p.subtitle) ? `<p class="card__subtitle">${bidi(p.subtitle)}</p>` : ''}
          ${filled(p.teaser) ? `<p class="card__teaser">${bidi(p.teaser)}</p>` : ''}
          ${chips}
          <div class="card__foot">
            <span class="card__open" aria-hidden="true"><span class="card__open-icon">${ICONS.arrowUpLeft}</span>عرض التفاصيل</span>
            ${links.length ? `<span class="card__links">${links.map((l) => `<a class="card__ext" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}${ICONS.external}<span class="visually-hidden"> — ${esc(shortName(p))} (يفتح في نافذة جديدة)</span></a>`).join('')}</span>` : ''}
          </div>
        </div>
      </article>`;
  }

  function renderWorks() {
    $('[data-works-count]').textContent = `${projectsCount(clientProjects.length)}. اختر أي مشروع لعرض تفاصيله والأعمال المنفذة فيه.`;
    let n = 0;
    let alt = 0;
    const clientCards = clientProjects
      .map((p) => {
        const variant = p.platforms && p.platforms.length ? 'suite' : alt++ % 2 ? 'orbrow' : 'feature';
        return cardMarkup(p, n++, variant);
      })
      .join('');

    $('[data-works-list]').innerHTML = clientCards;

    // قسم الهاكاثونات
    const hasHacks = hackProjects.length > 0 || hackathons.length > 0;
    $$('[data-requires="hacks"]').forEach((el) => (el.hidden = !hasHacks));
    if (!hasHacks) return;
    $('[data-awards]').innerHTML = hackathons
      .map((h) => {
        const proj = filled(h.project) ? projects.find((p) => p.id === h.project) : null;
        const detail = [h.result, proj ? '' : h.projectName].filter(filled).map(bidi).join(' · ');
        return `<li class="award${h.medal ? '' : ' award--plain'}">
          <span class="award__medal">${h.medal ? ART.medal(h.medal) : ART.sparkle()}</span>
          <span class="award__text"><b>${bidi(h.name)}</b>${detail ? `<span>${detail}</span>` : ''}</span>
          ${proj ? `<a class="link-chip${h.medal ? ' link-chip--light' : ''}" href="#/work/${esc(proj.id)}">${bidi(proj.title)}${ICONS.arrowUpLeft}</a>` : ''}
        </li>`;
      })
      .join('');
    $('[data-awards]').hidden = !hackathons.length;
    const lastAlone = (k) => k === hackProjects.length - 1 && k % 2 === 0;
    $('[data-hacks-list]').innerHTML = hackProjects.map((p, k) => cardMarkup(p, n++, lastAlone(k) ? 'orbrow' : k % 2 ? 'orb' : 'arch')).join('');
  }

  function researchCount(n) {
    if (n === 1) return 'بحث واحد';
    if (n === 2) return 'بحثان';
    if (n >= 3 && n <= 10) return `${toAr(n)} بحوث`;
    return `${toAr(n)} بحثًا`;
  }

  function renderResearch() {
    const has = research.length > 0;
    $$('[data-requires="research"]').forEach((el) => (el.hidden = !has));
    if (!has) return;
    $('[data-research-count]').textContent = `${researchCount(research.length)} ${research.length === 1 ? 'ومواضيعه' : research.length === 2 ? 'ومواضيعهما' : 'ومواضيعها'}.`;
    $('[data-research-list]').innerHTML = research
      .map((r, i) => {
        const topics = (r.topics || []).filter(filled);
        const states = (r.states || []).filter((st) => st && filled(st.value) && filled(st.label));
        const meta = [r.year, r.venue].filter(filled).map((m) => `<span>${bidi(String(m))}</span>`).join('');
        return `
        <li class="paper" data-reveal style="--d:${(i % 4) * 0.06}s">
          <span class="paper__index">${pad(i + 1)}</span>
          <div class="paper__main">
            ${filled(r.award) ? `<p class="paper__award">${r.medal ? ART.medal(r.medal) : ''}<span>${esc(r.award)}</span></p>` : ''}
            <h3 class="paper__title">${bidi(r.title)}</h3>
            ${filled(r.fullTitle) ? `<p class="paper__full">${bidi(r.fullTitle)}</p>` : ''}
            ${filled(r.summary) ? `<p class="paper__summary">${bidi(r.summary)}</p>` : ''}
            ${states.length ? `<ul class="paper__states" aria-label="حالات القرار">${states.map((st) => `<li><b dir="ltr">${esc(st.value)}</b><span>${bidi(st.label)}</span></li>`).join('')}</ul>` : ''}
            ${topics.length ? `<ul class="paper__topics" aria-label="المواضيع">${topics.map((t) => `<li>${bidi(t)}</li>`).join('')}</ul>` : ''}
          </div>
          <div class="paper__side">
            ${meta ? `<p class="paper__meta">${meta}</p>` : ''}
            ${filled(r.url) ? `<a class="link-chip" href="${esc(r.url)}" target="_blank" rel="noopener">قراءة البحث${ICONS.arrowUpLeft}</a>` : ''}
          </div>
        </li>`;
      })
      .join('');
  }

  // ترقيم روابط قائمة الجوال بعد إخفاء غير المتوفر
  function numberMenu() {
    $$('[data-menu-link]')
      .filter((a) => !a.hidden)
      .forEach((a, i) => ($('.mobile-menu__index', a).textContent = pad(i + 1)));
  }

  function renderAbout() {
    const A = SITE.about || {};
    const statement = A.statement || '';
    const highlights = (A.highlights || []).filter(filled);
    // تقسيم الجملة إلى مقاطع مميزة وعادية
    const segments = [];
    let rest = statement;
    while (rest.length) {
      let best = null;
      highlights.forEach((h) => {
        const idx = rest.indexOf(h);
        if (idx > -1 && (!best || idx < best.idx)) best = { idx, h };
      });
      if (!best) { segments.push({ text: rest }); break; }
      if (best.idx > 0) segments.push({ text: rest.slice(0, best.idx) });
      segments.push({ text: best.h, hl: true });
      rest = rest.slice(best.idx + best.h.length);
    }
    const words = (t) =>
      t
        .split(/(\s+)/)
        .map((w) => (w.trim() ? `<span class="w">${esc(w)}</span>` : w))
        .join('');
    $('[data-about-statement]').innerHTML = segments
      .map((s) => (s.hl ? `<span class="hl">${words(s.text)}</span>` : words(s.text)))
      .join('');

    const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
    $('[data-capabilities]').innerHTML = (A.capabilities || [])
      .map(
        (c, i) => `
        <li class="capability" data-reveal style="--d:${i * 0.06}s">
          <span class="capability__index">${pad(i + 1)}</span>
          <h3 class="capability__title">${esc(c.title)}</h3>
          <p class="capability__text">${bidi(c.text || '')}</p>
          <div class="capability__links">${(c.projects || [])
            .filter((id) => byId[id])
            .map((id) => `<a class="link-chip" href="#/work/${esc(id)}" data-open-project="${esc(id)}">${bidi(shortName(byId[id]))}${ICONS.arrowUpLeft}</a>`)
            .join('')}${
            c.section && filled(c.section.href) && $(c.section.href) && !$(c.section.href).hidden
              ? `<a class="link-chip" href="${esc(c.section.href)}">${esc(c.section.label || '')}${ICONS.arrowUpLeft}</a>`
              : ''
          }</div>
        </li>`
      )
      .join('');
  }

  function renderContact() {
    const C = SITE.cta || {};
    const wordsMask = (t, base) =>
      esc(t)
        .split(/\s+/)
        .filter(Boolean)
        .map((w, k) => `<span class="mask"><span style="--d:${(base + k * 0.07).toFixed(2)}s">${w}</span></span>`)
        .join(' ');
    $('[data-cta-one]').innerHTML = wordsMask(C.lineOne || '', 0);
    $('[data-cta-two]').innerHTML = wordsMask(C.lineTwo || '', 0.15);
    $('#contact-title').setAttribute('data-reveal-mask', '');

    const channels = contactChannels();
    const list = $('[data-contact-list]');
    const foot = $('[data-footer-channels]');
    if (!channels.length) {
      list.hidden = true;
      foot.hidden = true;
      console.info('[portfolio] لم تُضف بيانات تواصل بعد: عدّل contact في data/content.js');
    } else {
      list.innerHTML = channels
        .map(
          (ch, i) => `
          <li data-reveal style="--d:${0.1 + i * 0.07}s">
            <a class="channel" href="${esc(ch.href)}"${ch.external ? ' target="_blank" rel="noopener"' : ''}>
              <span class="channel__icon">${ICONS[ch.key]}</span>
              <span>${esc(ch.label)}</span>
              ${ch.value ? `<span class="channel__value" dir="ltr">${esc(ch.value)}</span>` : ''}
            </a>
          </li>`
        )
        .join('');
      foot.innerHTML = channels
        .map((ch) => `<li><a href="${esc(ch.href)}" aria-label="${esc(ch.label)}"${ch.external ? ' target="_blank" rel="noopener"' : ''}>${ICONS[ch.key]}</a></li>`)
        .join('');
    }
    const section = $('.contact');
    section.classList.toggle('contact--empty', !channels.length);
    section.insertAdjacentHTML('beforeend', `<span class="badge contact__badge" aria-hidden="true">${ART.badge('لنعمل<br>معًا')}</span>`);
  }

  function renderFooter() {
    const capsule = filled(P.photo) ? `<img src="${esc(P.photo)}" alt="">` : ART.hero();
    $('[data-footer-giant]').innerHTML = `<span>${esc(P.firstName)}</span><span class="footer__capsule">${capsule}</span><span>${esc(P.lastName)}</span>`;
    $('[data-footer-copy]').innerHTML = `© ${toAr(new Date().getFullYear())} ${esc(fullName)}`;
  }

  /* ---------------- شاشة التحميل ---------------- */
  function runLoader() {
    return new Promise((resolve) => {
      const seen = sessionStorage.getItem('loader-seen');
      if (reduced || seen || location.hash.startsWith('#/work/')) {
        root.classList.remove('is-loading');
        resolve();
        return;
      }
      root.classList.add('is-loading');
      $$('[data-loader-name]').forEach((el) => (el.textContent = P.firstName));
      const count = $('[data-loader-count]');
      const start = performance.now();
      const dur = 1150;
      const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1600))]);
      (function tick(now) {
        const p = clamp((now - start) / dur);
        count.textContent = toAr(Math.round(p * 100));
        if (p < 1) requestAnimationFrame(tick);
        else
          fontsReady.then(() => {
            const loader = $('.loader');
            loader.classList.add('is-done');
            sessionStorage.setItem('loader-seen', '1');
            setTimeout(resolve, 220);
            loader.addEventListener('transitionend', () => root.classList.remove('is-loading'), { once: true });
            setTimeout(() => root.classList.remove('is-loading'), 1400);
          });
      })(start);
    });
  }

  /* ---------------- الكشف أثناء التمرير ---------------- */
  let revealObserver;
  function setupReveals() {
    const targets = $$('[data-reveal], [data-reveal-mask]').filter((el) => !el.closest('.hero'));
    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            revealObserver.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    );
    targets.forEach((el) => revealObserver.observe(el));
  }

  function playHeroIntro() {
    const hero = $('.hero');
    $$('.hero [data-reveal]').forEach((el) => el.classList.add('is-in'));
    hero.classList.add('is-in');
    // تمديد الاسم بالكشيدة تدريجيًا
    const k = $('[data-kashida]');
    const name = P.firstName || '';
    const cut = name.length > 3 ? name.length - 2 : -1;
    if (!k || cut < 1 || !/[؀-ۿ]/.test(name)) return;
    const frames = [1, 2, 3].map((n) => name.slice(0, cut) + 'ـ'.repeat(n) + name.slice(cut));
    if (reduced) { k.textContent = frames[2]; return; }
    frames.forEach((f, i) => setTimeout(() => (k.textContent = f), 900 + i * 90));
  }

  function prepareHeroReveals() {
    const seq = [
      ['[data-hero-title]', 0.05],
      ['[data-hero-latin]', 0.35],
      ['[data-hero-headline]', 0.45],
      ['[data-hero-desc]', 0.55],
      ['.hero__actions', 0.65],
      ['.marquee', 0.8],
    ];
    seq.forEach(([sel, d]) => {
      const el = $(sel);
      if (!el) return;
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--d', `${d}s`);
    });
  }

  /* ---------------- حلقة التمرير ---------------- */
  const state = { vh: window.innerHeight, vw: window.innerWidth, giantW: 0, ticking: false, mx: 0, my: 0 };
  const els = {};

  function measure() {
    state.vh = window.innerHeight;
    state.vw = window.innerWidth;
    els.giant = $('[data-giant]');
    els.works = $('.works');
    els.giantW = els.giant ? els.giant.scrollWidth : 0;
    els.statementWords = $$('.about__statement .w');
    els.statementHl = $$('.about__statement .hl');
    els.statement = $('.about__statement');
    els.parallax = $$('[data-parallax]');
    els.fill = $('[data-progress-fill]');
    els.label = $('[data-progress-label]');
    els.sections = $$('body [data-bg]');
    els.navLinks = $$('[data-nav]');
    els.themeMeta = $('meta[name="theme-color"]');
  }

  function onScroll() {
    if (state.ticking) return;
    state.ticking = true;
    requestAnimationFrame(update);
  }

  let lastPct = -1;
  function update() {
    state.ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - state.vh;
    const p = max > 0 ? clamp(y / max) : 0;
    const pct = Math.round(p * 100);
    if (pct !== lastPct) {
      lastPct = pct;
      els.fill.style.setProperty('--p', p.toFixed(3));
      els.label.textContent = `${toAr(pct)}٪`;
      root.toggleAttribute('data-p-high', p > 0.52);
    }
    root.classList.toggle('is-scrolled', y > 20);
    updateActiveSection();

    if (!reduced) {
      // الكلمة الضخمة في قسم الأعمال
      if (els.giant && els.works) {
        const r = els.works.getBoundingClientRect();
        const prog = clamp((state.vh - r.top) / (r.height + state.vh));
        const travel = Math.max(0, els.giantW - state.vw * 0.75);
        els.giant.style.setProperty('--gx', `${(prog * travel * 1.15 - state.vw * 0.08).toFixed(1)}px`);
      }
      // الحركة المتوازية
      els.parallax.forEach((el) => {
        const r = el.getBoundingClientRect();
        const c = r.top + r.height / 2 - state.vh / 2;
        el.style.setProperty('--py', `${(-c * parseFloat(el.dataset.parallax || 0)).toFixed(1)}px`);
      });
    }

    // إضاءة كلمات النبذة
    if (els.statement) {
      const r = els.statement.getBoundingClientRect();
      const prog = reduced ? 1 : clamp((state.vh * 0.82 - r.top) / (r.height + state.vh * 0.25));
      const lit = Math.ceil(prog * els.statementWords.length);
      els.statementWords.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
      els.statementHl.forEach((h) => h.classList.toggle('is-lit', $$('.w', h).every((w) => w.classList.contains('is-lit'))));
    }
  }

  /* حركة النجوم مع المؤشر */
  function setupPointerParallax() {
    if (!finePointer.matches) return;
    const stars = $$('[data-pointer]');
    let raf = 0;
    window.addEventListener(
      'pointermove',
      (e) => {
        if (reduced) return;
        state.mx = e.clientX / state.vw - 0.5;
        state.my = e.clientY / state.vh - 0.5;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          stars.forEach((s) => {
            const f = parseFloat(s.dataset.pointer);
            s.style.setProperty('--mx', `${(state.mx * f).toFixed(1)}px`);
            s.style.setProperty('--my', `${(state.my * f).toFixed(1)}px`);
          });
        });
      },
      { passive: true }
    );
  }

  /* ---------------- لون الخلفية والقسم النشط ---------------- */
  // يُستدعى من حلقة التمرير: القسم الذي يعبر منتصف الشاشة يحدد لون الخلفية
  let activeSection = null;
  function updateActiveSection() {
    if (!els.sections) return;
    const line = state.vh * 0.5;
    let active = els.sections.find((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= line && r.bottom > line;
    });
    const footer = els.sections[els.sections.length - 1];
    if (footer.getBoundingClientRect().top < state.vh * 0.62) active = footer;
    if (!active || active === activeSection) return;
    activeSection = active;
    root.dataset.bg = active.dataset.bg;
    const id = active.id;
    els.navLinks.forEach((a) => a.setAttribute('aria-current', String(a.dataset.nav === id)));
    els.themeMeta?.setAttribute('content', { paper: '#F3EFE6', forest: '#0F3B2F', saffron: '#F2B544' }[active.dataset.bg] || '#F3EFE6');
  }

  /* ---------------- التمرير إلى الأقسام ---------------- */
  function scrollToTarget(el) {
    if (!el) return;
    const top = el === document.body ? 0 : el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
  }

  function setupAnchors() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      const href = a.getAttribute('href');
      if (href.startsWith('#/')) return; // روابط المشاريع
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      const target = href === '#top' ? document.body : $(href);
      if (!target) return;
      e.preventDefault();
      if (menuOpen) closeMenu(false);
      scrollToTarget(target);
      // نقل التركيز إلى القسم لمستخدمي لوحة المفاتيح
      if (target !== document.body) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
    $$('[data-scroll-top]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToTarget(document.body);
        $('.brand').focus({ preventScroll: true });
      })
    );
  }

  /* ---------------- قائمة الجوال ---------------- */
  let menuOpen = false;
  const menu = $('[data-menu]');
  const toggle = $('[data-menu-toggle]');

  function openMenu() {
    menuOpen = true;
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    $('.menu-toggle__label').textContent = 'إغلاق';
    root.classList.add('menu-open', 'is-locked');
    setInert(true, [menu, $('[data-header]')]);
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
    setTimeout(() => $('[data-menu-link]', menu)?.focus(), 250);
  }
  function closeMenu(restoreFocus = true) {
    if (!menuOpen) return;
    menuOpen = false;
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    $('.menu-toggle__label').textContent = 'القائمة';
    root.classList.remove('menu-open', 'is-locked');
    setInert(false);
    const done = () => { if (!menuOpen) menu.hidden = true; };
    if (reduced) done();
    else setTimeout(done, 700);
    if (restoreFocus) toggle.focus();
  }
  function setupMenu() {
    toggle.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
    window.addEventListener('resize', () => { if (menuOpen && window.innerWidth > 860) closeMenu(false); });
  }

  // إخفاء بقية الصفحة عن التركيز أثناء فتح الطبقات
  const inertables = () => [$('[data-header]'), $('#main'), $('.site-footer'), $('.skip-link'), $('[data-menu]'), $('[data-detail]')];
  function setInert(on, except = []) {
    inertables().forEach((el) => {
      if (!el) return;
      if (on && !except.includes(el)) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    });
  }

  /* ---------------- تفاصيل المشروع ---------------- */
  const detail = $('[data-detail]');
  const detailBody = $('[data-detail-body]');
  const detailScroll = $('[data-detail-scroll]');
  const NONCE = Math.random().toString(36).slice(2);
  let currentId = null;
  let targetId = null; // الحالة المطلوبة (تسبق انتهاء الانتقال)
  let returnFocus = null;
  const supportsVT = typeof document.startViewTransition === 'function';

  const findProject = (id) => projects.findIndex((p) => p.id === id);

  function galleryMarkup(images, key) {
    const imgs = (images || []).filter((im) => im && filled(im.src));
    if (!imgs.length) return '';
    const LIMIT = 5;
    return `
      <section class="d-section" data-enter style="--d:.25s">
        <h3 class="d-section__title">معرض الصور</h3>
        <div class="d-gallery" data-gallery="${esc(key)}">
          ${imgs
            .map(
              (im, i) => `<button type="button" class="d-gallery__item${i >= LIMIT ? ' is-extra' : ''}" data-gallery-open="${esc(key)}" data-index="${i}" aria-label="تكبير الصورة ${toAr(i + 1)} من ${toAr(imgs.length)}${im.alt ? `: ${esc(im.alt)}` : ''}"><img src="${esc(im.src)}" alt="${esc(im.alt || '')}" loading="lazy" decoding="async"></button>`
            )
            .join('')}
        </div>
        ${imgs.length > LIMIT ? `<button type="button" class="btn btn--line btn--small d-gallery-more" data-gallery-more="${esc(key)}" aria-expanded="false">عرض كل الصور (${toAr(imgs.length)})</button>` : ''}
      </section>`;
  }

  let galleries = {};
  function detailMarkup(p, idx) {
    galleries = { main: (p.images || []).filter((im) => im && filled(im.src)) };
    const next = projects[(idx + 1) % projects.length];
    const platforms = (p.platforms || []).length
      ? `<section class="d-section" data-enter style="--d:.2s">
          <h3 class="d-section__title">المنصات</h3>
          <ul class="d-platforms">
            ${p.platforms
              .map((pl, k) => {
                const imgs = (pl.images || []).filter((im) => im && filled(im.src));
                if (imgs.length) galleries[`pl-${pl.id}`] = imgs;
                return `
                <li class="d-platform">
                  <div class="d-platform__cover">${coverMarkup(pl, ART.platform(k, p.tone))}</div>
                  <span class="d-platform__index">${pad(k + 1)}</span>
                  <h4 class="d-platform__title">${bidi(pl.title)}</h4>
                  ${filled(pl.summary) ? `<p class="d-platform__summary">${bidi(pl.summary)}</p>` : ''}
                  ${filled(pl.tech) ? `<p class="d-platform__tech">${bidi(pl.tech)}</p>` : ''}
                  ${imgs.length || filled(pl.previewUrl)
                    ? `<div class="d-platform__actions">
                        ${imgs.length ? `<button type="button" class="btn btn--line btn--small" data-gallery-open="pl-${esc(pl.id)}" data-index="0">${ICONS.images}<span>الصور (${toAr(imgs.length)})</span></button>` : ''}
                        ${filled(pl.previewUrl) ? `<a class="btn btn--solid btn--small" href="${esc(pl.previewUrl)}" target="_blank" rel="noopener"><span>معاينة</span>${ICONS.external}</a>` : ''}
                      </div>`
                    : ''}
                </li>`;
              })
              .join('')}
          </ul>
        </section>`
      : '';

    const links = linksOf(p);
    const tasks = (p.tasks || []).filter(filled);
    const steps = (p.steps || []).filter((s) => s && (filled(s.title) || filled(s.text)));
    const problems = (p.problems || []).filter((s) => s && (filled(s.title) || filled(s.text)));
    const features = (p.features || []).filter((s) => s && (filled(s.title) || filled(s.text)));
    const facts = (p.facts || []).filter((f) => f && filled(f.label) && filled(f.value));
    const stack = (p.stack || []).filter((r) => r && filled(r.label) && filled(r.value));
    // القيم المفصولة بـ « · » تظهر شارات، والجمل تظهر نصًا
    const stackValue = (v) =>
      v.includes(' · ')
        ? `<ul class="d-stack__chips">${v.split(' · ').filter(filled).map((t) => `<li>${bidi(t.trim())}</li>`).join('')}</ul>`
        : `<p>${bidi(v)}</p>`;
    const stackBlock = stack.length
      ? `<section class="d-section" data-enter style="--d:.3s">
          <h3 class="d-section__title">التفاصيل التقنية</h3>
          ${filled(p.stackNote) ? `<p class="d-stack__note">${bidi(p.stackNote)}</p>` : ''}
          <dl class="d-stack">${stack.map((r) => `<div class="d-stack__row"><dt>${bidi(r.label)}</dt><dd>${stackValue(r.value)}</dd></div>`).join('')}</dl>
        </section>`
      : '';
    const services = (p.services || []).filter(filled);
    const servicesBlock = services.length
      ? `<section class="d-section" data-enter style="--d:.28s">
          <h3 class="d-section__title">الخدمات <span class="d-section__count">${toAr(services.length)}</span></h3>
          <ul class="d-services">${services.map((s, i) => `<li><span>${pad(i + 1)}</span>${bidi(s)}</li>`).join('')}</ul>
        </section>`
      : '';
    const problemsBlock = problems.length
      ? `<section class="d-section" data-enter style="--d:.24s">
          <h3 class="d-section__title">المشكلة</h3>
          <ul class="d-problems">
            ${problems
              .map(
                (s) => `<li class="d-problem">
                  ${filled(s.title) ? `<h4 class="d-problem__title">${bidi(s.title)}</h4>` : ''}
                  ${filled(s.text) ? `<p class="d-problem__text">${bidi(s.text)}</p>` : ''}
                </li>`
              )
              .join('')}
          </ul>
          ${filled(p.problemNote) ? `<p class="d-note">${bidi(p.problemNote)}</p>` : ''}
        </section>`
      : '';
    const featuresBlock = features.length
      ? `<section class="d-section" data-enter style="--d:.26s">
          <h3 class="d-section__title">المزايا</h3>
          <ul class="d-features">
            ${features
              .map(
                (s, i) => `<li class="d-feature">
                  <span class="d-feature__mark" aria-hidden="true">${ART.sparkle()}</span>
                  ${filled(s.title) ? `<h4 class="d-feature__title">${bidi(s.title)}</h4>` : ''}
                  ${filled(s.text) ? `<p class="d-feature__text">${bidi(s.text)}</p>` : ''}
                </li>`
              )
              .join('')}
          </ul>
        </section>`
      : '';
    const factsBlock = facts.length
      ? `<dl class="d-facts" data-enter style="--d:.16s">${facts.map((f) => `<div class="d-fact"><dt>${bidi(f.label)}</dt><dd>${bidi(f.value)}</dd></div>`).join('')}</dl>`
      : '';
    const side = tasks.length
      ? `<section data-enter style="--d:.22s">
          <h3 class="d-label">الأعمال المنفذة</h3>
          <ol class="d-tasks">${tasks.map((t, i) => `<li><span>${pad(i + 1)}</span><span>${bidi(t)}</span></li>`).join('')}</ol>
        </section>`
      : filled(p.idea)
      ? `<section data-enter style="--d:.22s">
          <h3 class="d-label">الفكرة</h3>
          <p class="d-summary">${bidi(p.idea)}</p>
        </section>`
      : '';
    const ideaRow = tasks.length && filled(p.idea)
      ? `<section class="d-section" data-enter style="--d:.24s"><h3 class="d-label">الفكرة</h3><p class="d-summary d-summary--wide">${bidi(p.idea)}</p></section>`
      : '';
    const stepsBlock = steps.length
      ? `<section class="d-section" data-enter style="--d:.26s">
          <h3 class="d-section__title">طريقة الفكرة</h3>
          <ol class="d-steps${steps.length > 4 ? ' d-steps--many' : ''}${steps.length > 6 ? ' d-steps--long' : ''}" style="--n:${steps.length}">
            ${steps
              .map(
                (s, i) => `<li class="d-step">
                  <span class="d-step__num">${pad(i + 1)}</span>
                  ${filled(s.title) ? `<h4 class="d-step__title">${bidi(s.title)}${filled(s.en) ? `<span class="d-step__en" lang="en" dir="ltr">${esc(s.en)}</span>` : ''}</h4>` : ''}
                  ${filled(s.text) ? `<p class="d-step__text">${bidi(s.text)}</p>` : ''}
                </li>`
              )
              .join('')}
          </ol>
        </section>`
      : '';

    return `
      <header class="d-head">
        <p class="d-eyebrow" data-enter style="--d:.05s"><b>${pad(idx + 1)}</b><span>${bidi(p.entity)}</span>${
          filled(p.award) ? `<span class="d-award">${p.medal ? ART.medal(p.medal) : ''}${esc(p.award)}</span>` : ''
        }</p>
        <h2 class="d-title" id="detail-title" tabindex="-1" data-enter style="--d:.1s">${bidi(p.title)}</h2>
        ${filled(p.subtitle) ? `<p class="d-subtitle" data-enter style="--d:.12s">${bidi(p.subtitle)}</p>` : ''}
        ${links.length
          ? `<div class="d-links" data-enter style="--d:.14s">${links
              .map((l, i) => `<a class="btn ${i ? 'btn--line' : 'btn--solid'} btn--small" href="${esc(l.url)}" target="_blank" rel="noopener"><span>${esc(l.label)}</span>${ICONS.external}<span class="visually-hidden"> (يفتح في نافذة جديدة)</span></a>`)
              .join('')}</div>`
          : ''}
        ${factsBlock}
      </header>
      <div class="d-cover-wrap"><div class="d-cover" data-detail-cover>${coverMarkup(p, ART.cover(p, 'meet'))}</div></div>
      <div class="d-grid${side ? '' : ' d-grid--single'}">
        <section data-enter style="--d:.15s">
          <h3 class="d-label">نبذة</h3>
          <p class="d-summary">${bidi(p.summary)}</p>
        </section>
        ${side}
      </div>
      ${ideaRow}
      ${problemsBlock}
      ${stepsBlock}
      ${featuresBlock}
      ${servicesBlock}
      ${stackBlock}
      ${platforms}
      ${galleryMarkup(p.images, 'main')}
      ${projects.length > 1
        ? `<a class="d-next" href="#/work/${esc(next.id)}" data-detail-goto="${esc(next.id)}">
            <span class="d-next__label">المشروع التالي</span>
            <span class="d-next__row"><span class="d-next__title">${bidi(next.title)}</span><svg class="d-next__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m0 0 6-6m-6 6 6 6"/></svg></span>
          </a>`
        : ''}`;
  }

  function fillDetail(id) {
    const idx = findProject(id);
    const p = projects[idx];
    currentId = id;
    detailBody.innerHTML = detailMarkup(p, idx);
    $('[data-detail-counter]').textContent = `${pad(idx + 1)} / ${pad(projects.length)}`;
    const single = projects.length < 2;
    $('[data-detail-prev]').disabled = single;
    $('[data-detail-next]').disabled = single;
    detailScroll.scrollTop = 0;
    document.title = `${p.title} — ${p.entity} | ${fullName}`;
  }

  function cardCover(id) {
    const card = $(`[data-card="${CSS.escape(id)}"]`);
    return card ? $('[data-card-cover]', card) : null;
  }

  function enterContent() {
    if (reduced) return;
    detail.classList.add('is-entering');
    // إطاران لضمان تطبيق الحالة الابتدائية قبل الانتقال
    requestAnimationFrame(() => requestAnimationFrame(() => detail.classList.remove('is-entering')));
  }

  function openDetail(id, { animate = true } = {}) {
    if (findProject(id) < 0) return false;
    targetId = id;
    if (!detail.hidden) {
      if (currentId !== id) swapDetail(id);
      return true;
    }
    returnFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : $(`[data-card="${CSS.escape(id)}"] .card__link`);
    if (menuOpen) closeMenu(false);
    const source = cardCover(id);
    const sourceVisible = source && (() => { const r = source.getBoundingClientRect(); return r.bottom > 0 && r.top < state.vh; })();

    const show = () => {
      fillDetail(id);
      detail.hidden = false;
      detailScroll.scrollTop = 0;
      root.classList.add('is-locked');
      setInert(true, [detail]);
    };

    if (animate && !reduced && supportsVT && sourceVisible) {
      source.style.viewTransitionName = 'project-cover';
      const vt = document.startViewTransition(() => {
        source.style.viewTransitionName = '';
        show();
        $('[data-detail-cover]').style.viewTransitionName = 'project-cover';
        detail.classList.add('is-entering');
      });
      vt.ready.then(() => requestAnimationFrame(() => detail.classList.remove('is-entering'))).catch(() => detail.classList.remove('is-entering'));
      vt.finished.finally(() => {
        const c = $('[data-detail-cover]');
        if (c) c.style.viewTransitionName = '';
        $('#detail-title')?.focus({ preventScroll: true });
      });
    } else {
      show();
      if (animate && !reduced) {
        detail.classList.add('is-fallback-in');
        detail.addEventListener('animationend', () => detail.classList.remove('is-fallback-in'), { once: true });
        enterContent();
      }
      $('#detail-title')?.focus({ preventScroll: true });
    }
    return true;
  }

  function swapDetail(id) {
    const run = () => {
      fillDetail(id);
      $('[data-detail-cover]').style.viewTransitionName = 'project-cover';
    };
    if (!reduced && supportsVT) {
      const cur = $('[data-detail-cover]');
      if (cur) cur.style.viewTransitionName = 'project-cover';
      const vt = document.startViewTransition(() => {
        run();
        detail.classList.add('is-entering');
      });
      vt.ready.then(() => requestAnimationFrame(() => detail.classList.remove('is-entering'))).catch(() => {});
      vt.finished.finally(() => {
        const c = $('[data-detail-cover]');
        if (c) c.style.viewTransitionName = '';
        $('#detail-title')?.focus({ preventScroll: true });
      });
    } else {
      fillDetail(id);
      enterContent();
      $('#detail-title')?.focus({ preventScroll: true });
    }
  }

  function closeDetail({ animate = true } = {}) {
    if (detail.hidden || targetId === null) return;
    targetId = null;
    const id = currentId;
    const card = $(`[data-card="${CSS.escape(id)}"]`);
    // إظهار بطاقة المشروع خلف الطبقة قبل الإغلاق
    if (card) {
      const r = card.getBoundingClientRect();
      if (r.bottom < state.vh * 0.15 || r.top > state.vh * 0.85) {
        window.scrollTo({ top: r.top + window.scrollY - Math.max(0, (state.vh - Math.min(r.height, state.vh)) / 2), behavior: 'auto' });
      }
    }
    const target = card ? $('[data-card-cover]', card) : null;
    // يعود التركيز إلى الرابط الذي فتح المشروع، وإلا إلى رابط بطاقته
    const validReturn = returnFocus && document.contains(returnFocus) && !detail.contains(returnFocus) && returnFocus.matches('a[href], button');
    const focusBack = validReturn ? returnFocus : card && $('.card__link', card);

    const hide = () => {
      detail.hidden = true;
      detailBody.innerHTML = '';
      root.classList.remove('is-locked');
      setInert(false);
      currentId = null;
      document.title = baseTitle;
      // التأكد من ظهور البطاقة بعد الإغلاق
      if (card) card.classList.add('is-in');
    };

    if (animate && !reduced && supportsVT && target) {
      const from = $('[data-detail-cover]');
      if (from) from.style.viewTransitionName = 'project-cover';
      const vt = document.startViewTransition(() => {
        if (from) from.style.viewTransitionName = '';
        hide();
        target.style.viewTransitionName = 'project-cover';
      });
      vt.finished.finally(() => {
        target.style.viewTransitionName = '';
        focusBack?.focus({ preventScroll: true });
      });
    } else if (animate && !reduced) {
      detail.classList.add('is-fallback-out');
      detail.addEventListener(
        'animationend',
        () => {
          detail.classList.remove('is-fallback-out');
          hide();
          focusBack?.focus({ preventScroll: true });
        },
        { once: true }
      );
    } else {
      hide();
      focusBack?.focus({ preventScroll: true });
    }
  }

  function routeFromHash() {
    const m = location.hash.match(/^#\/work\/([\w-]+)/);
    return m ? decodeURIComponent(m[1]) : null;
  }

  function goToProject(id, { replace = false } = {}) {
    const url = `#/work/${id}`;
    if (replace) history.replaceState({ work: id, nonce: NONCE }, '', url);
    else history.pushState({ work: id, nonce: NONCE }, '', url);
    openDetail(id);
  }

  function requestClose() {
    if (history.state && history.state.nonce === NONCE && history.state.work) {
      history.back(); // يعالجه popstate
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      closeDetail();
    }
  }

  function stepProject(dir) {
    if (!currentId || projects.length < 2) return;
    const idx = findProject(currentId);
    const next = projects[(idx + dir + projects.length) % projects.length];
    goToProject(next.id, { replace: true });
  }

  function setupRouter() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#/work/"]');
      if (!a) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      const id = a.getAttribute('href').slice('#/work/'.length);
      if (a.hasAttribute('data-detail-goto')) goToProject(id, { replace: true });
      else goToProject(id);
    });
    // popstate و hashchange قد يُطلقان معًا عند الرجوع؛ syncRoute يتجاهل التكرار
    const syncRoute = () => {
      const id = routeFromHash();
      const valid = id && findProject(id) > -1 ? id : null;
      if (valid === targetId) return;
      if (valid) openDetail(valid);
      else closeDetail();
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    $('[data-detail-close]').addEventListener('click', requestClose);
    $('[data-detail-prev]').addEventListener('click', () => stepProject(-1));
    $('[data-detail-next]').addEventListener('click', () => stepProject(1));

    detailBody.addEventListener('click', (e) => {
      const open = e.target.closest('[data-gallery-open]');
      if (open) {
        const imgs = galleries[open.dataset.galleryOpen] || [];
        openLightbox(imgs, Number(open.dataset.index) || 0, open);
        return;
      }
      const more = e.target.closest('[data-gallery-more]');
      if (more) {
        const g = $(`[data-gallery="${CSS.escape(more.dataset.galleryMore)}"]`, detailBody);
        const expanded = g.classList.toggle('is-expanded');
        more.setAttribute('aria-expanded', String(expanded));
        const total = $$('.d-gallery__item', g).length;
        more.textContent = expanded ? 'عرض صور أقل' : `عرض كل الصور (${toAr(total)})`;
      }
    });

    const initial = routeFromHash();
    if (initial && findProject(initial) > -1) {
      history.replaceState(null, '', location.href);
      openDetail(initial, { animate: false });
    }
  }

  /* ---------------- عارض الصور ---------------- */
  const lb = $('[data-lightbox]');
  const lbImg = $('[data-lightbox-img]');
  let lbList = [];
  let lbIndex = 0;
  let lbReturn = null;

  function showLightboxImage() {
    const im = lbList[lbIndex];
    lbImg.src = im.src;
    lbImg.alt = im.alt || '';
    lbImg.style.animation = 'none';
    void lbImg.offsetWidth;
    lbImg.style.animation = '';
    const cap = $('[data-lightbox-caption]');
    cap.textContent = im.caption || im.alt || '';
    cap.hidden = !cap.textContent;
    $('[data-lightbox-counter]').textContent = `${toAr(lbIndex + 1)} / ${toAr(lbList.length)}`;
    const many = lbList.length > 1;
    $('[data-lightbox-prev]').disabled = !many;
    $('[data-lightbox-next]').disabled = !many;
  }

  function openLightbox(list, index, from) {
    if (!list.length) return;
    lbList = list;
    lbIndex = index;
    lbReturn = from;
    showLightboxImage();
    lb.hidden = false;
    detail.setAttribute('inert', '');
    $('[data-lightbox-close]').focus();
  }
  function closeLightbox() {
    lb.hidden = true;
    lbImg.removeAttribute('src');
    detail.removeAttribute('inert');
    lbReturn?.focus();
  }
  function stepLightbox(dir) {
    if (lbList.length < 2) return;
    lbIndex = (lbIndex + dir + lbList.length) % lbList.length;
    showLightboxImage();
  }
  function setupLightbox() {
    $('[data-lightbox-close]').addEventListener('click', closeLightbox);
    $('[data-lightbox-prev]').addEventListener('click', () => stepLightbox(-1));
    $('[data-lightbox-next]').addEventListener('click', () => stepLightbox(1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lightbox__figure')) closeLightbox(); });
    // السحب على الشاشات اللمسية (اتجاه RTL: السحب لليمين = التالي)
    let sx = null, sy = null;
    lb.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
    lb.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) stepLightbox(dx > 0 ? 1 : -1);
    });
  }

  /* ---------------- لوحة المفاتيح ---------------- */
  function setupKeys() {
    document.addEventListener('keydown', (e) => {
      if (!lb.hidden) {
        if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
        else if (e.key === 'ArrowLeft') stepLightbox(1);
        else if (e.key === 'ArrowRight') stepLightbox(-1);
        else if (e.key === 'Tab') trapFocus(e, lb);
        return;
      }
      if (!detail.hidden) {
        if (e.key === 'Escape') { e.preventDefault(); requestClose(); }
        return;
      }
      if (menuOpen && e.key === 'Escape') closeMenu();
    });
  }
  function trapFocus(e, container) {
    const f = $$('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])', container).filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------------- مؤشر المرور على المشاريع ---------------- */
  function setupCursor() {
    const tag = $('[data-cursor]');
    if (!tag || !finePointer.matches) return;
    let x = -200, y = -200, tx = -200, ty = -200, s = 0, ts = 0, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      s += (ts - s) * 0.2;
      tag.style.setProperty('--cx', `${x.toFixed(1)}px`);
      tag.style.setProperty('--cy', `${y.toFixed(1)}px`);
      tag.style.setProperty('--cs', s.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(ts - s) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    document.addEventListener(
      'pointermove',
      (e) => {
        if (reduced || e.pointerType !== 'mouse') return;
        tx = e.clientX;
        ty = e.clientY;
        const over = e.target.closest('.card') && !e.target.closest('.card__ext');
        ts = over && detail.hidden ? 1 : 0;
        if (s < 0.02 && ts === 1) { x = tx; y = ty; }
        kick();
      },
      { passive: true }
    );
    document.addEventListener('pointerleave', () => { ts = 0; kick(); });
    window.addEventListener('blur', () => { ts = 0; kick(); });
  }

  /* ---------------- التشغيل ---------------- */
  function init() {
    renderHeader();
    renderHero();
    renderWorks();
    renderResearch();
    numberMenu();
    renderAbout();
    renderContact();
    renderFooter();
    prepareHeroReveals();
    measure();
    update();

    setupAnchors();
    setupMenu();
    setupRouter();
    setupLightbox();
    setupKeys();
    setupPointerParallax();
    setupCursor();

    window.addEventListener('scroll', onScroll, { passive: true });
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { measure(); update(); }, 120);
    });
    if (document.fonts) document.fonts.ready.then(() => { measure(); update(); });

    runLoader().then(() => {
      playHeroIntro();
      setupReveals();
    });
  }

  init();
})();
