/* أغلفة تجريدية مؤقتة تُولَّد برمجيًا عند غياب صور المشاريع.
   ليست صورًا للمشاريع ولا تحاكي شاشاتها؛ تُستبدل تلقائيًا عند إضافة cover في ملف المحتوى. */
(function () {
  const C = {
    ink: '#14201B',
    forest: '#0F3B2F',
    paper: '#F3EFE6',
    saffron: '#F2B544',
    clay: '#E0623A',
    mint: '#BFE3CF',
    sky: '#A9CBE6',
  };

  const TONES = {
    saffron: { bg: C.saffron, a: C.ink, b: C.paper, c: C.clay },
    mint: { bg: C.mint, a: C.forest, b: C.paper, c: C.saffron },
    clay: { bg: C.clay, a: C.paper, b: C.ink, c: C.saffron },
    sky: { bg: C.sky, a: C.ink, b: C.paper, c: C.saffron },
    forest: { bg: C.forest, a: C.saffron, b: C.mint, c: C.paper },
    paper: { bg: C.paper, a: C.forest, b: C.saffron, c: C.clay },
    ink: { bg: C.ink, a: C.saffron, b: C.paper, c: C.clay },
  };

  /** نجمة رباعية لامعة */
  function sparklePath(cx, cy, r) {
    const k = r * 0.16;
    return `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
  }

  /** قوس: مستطيل بقمة نصف دائرية */
  function archPath(x, y, w, h) {
    const r = w / 2;
    return `M${x} ${y + h}V${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h}Z`;
  }

  /** دائرة متموجة (للملصقات) */
  function wavyPath(cx, cy, R, amp, n) {
    let d = '';
    const steps = 180;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const r = R + amp * Math.cos(n * t);
      const x = cx + r * Math.cos(t);
      const y = cy + r * Math.sin(t);
      d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
    }
    return d + 'Z';
  }

  const svg = (body, bg, label, fit = 'slice') =>
    `<svg class="art" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid ${fit}" style="background:${bg}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label || 'غلاف تجريدي'}"><rect width="600" height="600" fill="${bg}"/>${body}</svg>`;

  /* ---------- الأشكال ---------- */

  // سلسلة إجراءات واعتمادات + لمعة الذكاء الاصطناعي
  function flow(t) {
    const bars = [
      { x: 230, y: 150, w: 250, fill: t.a },
      { x: 300, y: 240, w: 180, fill: t.b },
      { x: 190, y: 330, w: 290, fill: t.a },
      { x: 330, y: 420, w: 150, fill: t.c },
    ];
    const nodes = bars
      .map((b, i) => `<circle cx="150" cy="${b.y + 32}" r="${i === 3 ? 16 : 12}" fill="${i === 3 ? t.c : t.a}"/>`)
      .join('');
    const rects = bars
      .map((b, i) => `<rect class="art-bar art-bar--${i}" x="${b.x}" y="${b.y}" width="${b.w}" height="64" rx="32" fill="${b.fill}"/>`)
      .join('');
    return `
      <g class="art-drift">
        <path d="M150 182V452" stroke="${t.a}" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" fill="none"/>
        ${nodes}${rects}
      </g>
      <g class="art-spin" style="transform-origin:150px 108px"><path d="${sparklePath(150, 108, 46)}" fill="${t.b}"/></g>
      <path class="art-pop" d="${sparklePath(470, 520, 18)}" fill="${t.a}"/>`;
  }

  // أربع منصات ضمن جهة واحدة
  const QUAD_MOTIFS = [
    // الإدارة: شبكة نقاط
    (x, y, col) => {
      let s = '';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += `<circle cx="${x - 36 + c * 36}" cy="${y - 36 + r * 36}" r="9" fill="${col}"/>`;
      return s;
    },
    // التطوع: دائرتان متداخلتان
    (x, y, col) =>
      `<circle cx="${x - 22}" cy="${y}" r="40" fill="none" stroke="${col}" stroke-width="12"/><circle cx="${x + 22}" cy="${y}" r="40" fill="none" stroke="${col}" stroke-width="12"/>`,
    // الموقع: خطوط
    (x, y, col) =>
      `<rect x="${x - 50}" y="${y - 40}" width="100" height="16" rx="8" fill="${col}"/><rect x="${x - 50}" y="${y - 8}" width="72" height="16" rx="8" fill="${col}"/><rect x="${x - 50}" y="${y + 24}" width="86" height="16" rx="8" fill="${col}"/>`,
    // تسجيل المرضى: علامة زائد
    (x, y, col) =>
      `<rect x="${x - 14}" y="${y - 48}" width="28" height="96" rx="14" fill="${col}"/><rect x="${x - 48}" y="${y - 14}" width="96" height="28" rx="14" fill="${col}"/>`,
  ];

  function quad(t) {
    const cells = [
      { x: 70, y: 60, fill: t.a, motif: t.b },
      { x: 320, y: 60, fill: t.b, motif: t.a },
      { x: 70, y: 320, fill: t.b, motif: t.a },
      { x: 320, y: 320, fill: t.c, motif: t.a },
    ];
    return cells
      .map((c, i) => {
        const w = 210, h = 220;
        return `<g class="art-cell art-cell--${i}"><path d="${archPath(c.x, c.y, w, h)}" fill="${c.fill}"/>${QUAD_MOTIFS[i](c.x + w / 2, c.y + 135, c.motif)}</g>`;
      })
      .join('');
  }

  // واجهات أقواس متجاورة
  function arches(t) {
    const row = (y, offset, fills) =>
      fills
        .map((f, i) => `<path class="art-arch art-arch--${i}" d="${archPath(offset + i * 160, y, 130, 190)}" fill="${f}"/>`)
        .join('');
    return `
      <g class="art-drift">${row(70, 60, [t.a, t.b, t.a])}</g>
      <g class="art-drift-rev">${row(310, 140, [t.c, t.a, t.b])}</g>
      <circle cx="${140 + 65}" cy="${310 + 120}" r="26" fill="${t.a}"/>
      <path class="art-pop" d="${sparklePath(520, 520, 22)}" fill="${t.a}"/>`;
  }

  // مدارات واتصال
  function orbit(t) {
    return `
      <g fill="none" stroke="${t.a}" stroke-width="3">
        <circle cx="300" cy="300" r="90"/><circle cx="300" cy="300" r="160" stroke-dasharray="4 10"/><circle cx="300" cy="300" r="230"/>
      </g>
      <circle cx="300" cy="300" r="54" fill="${t.a}"/>
      <g class="art-orbit" style="transform-origin:300px 300px">
        <circle cx="300" cy="70" r="26" fill="${t.c}"/>
        <circle cx="460" cy="300" r="18" fill="${t.b}"/>
      </g>
      <g class="art-orbit-rev" style="transform-origin:300px 300px">
        <circle cx="187" cy="187" r="14" fill="${t.b}"/>
        <circle cx="300" cy="530" r="20" fill="${t.a}"/>
      </g>
      <rect x="120" y="278" width="120" height="44" rx="22" fill="${t.b}"/>`;
  }

  // محادثة: فقاعتان متقابلتان ولمعة
  function dialog(t) {
    const bubble = (x, y, w, h, tailLeft, fill) => {
      const r = h / 2;
      const tail = tailLeft
        ? `M${x + 34} ${y + h - 6}L${x + 6} ${y + h + 40}L${x + 84} ${y + h - 6}Z`
        : `M${x + w - 34} ${y + h - 6}L${x + w - 6} ${y + h + 40}L${x + w - 84} ${y + h - 6}Z`;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/><path d="${tail}" fill="${fill}"/>`;
    };
    const lines = (x, y, ws, col) => ws.map((w, i) => `<rect x="${x}" y="${y + i * 30}" width="${w}" height="14" rx="7" fill="${col}"/>`).join('');
    return `
      <g class="art-drift">
        ${bubble(70, 96, 330, 150, true, t.a)}
        ${lines(118, 140, [220, 150], t.bg)}
      </g>
      <g class="art-drift-rev">
        ${bubble(200, 322, 330, 150, false, t.b)}
        ${lines(250, 366, [170, 230], t.a)}
      </g>
      <g class="art-spin" style="transform-origin:470px 150px"><path d="${sparklePath(470, 150, 44)}" fill="${t.c}"/></g>
      <path class="art-pop" d="${sparklePath(110, 500, 20)}" fill="${t.a}"/>`;
  }

  // حلقة من ست مراحل حول مركز
  function loop(t) {
    const n = 6, R = 190, cx = 300, cy = 300;
    let dots = '';
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const x = (cx + R * Math.cos(a)).toFixed(1);
      const y = (cy + R * Math.sin(a)).toFixed(1);
      const fill = i === 2 ? t.c : i % 2 ? t.b : t.a;
      dots += `<circle cx="${x}" cy="${y}" r="${i === 2 ? 38 : 30}" fill="${fill}"/>`;
    }
    return `
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.a}" stroke-width="4" stroke-dasharray="3 14" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="96" fill="${t.a}"/>
      <path d="${sparklePath(cx, cy, 44)}" fill="${t.bg}"/>
      <g class="art-orbit" style="transform-origin:${cx}px ${cy}px">${dots}</g>`;
  }

  // موجة صوت ولمسة: خدمات بالصوت واللمس
  function wave(t) {
    const hs = [70, 130, 210, 290, 200, 330, 250, 160, 230, 120, 70];
    const w = 30, gap = 14;
    const x0 = (600 - (hs.length * w + (hs.length - 1) * gap)) / 2;
    const bars = hs
      .map((h, i) => `<rect class="art-wave art-wave--${i % 2 ? 'odd' : 'even'}" x="${x0 + i * (w + gap)}" y="${270 - h / 2}" width="${w}" height="${h}" rx="${w / 2}" fill="${i === 5 ? t.c : t.a}"/>`)
      .join('');
    return `
      ${bars}
      <g class="art-pop" style="transform-origin:470px 480px">
        <circle cx="470" cy="480" r="78" fill="none" stroke="${t.a}" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round"/>
        <circle cx="470" cy="480" r="46" fill="${t.b}"/>
        <circle cx="470" cy="480" r="16" fill="${t.a}"/>
      </g>
      <g class="art-spin" style="transform-origin:120px 490px"><path d="${sparklePath(120, 490, 34)}" fill="${t.a}"/></g>`;
  }

  // غلاف الواجهة الرئيسية
  function hero() {
    const t = TONES.forest;
    let rings = '';
    const cols = [t.a, t.b, t.c, t.a, t.b];
    for (let i = 0; i < 5; i++) {
      const w = 520 - i * 96;
      rings += `<path class="art-ring art-ring--${i}" d="${archPath(300 - w / 2, 120 + i * 62, w, 720)}" fill="${cols[i]}"/>`;
    }
    return `<svg class="art" viewBox="0 0 600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="600" height="900" fill="${t.bg}"/>${rings}<path class="art-spin" style="transform-origin:300px 560px" d="${sparklePath(300, 560, 54)}" fill="${C.forest}"/></svg>`;
  }

  const ARTS = { flow, quad, arches, orbit, dialog, loop, wave };

  window.ART = {
    colors: C,
    sparklePath,
    wavyPath,
    archPath,
    cover(project, fit) {
      const t = TONES[project.tone] || TONES.saffron;
      const fn = ARTS[project.art] || flow;
      return svg(fn(t), t.bg, `غلاف تجريدي لمشروع ${project.title}`, fit);
    },
    platform(index, toneName) {
      const t = TONES[toneName] || TONES.mint;
      const variants = [
        { bg: t.a, motif: t.b },
        { bg: t.b, motif: t.a },
        { bg: t.c, motif: t.a },
        { bg: t.a, motif: t.c },
      ];
      const v = variants[index % variants.length];
      const motif = QUAD_MOTIFS[index % QUAD_MOTIFS.length](300, 300, v.motif);
      return `<svg class="art" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="600" height="600" fill="${t.bg}"/><path d="${archPath(150, 110, 300, 420)}" fill="${v.bg}"/><g transform="translate(300 330) scale(1.5) translate(-300 -300)">${motif}</g></svg>`;
    },
    hero,
    sparkle(cls = '') {
      return `<svg class="sparkle ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="${sparklePath(50, 50, 48)}"/></svg>`;
    },
    medal(kind = 'silver') {
      const g = { gold: ['#F8E59A', '#C8961B'], silver: ['#F4F5F7', '#98A1AD'], bronze: ['#F2C7A0', '#A5612B'] }[kind] || ['#F4F5F7', '#98A1AD'];
      const id = `medal-${kind}-${Math.random().toString(36).slice(2, 7)}`;
      return `<svg class="medal" viewBox="0 0 120 160" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient></defs><path d="M92 0H68L50 64h24z" fill="${C.clay}"/><path d="M28 0h24l18 64H46z" fill="${C.saffron}"/><circle cx="60" cy="106" r="50" fill="url(#${id})"/><circle cx="60" cy="106" r="38" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"/><path d="${sparklePath(60, 106, 20)}" fill="${C.ink}" fill-opacity=".78"/></svg>`;
    },
    badge(text) {
      return `<svg class="badge__shape" viewBox="0 0 200 200" aria-hidden="true"><path d="${wavyPath(100, 100, 88, 7, 14)}"/></svg><span class="badge__text">${text}</span>`;
    },
  };
})();
