/* PREMIUM LAYER — interações e gamificação executiva */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  // Anima um número de "from" até "to"
  const tween = (el, to, fmt = (v) => Math.round(v), dur = 700) => {
    const from = parseFloat(el.dataset.v || 0);
    el.dataset.v = to;
    if (reduce) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // 1. Barra de progresso de leitura
  const bar = document.createElement('div');
  bar.className = 'px-progress';
  bar.innerHTML = '<i></i>';
  document.body.appendChild(bar);
  const fill = bar.firstChild;
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    fill.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. Hero: spotlight + contadores
  const hero = $('.px-hero');
  if (hero && fine && !reduce) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
      hero.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }
  $$('[data-px-count]').forEach((el) => tween(el, +el.dataset.pxCount, (v) => Math.round(v).toLocaleString('pt-BR'), 1600));

  // 3. Growth Score
  const sliders = $$('.px-sliders input');
  if (sliders.length) {
    const score = $('#px-score'), pot = $('#px-pot'), stage = $('#px-stage'), gauge = $('#px-gauge-fg');
    const tiers = [
      [0, 'Em risco', '#FF5468'],
      [35, 'Estruturando', '#FFB020'],
      [60, 'Em escala', '#33C5FF'],
      [80, 'Líder de mercado', '#2BD17E'],
    ];
    const update = () => {
      let s = 0;
      sliders.forEach((i) => {
        i.style.setProperty('--v', i.value + '%');
        i.previousElementSibling.textContent = i.value;
        s += i.value * i.dataset.w;
      });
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

  // 4. Dores: scorecard selecionável
  const pains = $$('.px-pain-grid .pain-card');
  if (pains.length) {
    const lvl = $('#px-pain-level'), pf = $('#px-pain-fill'), pn = $('#px-pain-n');
    const msgs = [
      [0, 'Selecione os desafios da sua empresa', '#fff'],
      [1, 'Baixo risco: ajustes pontuais', '#2BD17E'],
      [3, 'Atenção: gargalos travando vendas', '#FFB020'],
      [6, 'Crítico: receita escapando para a concorrência', '#FF5468'],
    ];
    const render = () => {
      const n = pains.filter((p) => p.getAttribute('aria-pressed') === 'true').length;
      const m = msgs.reduce((a, c) => (n >= c[0] ? c : a), msgs[0]);
      pn.textContent = n;
      lvl.textContent = m[1];
      lvl.style.color = m[2];
      pf.style.width = n * 10 + '%';
      pf.style.backgroundPosition = `${n * 10}% 0`;
    };
    pains.forEach((p) => {
      p.setAttribute('role', 'button');
      p.setAttribute('tabindex', '0');
      p.setAttribute('aria-pressed', 'false');
      const toggle = () => { p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') !== 'true'); render(); };
      p.addEventListener('click', toggle);
      p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
    render();
  }

  // 5. Metodologia: trilha que avança com o scroll
  const steps = $$('.px-steps .step-card'), track = $('#px-track-fill');
  if (steps.length && track) {
    const sec = steps[0].closest('section');
    const onStep = () => {
      const r = sec.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.height * 0.8)));
      track.style.width = p * 100 + '%';
      steps.forEach((s, i) => s.classList.toggle('is-on', reduce || p >= (i + 0.5) / steps.length));
    };
    addEventListener('scroll', onStep, { passive: true });
    onStep();
  }

  // 6. Simulador de receita
  const L = $('#roi-leads'), C = $('#roi-conv'), T = $('#roi-ticket');
  if (L && C && T) {
    const now = $('#roi-now'), nw = $('#roi-new'), gap = $('#roi-gap'), bN = $('#roi-bar-now'), bW = $('#roi-bar-new');
    const calc = () => {
      const l = Math.max(0, +L.value || 0), c = Math.max(0, Math.min(100, +C.value || 0)) / 100, t = Math.max(0, +T.value || 0);
      const a = l * c * t;
      const b = l * 1.4 * Math.min(1, c * 1.5) * t;
      tween(now, a, brl);
      tween(nw, b, brl);
      tween(gap, b - a, (v) => '+' + brl(v));
      bW.style.width = b ? '100%' : '0';
      bN.style.width = b ? (a / b) * 100 + '%' : '0';
    };
    [L, C, T].forEach((i) => i.addEventListener('input', calc));
    calc();
  }

  // 7. Botões magnéticos + spotlight nos cards
  if (fine && !reduce) {
    $$('.px-magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.15}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    $$('.step-card, .pain-card, .authority-card, .service-card, .depo-card').forEach((c) => {
      c.classList.add('px-spot');
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--sx', `${e.clientX - r.left}px`);
        c.style.setProperty('--sy', `${e.clientY - r.top}px`);
      });
    });
  }
})();

/* Abertura + título digitado */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const type = async (el, speed) => {
    const t = el.dataset.t;
    if (reduce) { el.textContent = t; return; }
    for (let i = 1; i <= t.length; i++) { el.textContent = t.slice(0, i); await wait(speed + Math.random() * speed * 0.6); }
  };

  const intro = async () => {
    const box = document.getElementById('px-intro');
    if (!box || document.documentElement.classList.contains('px-no-intro')) return;
    document.documentElement.style.overflow = 'hidden';
    await wait(700);
    await type(box.querySelector('.px-intro-name'), 70);
    await wait(500);
    box.classList.add('out');
    document.documentElement.style.overflow = '';
    try { sessionStorage.setItem('pxIntro', '1'); } catch (e) {}
    await wait(500);
    setTimeout(() => box.remove(), 600);
  };

  const headline = async () => {
    const h = document.querySelector('.px-type');
    if (!h) return;
    const parts = h.querySelectorAll('.px-t');
    const you = h.querySelector('.px-you'), ptr = h.querySelector('.px-pointer'), caret = h.querySelector('.px-caret');
    if (reduce) { parts.forEach((p) => (p.textContent = p.dataset.t)); you.classList.add('sel'); caret.remove(); return; }
    await type(parts[0], 32);
    await type(parts[1], 90);
    await type(parts[2], 32);
    await wait(250);
    ptr.classList.add('in');
    await wait(1000);
    ptr.classList.add('click');
    you.classList.add('sel');
    await wait(160);
    ptr.classList.remove('click');
    await wait(1800);
    caret.style.display = 'none';
  };

  (async () => { await intro(); await headline(); })();
})();
