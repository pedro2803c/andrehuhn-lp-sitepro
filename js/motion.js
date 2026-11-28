/* ============================================================
   MOTION — linguagem "Sinal": movimentos curtos, precisos e
   sempre ligados ao scroll ou à intenção do usuário.
   1. Tipografia cinética (palavras sobem por máscara)
   2. Hero cinematográfica (parallax multicamadas + saída)
   3. Painel 3D com inclinação pelo cursor
   4. Transição entre seções (painéis escuros se expandem)
   5. Revelação de imagem (cortina + zoom)
   6. Dashboard animado nos números
   Sem dependências; um único loop de scroll com rAF.
   ============================================================ */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  document.documentElement.classList.add('mo');

  /* 1. Tipografia cinética ------------------------------------ */
  const split = (el) => {
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'mo-w';
            w.innerHTML = `<span class="mo-wi">${part}</span>`;
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    el.setAttribute('aria-label', label);
    $$('.mo-wi', el).forEach((w, i) => { w.style.transitionDelay = `${i * 45}ms`; w.parentElement.setAttribute('aria-hidden', 'true'); });
    el.classList.remove('v-rv', 'in');
    el.classList.add('mo-split');
  };
  const heads = $$('.v-h2, .v-display');
  heads.forEach(split);
  const hio = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('mo-in'); hio.unobserve(e.target); }
  }), { threshold: 0.35 });
  heads.forEach((h) => hio.observe(h));

  /* 5. Revelação de imagem ------------------------------------ */
  const portrait = $('.v-portrait');
  if (portrait) {
    portrait.classList.remove('v-rv', 'in');
    portrait.classList.add('mo-reveal');
    const pio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { portrait.classList.add('mo-in'); pio.disconnect(); }
    }), { threshold: 0.2 });
    // Observa o contêiner: o próprio retrato começa recortado (área visível zero)
    pio.observe(portrait.parentElement);
  }

  /* 6. Dashboard nos números ---------------------------------- */
  const xl = $('.v-num-xl');
  if (xl) {
    xl.insertAdjacentHTML('beforeend', `
      <figure class="mo-dash" aria-hidden="true">
        <svg viewBox="0 0 320 90" preserveAspectRatio="none">
          <defs><linearGradient id="mo-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0077CC" stop-opacity=".25"/><stop offset="1" stop-color="#0077CC" stop-opacity="0"/></linearGradient></defs>
          <path class="mo-area" d="M0 82 L30 78 L60 74 L90 70 L120 62 L150 60 L180 50 L210 44 L240 34 L270 24 L300 14 L320 8 L320 90 L0 90Z" fill="url(#mo-g)"/>
          <path class="mo-line" d="M0 82 L30 78 L60 74 L90 70 L120 62 L150 60 L180 50 L210 44 L240 34 L270 24 L300 14 L320 8" fill="none" stroke="#0077CC" stroke-width="2" vector-effect="non-scaling-stroke"/>
        </svg>
        <figcaption><span>2016</span><span>Projetos acumulados</span><span>2026</span></figcaption>
      </figure>`);
    const line = $('.mo-line', xl);
    try { line.style.setProperty('--l', Math.ceil(line.getTotalLength())); } catch (e) { /* ok */ }
    const dio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { xl.classList.add('mo-in'); dio.disconnect(); }
    }), { threshold: 0.4 });
    dio.observe(xl);
  }

  /* 3. Painel 3D ---------------------------------------------- */
  const sim = $('.px-sim');
  if (sim && fine) {
    sim.classList.add('mo-tilt');
    let raf;
    sim.addEventListener('pointermove', (e) => {
      const r = sim.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        sim.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
        sim.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
        sim.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
        sim.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
      });
    });
    sim.addEventListener('pointerleave', () => { sim.style.setProperty('--rx', '0deg'); sim.style.setProperty('--ry', '0deg'); });
  }

  /* 2 + 4. Loop de scroll único -------------------------------- */
  const hero = $('.v-hero'), heroCopy = $('.v-hero-copy'), heroSim = sim;
  const panels = $$('.v-dark, .v-final');
  panels.forEach((p) => p.classList.add('mo-panel'));
  const img = portrait && $('img', portrait);
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    // Hero: camadas em velocidades diferentes e saída suave
    if (hero && y < hero.offsetHeight) {
      const p = clamp(y / hero.offsetHeight);
      hero.style.setProperty('--hp', p.toFixed(4));
      if (heroCopy) heroCopy.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
      if (heroCopy) heroCopy.style.opacity = (1 - p * 1.4).toFixed(3);
      if (heroSim && innerWidth > 960) heroSim.style.translate = `0 ${y * 0.08}px`;
    }
    // Painéis escuros: começam recolhidos e se expandem até a borda
    panels.forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = clamp((vh - r.top) / (vh * 0.7));
      s.style.setProperty('--mo-p', p.toFixed(4));
    });
    // Parallax leve na foto
    if (img) {
      const r = portrait.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) img.style.setProperty('--py', `${((r.top + r.height / 2 - vh / 2) * -0.06).toFixed(1)}px`);
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  frame();
})();
