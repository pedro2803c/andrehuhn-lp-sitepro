/* ANDRÉ HUHN — interações da home (v2) */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  const tween = (el, to, fmt = (v) => Math.round(v), dur = 700) => {
    const from = parseFloat(el.dataset.v || 0);
    el.dataset.v = to;
    if (reduce) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* 1. Header: transparente no topo, sólido no scroll, some ao descer e volta ao subir */
  const header = $('.v-header');
  let lastY = scrollY;
  const onHeader = () => {
    const y = scrollY;
    header.classList.toggle('is-solid', y > 40);
    const menuOpen = $('#mobile-nav')?.style.display === 'flex';
    header.classList.toggle('is-hidden', !menuOpen && y > 600 && y > lastY + 4);
    if (y < lastY - 4 || y < 600) header.classList.remove('is-hidden');
    lastY = y;
  };
  if (header) { addEventListener('scroll', onHeader, { passive: true }); onHeader(); }

  const burger = $('#menu-toggle');
  if (burger) {
    burger.addEventListener('click', () => {
      requestAnimationFrame(() => {
        const open = $('#mobile-nav').style.display === 'flex';
        burger.setAttribute('aria-expanded', open);
        header.classList.toggle('is-solid', open || scrollY > 40);
      });
    });
    $$('#mobile-nav a').forEach((a) => a.addEventListener('click', () => burger.setAttribute('aria-expanded', 'false')));
  }

  /* Link ativo na navegação */
  const navLinks = $$('.v-nav a');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { navLinks.forEach((a) => a.classList.remove('is-active')); map.get(e.target.id)?.classList.add('is-active'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* 2. Reveal no scroll */
  const rv = $$('.v-index, .v-h2, .v-head-row .v-sub, .v-num, .v-aud-row, .v-pain, .v-portrait, .v-timeline li, .v-channels article, .px-roi, .v-videos figure');
  if (!reduce && 'IntersectionObserver' in window) {
    rv.forEach((el) => el.classList.add('v-rv'));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const sibs = Array.from(e.target.parentElement.children).filter((c) => c.classList.contains('v-rv'));
      e.target.style.transitionDelay = `${Math.min(sibs.indexOf(e.target), 6) * 60}ms`;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    rv.forEach((el) => io.observe(el));
  }

  /* 3. Contadores quando entram na tela */
  const counters = $$('[data-px-count]');
  const runCount = (el) => tween(el, +el.dataset.pxCount, (v) => Math.round(v).toLocaleString('pt-BR'), 1600);
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } }), { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  } else counters.forEach(runCount);

  /* 4. Growth Score */
  const sliders = $$('.px-sliders input');
  if (sliders.length) {
    const score = $('#px-score'), pot = $('#px-pot'), stage = $('#px-stage'), gauge = $('#px-gauge-fg');
    const tiers = [[0, 'Em risco', '#FF5468'], [35, 'Estruturando', '#FFB020'], [60, 'Em escala', '#33C5FF'], [80, 'Líder de mercado', '#2BD17E']];
    const update = () => {
      let s = 0;
      sliders.forEach((i) => { i.style.setProperty('--v', i.value + '%'); i.previousElementSibling.textContent = i.value; s += i.value * i.dataset.w; });
      s = Math.round(s);
      const t = tiers.reduce((acc, cur, idx) => (s >= cur[0] ? idx : acc), 0);
      tween(score, s);
      tween(pot, Math.round((100 - s) * 3.2), (v) => `+${Math.round(v)}%`);
      stage.textContent = tiers[t][1];
      stage.dataset.tier = t;
      gauge.style.strokeDashoffset = 100 - s;
      gauge.style.stroke = tiers[t][2];
    };
    sliders.forEach((i) => i.addEventListener('input', update));
    update();
  }

  /* 5. Gargalos selecionáveis */
  const pains = $$('.v-pain');
  if (pains.length) {
    const lvl = $('#px-pain-level'), fill = $('#px-pain-fill'), n = $('#px-pain-n'), cta = $('#v-pain-cta');
    const msgs = [
      [0, 'Selecione os desafios', '', '#2BD17E'],
      [1, 'Baixo risco: ajustes pontuais', '#0B1424', '#2BD17E'],
      [3, 'Atenção: gargalos travando vendas', '#B26B00', '#FFB020'],
      [6, 'Crítico: receita indo para a concorrência', '#D62839', '#FF5468'],
    ];
    const render = () => {
      const k = pains.filter((p) => p.getAttribute('aria-pressed') === 'true').length;
      const m = msgs.reduce((a, c) => (k >= c[0] ? c : a), msgs[0]);
      n.textContent = k;
      lvl.textContent = m[1];
      lvl.style.color = m[2];
      fill.style.width = (k / pains.length) * 100 + '%';
      fill.style.background = m[3];
      cta.classList.toggle('on', k > 0);
    };
    pains.forEach((p) => {
      const toggle = () => { p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') !== 'true'); render(); };
      p.addEventListener('click', toggle);
      p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
    render();
  }

  /* 6. Método: trilha acompanha o scroll */
  const steps = $$('.px-steps .step-card'), track = $('#px-track-fill');
  if (steps.length && track) {
    const sec = steps[0].closest('section');
    const onStep = () => {
      const r = sec.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * 0.7 - r.top) / (r.height * 0.75)));
      track.style.width = p * 100 + '%';
      steps.forEach((s, i) => s.classList.toggle('is-on', reduce || p >= (i + 0.35) / steps.length));
    };
    addEventListener('scroll', onStep, { passive: true });
    onStep();
  }

  /* 7. Simulador de receita */
  const L = $('#roi-leads'), C = $('#roi-conv'), T = $('#roi-ticket');
  if (L && C && T) {
    const now = $('#roi-now'), nw = $('#roi-new'), gap = $('#roi-gap'), bN = $('#roi-bar-now'), bW = $('#roi-bar-new');
    const calc = () => {
      const l = Math.max(0, +L.value || 0), c = Math.max(0, Math.min(100, +C.value || 0)) / 100, t = Math.max(0, +T.value || 0);
      const a = l * c * t, b = l * 1.4 * Math.min(1, c * 1.5) * t;
      tween(now, a, brl); tween(nw, b, brl); tween(gap, b - a, (v) => '+' + brl(v));
      bW.style.width = b ? '100%' : '0';
      bN.style.width = b ? (a / b) * 100 + '%' : '0';
    };
    [L, C, T].forEach((i) => i.addEventListener('input', calc));
    calc();
  }

  /* 8. Botões magnéticos */
  if (fine && !reduce) {
    $$('.px-magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.12}px, ${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* 9. Acordeão "Para quem": um aberto por vez */
  $$('.v-aud-row').forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) $$('.v-aud-row').forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* 10. Abertura + título digitado */
  const type = async (el, speed) => {
    const t = el.dataset.t;
    if (reduce) { el.textContent = t; return; }
    for (let i = 1; i <= t.length; i++) { el.textContent = t.slice(0, i); await wait(speed + Math.random() * speed * 0.6); }
  };
  const intro = async () => {
    const box = $('#px-intro');
    if (!box || document.documentElement.classList.contains('px-no-intro')) return;
    document.documentElement.style.overflow = 'hidden';
    await wait(600);
    await type($('.px-intro-name', box), 60);
    await wait(400);
    box.classList.add('out');
    document.documentElement.style.overflow = '';
    try { sessionStorage.setItem('pxIntro', '1'); } catch (e) { /* sem storage */ }
    await wait(450);
    setTimeout(() => box.remove(), 700);
  };
  const headline = async () => {
    const h = $('.px-type');
    if (!h) return;
    const parts = $$('.px-t', h), you = $('.px-you', h), ptr = $('.px-pointer', h), caret = $('.px-caret', h);
    if (reduce) { parts.forEach((p) => (p.textContent = p.dataset.t)); you.classList.add('sel'); caret.remove(); return; }
    await type(parts[0], 30);
    await type(parts[1], 85);
    await type(parts[2], 30);
    await wait(250);
    ptr.classList.add('in');
    await wait(1000);
    ptr.classList.add('click');
    you.classList.add('sel');
    await wait(160);
    ptr.classList.remove('click');
    await wait(2200);
    caret.style.display = 'none';
    ptr.style.opacity = '0';
  };
  (async () => { await intro(); await headline(); })();
})();
