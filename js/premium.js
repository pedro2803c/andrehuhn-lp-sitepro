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

  /* 1. Header: transparente no topo e fixo discreto (sólido) ao rolar */
  const header = $('.v-header');
  const onHeader = () => {
    const y = scrollY;
    header.classList.toggle('is-solid', y > 40);
    header.classList.remove('is-hidden');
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
  const rv = $$('.v-index, .v-h2, .v-head-row .v-sub, .v-num, .v-aud-row, .v-pain, .v-timeline li, .v-channels article, .px-roi, .v-videos figure');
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

  /* 5. Diagnóstico gamificado: cards com ícone, velocímetro e plano dinâmico */
  const pains = $$('.v-pain');
  if (pains.length) {
    const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const data = [
      [I('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.3-4.3"/>'), 'Clientes procuram e não te acham', 'SEO e Google Meu Negócio'],
      [I('<path d="M4 13h4l2 3h4l2-3h4"/><path d="M5 13l2-7h10l2 7v5H5z"/>'), 'Funil vazio no fim do mês', 'Campanhas de Google Ads'],
      [I('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>'), 'Perde credibilidade no primeiro clique', 'Site profissional que converte'],
      [I('<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>'), 'O concorrente fica com a venda', 'Posicionamento acima da concorrência'],
      [I('<path d="M12 20h.01M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 14 0"/>'), 'Marca invisível onde o cliente está', 'Presença digital integrada'],
      [I('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'), 'Ações soltas, sem direção', 'Consultoria estratégica'],
      [I('<path d="M5 18l-1 3 3.5-1.5A9 9 0 1 0 5 18z"/><path d="M9 11h6M9 14h4"/>'), 'O lead esfria esperando resposta', 'Automação de atendimento'],
      [I('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>'), 'Investimento feito no escuro', 'Rastreamento da origem dos leads'],
      [I('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M16 12.5h2M3 10h18"/>'), 'Dinheiro sai e a venda não vem', 'Gestão de tráfego por resultado'],
      [I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), 'Decisões no achismo', 'Dashboard de indicadores'],
    ];
    pains.forEach((p, i) => {
      const d = data[i]; if (!d) return;
      p.insertAdjacentHTML('afterbegin', `<span class="dg-ico" aria-hidden="true">${d[0]}</span>`);
      $('.v-pain-t', p).insertAdjacentHTML('afterend', `<span class="dg-imp">${d[1]}</span>`);
      p.classList.add('dg-card');
    });
    $('#v-pains').classList.add('dg-grid');
    const lvl = $('#px-pain-level'), n = $('#px-pain-n'), cta = $('#v-pain-cta');
    const arc = $('#dg-arc'), needle = $('#dg-needle'), score = $('#dg-score'), chip = $('#dg-chip');
    const plan = $('#dg-plan'), planList = $('#dg-plan-list');
    const msgs = [
      [0, 'Comece marcando os cards', 'Aguardando sinais', 'idle'],
      [1, 'Baixo risco: ajustes pontuais destravam', 'Leve', 'ok'],
      [3, 'Atenção: gargalos já travam suas vendas', 'Moderado', 'warn'],
      [6, 'Crítico: receita indo para a concorrência', 'Crítico', 'bad'],
    ];
    let shown = 0, raf;
    const animateTo = (target) => {
      cancelAnimationFrame(raf);
      const from = shown, t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - k, 3);
        shown = Math.round(from + (target - from) * e);
        score.textContent = shown;
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const render = () => {
      const on = pains.filter((p) => p.getAttribute('aria-pressed') === 'true');
      const k = on.length, pct = Math.round((k / pains.length) * 100);
      const m = msgs.reduce((a, c) => (k >= c[0] ? c : a), msgs[0]);
      n.textContent = k; lvl.textContent = m[1]; chip.textContent = m[2];
      chip.dataset.s = m[3]; lvl.dataset.s = m[3];
      arc.style.strokeDashoffset = 100 - pct;
      needle.style.transform = `rotate(${-90 + pct * 1.8}deg)`;
      animateTo(pct);
      const extra = k - 3;
      planList.innerHTML = on.slice(0, 3).map((p) => `<li>${data[pains.indexOf(p)][2]}</li>`).join('')
        + (extra > 0 ? `<li class="more">+ ${extra} frente${extra > 1 ? 's' : ''} no diagnóstico completo</li>` : '');
      plan.hidden = !k;
      cta.classList.toggle('on', k > 0);
      cta.textContent = k ? `Receber plano para ${k} gargalo${k > 1 ? 's' : ''} →` : 'Receber meu diagnóstico →';
    };
    pains.forEach((p) => {
      const toggle = () => {
        const v = p.getAttribute('aria-pressed') !== 'true';
        p.setAttribute('aria-pressed', v);
        if (v) {
          p.classList.remove('dg-pop'); void p.offsetWidth; p.classList.add('dg-pop');
          const f = document.createElement('span');
          f.className = 'dg-float'; f.textContent = '+10'; f.setAttribute('aria-hidden', 'true');
          p.appendChild(f); setTimeout(() => f.remove(), 900);
        }
        render();
      };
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
  /* Filtros: barra segmentada com indicador deslizante, contagem e grade animada */
  (() => {
    const D = window.SITEPRO_DATA || {};
    const count = (bar, btn) => {
      const s = btn.dataset.solutionFilter, m = btn.dataset.modelFilter;
      if (s !== undefined) return s === 'all' ? (D.solutions || []).length : (D.solutions || []).filter((x) => x.category === s).length;
      if (m !== undefined) return m === 'all' ? (D.portfolio || []).length : (D.portfolio || []).filter((x) => x.cat === m).length;
      return 0;
    };
    $$('.v-tabs').forEach((bar) => {
      const btns = $$('.filter-btn', bar);
      if (!btns.length) return;
      bar.classList.add('v-seg');
      btns.forEach((b) => {
        const n = count(bar, b);
        if (n) b.insertAdjacentHTML('beforeend', `<span class="v-seg-n" aria-hidden="true">${n}</span>`);
        b.setAttribute('role', 'tab');
      });
      const thumb = document.createElement('span');
      thumb.className = 'v-seg-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      bar.prepend(thumb);
      const fit = () => {
        const cs = getComputedStyle(bar), gap = parseFloat(cs.columnGap) || 0;
        const natural = btns.reduce((t, b) => t + b.getBoundingClientRect().width, 0) + gap * (btns.length - 1)
          + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2;
        const ps = getComputedStyle(bar.parentElement);
        const room = bar.parentElement.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
        bar.style.width = Math.min(Math.ceil(natural), Math.floor(room)) + 'px';
      };
      const place = (instant) => {
        if (instant) fit();
        const a = $('.filter-btn.active', bar) || btns[0];
        btns.forEach((b) => b.setAttribute('aria-selected', b === a));
        const w = a.offsetWidth, left = a.offsetLeft;
        const barSL = bar.scrollLeft, barCW = bar.clientWidth;
        if (instant) thumb.style.transition = 'none';
        thumb.style.width = w + 'px';
        thumb.style.transform = `translateX(${left}px)`;
        if (instant) requestAnimationFrame(() => { thumb.style.transition = ''; });
        // mantém o ativo visível quando a barra rola na horizontal
        const l = left - 16, r = left + w + 16;
        if (l < barSL) bar.scrollTo({ left: l, behavior: reduce ? 'auto' : 'smooth' });
        else if (r > barSL + barCW) bar.scrollTo({ left: r - barCW, behavior: reduce ? 'auto' : 'smooth' });
      };
      const edges = () => {
        bar.classList.toggle('fade-l', bar.scrollLeft > 4);
        bar.classList.toggle('fade-r', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4);
      };
      btns.forEach((b) => b.addEventListener('click', () => requestAnimationFrame(() => place(false))));
      bar.addEventListener('scroll', edges, { passive: true });
      addEventListener('resize', () => { place(true); edges(); }, { passive: true });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { place(true); edges(); });
      place(true); edges();
    });

    // Cards entram em cascata a cada troca de filtro
    ['solutions-grid', 'portfolio-grid'].forEach((id) => {
      const g = document.getElementById(id);
      if (!g || reduce) return;
      new MutationObserver(() => {
        [...g.children].forEach((c, i) => {
          if (c.classList.contains('v-enter')) return;
          c.style.setProperty('--i', Math.min(i, 8));
          c.classList.add('v-enter');
        });
      }).observe(g, { childList: true });
    });
  })();

  /* Para quem: abas editoriais com troca automática e foco do plano */
  const au = $('#au');
  if (au) {
    const names = ['Visibilidade', 'Leads', 'Autoridade', 'Automação'];
    const P = [
      { d: 'Infraestrutura digital, automações integradas entre marketing e vendas e dashboards para decidir com dados.', s: [70, 80, 60, 95], g: ['Automação entre marketing e vendas', 'Dashboards de indicadores', 'Infraestrutura digital escalável'], c: 'Montar plano para minha empresa' },
      { d: 'Posicionamento premium para médicos, advogados, contadores e engenheiros, com captação constante e sites de conversão.', s: [75, 70, 95, 55], g: ['Site de autoridade que converte', 'Posicionamento premium no Google', 'Captação constante de clientes'], c: 'Montar plano para meu escritório' },
      { d: 'Funis de vendas integrados aos principais canais de anúncios, alimentando o comercial com leads todos os dias.', s: [65, 95, 60, 80], g: ['Funil de vendas com anúncios', 'Leads diários para o comercial', 'Atendimento automatizado no WhatsApp'], c: 'Montar plano para meus serviços' },
      { d: 'Google Maps, atração local qualificada e posicionamento para liderar as buscas na sua região.', s: [95, 75, 65, 50], g: ['Google Meu Negócio otimizado', 'Topo das buscas na sua região', 'Mais avaliações e reputação local'], c: 'Montar plano para meu negócio' },
    ];
    const tabs = $$('.au-tab', au), stats = $('#au-stats'), gets = $('#au-gets');
    stats.innerHTML = names.map((n) => `<div class="au-stat"><b>0</b><span>${n}</span><i><u></u></i></div>`).join('');
    const bars = $$('.au-stat', stats);
    const DUR = 6000;
    let cur = 0, auto = !reduce, timer;
    const show = (k) => {
      cur = k;
      const p = P[k];
      tabs.forEach((x, i) => { x.setAttribute('aria-selected', i === k); x.tabIndex = i === k ? 0 : -1; });
      $('#au-title').textContent = $('strong', tabs[k]).textContent;
      $('#au-desc').textContent = p.d;
      $('#au-cta').firstChild.textContent = p.c + ' ';
      const top = Math.max(...p.s);
      bars.forEach((b, i) => { $('b', b).textContent = p.s[i]; $('u', b).style.width = p.s[i] + '%'; b.classList.toggle('top', p.s[i] === top); });
      gets.innerHTML = p.g.map((g) => `<li>${g}</li>`).join('');
      au.classList.remove('swap');
      requestAnimationFrame(() => au.classList.add('swap'));
      au.style.setProperty('--dur', DUR + 'ms');
      au.classList.toggle('auto', auto);
      clearTimeout(timer);
      if (auto) timer = setTimeout(() => { if (auto) show((cur + 1) % tabs.length); }, DUR);
    };
    const stop = () => { auto = false; au.classList.remove('auto'); clearTimeout(timer); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { stop(); show(i); });
      t.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); stop(); const j = (i + d + tabs.length) % tabs.length; show(j); tabs[j].focus(); }
      });
    });
    au.addEventListener('focusin', stop);
    // Só troca sozinho enquanto a seção está na tela
    new IntersectionObserver(([e]) => {
      if (!auto) return;
      if (e.isIntersecting) show(cur); else { clearTimeout(timer); au.classList.remove('auto'); }
    }, { threshold: 0.35 }).observe(au);
    show(0);
  }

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
    const words = $$('.px-rot-w');
    if (!words.length || reduce) return;
    words[0].classList.remove('on');
    // Palavras giratórias com sobreposição curta na transição (sem linha vazia)
    for (let i = 0; words.length; i = (i + 1) % words.length) {
      const w = words[i], fx = 'fx-' + w.dataset.fx;
      w.classList.remove('out');
      w.classList.add('on', fx);
      if (w.dataset.fx === 'type') { w.textContent = ''; w.classList.add('typing'); await type(w, 75); w.classList.remove('typing'); }
      await wait(2300);
      w.classList.add('out');
      setTimeout(() => w.classList.remove('on', 'out', fx), 460);
      await wait(120);
    }
  };
  (async () => { await intro(); await headline(); })();
})();

/* Ícones animados das soluções */
(() => {
  const grid = document.getElementById('solutions-grid');
  if (!grid) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Cada ícone: desenho em traço (24x24). O grupo class="a" recebe a animação própria do ícone.
  const I = {
    'diagnostico-inteligente': ['spin-needle', '<path d="M3 16a9 9 0 0 1 18 0"/><path d="M6.5 16a5.5 5.5 0 0 1 11 0" opacity=".4"/><g class="a"><path d="M12 16l4-5"/></g><circle cx="12" cy="16" r="1.4"/>'],
    'sites-institucionais': ['lines', '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 8h18"/><circle cx="5.6" cy="6" r=".5"/><circle cx="7.6" cy="6" r=".5"/><g class="a"><path d="M6 12h8"/><path d="M6 15h12"/><path d="M6 17.5h6"/></g>'],
    'landing-pages': ['pulse', '<rect x="4" y="3" width="16" height="18" rx="1.5"/><g class="a"><circle cx="12" cy="11" r="4"/><circle cx="12" cy="11" r="1.4"/></g><path d="M8 17.5h8"/>'],
    'loja-virtual': ['bounce', '<g class="a"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></g><path d="M9.5 12.5a2.5 2.5 0 0 0 5 0" opacity=".6"/>'],
    'google-ads': ['grow', '<path d="M3 20h18"/><g class="a"><path d="M6 20v-5"/><path d="M10.5 20v-8"/><path d="M15 20v-11"/><path d="M19.5 20V6"/></g>'],
    'meta-ads': ['shake', '<g class="a"><path d="M4 10v4h3l7 4V6l-7 4z"/></g><path d="M17.5 9a4 4 0 0 1 0 6"/><path d="M19.5 7a7 7 0 0 1 0 10" opacity=".5"/>'],
    'gestao-redes-sociais': ['pulse', '<path d="M4 5h12v8H9l-3 3v-3H4z"/><g class="a"><path d="M10 7.6c-.7-.8-2.1-.5-2.1.7 0 1 2.1 2.4 2.1 2.4s2.1-1.4 2.1-2.4c0-1.2-1.4-1.5-2.1-.7z"/></g><path d="M14.5 13.5h5v5l-2-1.6h-3z" opacity=".6"/>'],
    'seo-estrategico': ['orbit', '<path d="M3 20h18" opacity=".4"/><path d="M4 17l4-4 3 2 5-6" opacity=".55"/><g class="a"><circle cx="15.5" cy="9.5" r="4"/><path d="M18.4 12.4L21 15"/></g>'],
    'google-meu-negocio': ['bounce', '<g class="a"><path d="M12 21s-6-5.6-6-10.5a6 6 0 0 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></g>'],
    'automacao-e-ia': ['spin', '<g class="a"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/></g>'],
    'crm-comercial': ['drop', '<path d="M3 7h18l-7 8v5l-4 2v-7z"/><g class="a"><circle cx="9" cy="3" r=".9"/><circle cx="12.5" cy="3" r=".9"/><circle cx="16" cy="3" r=".9"/></g>'],
    'business-intelligence': ['spin-slow', '<rect x="3" y="3" width="18" height="18" rx="1.5" opacity=".45"/><g class="a"><path d="M12 7a5 5 0 1 0 5 5h-5z"/></g>'],
    'sistemas-empresariais': ['stack', '<g class="a"><path d="M12 3l9 4.5-9 4.5-9-4.5z"/></g><path d="M3 12l9 4.5 9-4.5" opacity=".7"/><path d="M3 16.5L12 21l9-4.5" opacity=".45"/>'],
    'copywriting': ['write', '<g class="a"><path d="M15.5 4.5l4 4L9 19H5v-4z"/><path d="M13.5 6.5l4 4"/></g><path d="M12 20h8" opacity=".5"/>'],
    'branding': ['spin-slow', '<g class="a"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/></g>'],
    'producao-de-videos': ['pulse', '<rect x="3" y="5" width="18" height="14" rx="1.5"/><g class="a"><path d="M10 9l5 3-5 3z"/></g>'],
    'impressao-digital': ['print', '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="7" rx="1.5"/><g class="a"><path d="M7 14h10v7H7z"/></g>'],
    'protecao-registro-marca': ['pulse', '<path d="M12 3l8 3v5.5c0 4.6-3.4 8.4-8 9.5-4.6-1.1-8-4.9-8-9.5V6z"/><g class="a"><path d="M10 15.5v-7h2.4a2 2 0 0 1 0 4H10M12.4 12.5l2 3"/></g>'],
  };
  const svg = (id) => {
    const d = I[id];
    return d ? `<span class="v-ic3d" aria-hidden="true"><i class="v-ic-floor"></i><span class="v-ic v-ic-${d[0]}"><i class="v-ic-gloss"></i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d[1]}</svg></span></span>` : '';
  };
  let io;
  if (!reduce && 'IntersectionObserver' in window) {
    io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('drawn'); io.unobserve(e.target); }
    }), { threshold: 0.4 });
  }
  const decorate = () => {
    const cards = [...grid.querySelectorAll('.solution-card:not([data-ic])')];
    cards.forEach((card, i) => {
      card.dataset.ic = '1';
      card.insertAdjacentHTML('afterbegin', `${svg(card.dataset.sol)}<span class="v-sol-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>`);
    });
    const measures = [];
    cards.forEach((card, i) => {
      const ic = card.querySelector('.v-ic');
      if (!ic) return;
      ic.querySelectorAll('path, circle, rect').forEach((p) => {
        try { measures.push([p, Math.ceil(p.getTotalLength()) + 1]); } catch (e) { /* sem medida */ }
      });
      ic.style.setProperty('--d', `${(i % 3) * 120}ms`);
      if (io) io.observe(ic); else ic.classList.add('drawn');
    });
    measures.forEach(([p, len]) => p.style.setProperty('--len', len));
  };
  decorate();
  // Objeto 3D: inclina na direção do cursor
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    grid.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.solution-card'); if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--tx', (((e.clientX - r.left) / r.width - 0.5) * 36).toFixed(1) + 'deg');
      card.style.setProperty('--ty', (((e.clientY - r.top) / r.height - 0.5) * -30).toFixed(1) + 'deg');
    });
    grid.addEventListener('pointerout', (e) => {
      const card = e.target.closest('.solution-card');
      if (card && !card.contains(e.relatedTarget)) { card.style.removeProperty('--tx'); card.style.removeProperty('--ty'); }
    });
  }
  new MutationObserver(decorate).observe(grid, { childList: true });
})();

/* Ilustrações dos números (10+, 26, 5.0): animam ao entrar na tela */
(() => {
  const els = document.querySelectorAll('.v-num .ni');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('on')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: 0.4 });
  els.forEach((e) => io.observe(e));
})();

/* Método: contador de etapas e marcos da trilha */
(() => {
  const cards = [...document.querySelectorAll('.px-steps .mq')];
  const num = document.getElementById('mq-xp');
  if (!cards.length || !num) return;
  const cps = [...document.querySelectorAll('.mq-cp')];
  const sec = cards[0].closest('section');
  const update = () => {
    const on = cards.filter((c) => c.classList.contains('is-on')).length;
    num.textContent = on;
    cps.forEach((c, i) => c.classList.toggle('hit', i < on));
    sec.classList.toggle('mq-done', on === cards.length);
  };
  addEventListener('scroll', update, { passive: true });
  update();
})();

/* Soluções: "monte o seu plano" — escolha soluções, veja as frentes cobertas e envie pelo WhatsApp */
(() => {
  const grid = document.getElementById('solutions-grid');
  const data = (window.SITEPRO_DATA && window.SITEPRO_DATA.solutions) || [];
  if (!grid || !data.length) return;
  const byId = Object.fromEntries(data.map((s) => [s.id, s]));
  const fronts = { presenca: 'Presença', crescimento: 'Crescimento', seo: 'SEO', automacao: 'Automação', inteligencia: 'Inteligência' };
  const picked = new Set();

  const bar = document.createElement('div');
  bar.className = 'sp-bar';
  bar.setAttribute('aria-live', 'polite');
  const FI = {
    presenca: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z',
    crescimento: 'M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z',
    seo: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    automacao: 'M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z',
    inteligencia: 'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z',
  };
  const keys = Object.keys(fronts);
  const C = 2 * Math.PI * 18, seg = C / keys.length;
  bar.innerHTML = `
    <div class="sp-ring" aria-hidden="true">
      <svg viewBox="0 0 44 44"><circle class="sp-ring-bg" cx="22" cy="22" r="18"/>${keys.map((k, i) => `<circle class="sp-arc" data-f="${k}" cx="22" cy="22" r="18" stroke-dasharray="${(seg - 3).toFixed(2)} ${(C - seg + 3).toFixed(2)}" stroke-dashoffset="${(-i * seg).toFixed(2)}"/>`).join('')}</svg>
      <b class="sp-num">0</b>
    </div>
    <div class="sp-info">
      <span class="sp-count">no seu plano · <em class="sp-cov">0 de 5 frentes</em></span>
      <div class="sp-fronts">${keys.map((k) => `<span data-f="${k}" title="${fronts[k]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${FI[k]}"/></svg><small>${fronts[k]}</small></span>`).join('')}</div>
    </div>
    <div class="sp-chips" hidden></div>
    <div class="sp-actions">
      <button type="button" class="sp-clear">Limpar</button>
      <a class="v-btn v-btn-primary sp-send" target="_blank" rel="noopener">Receber proposta →</a>
    </div>`;
  new IntersectionObserver(([e]) => bar.classList.toggle('vis', e.isIntersecting), { rootMargin: '-35% 0px -10% 0px' }).observe(grid);
  grid.after(bar);
  const hint = document.createElement('p');
  hint.className = 'sp-hint';
  hint.innerHTML = '<b>Monte o seu plano:</b> toque no <span>＋</span> das soluções que fazem sentido e no cartão para ver os detalhes.';
  grid.before(hint);

  const update = () => {
    const ids = [...picked];
    bar.classList.toggle('on', ids.length > 0);
    const num = bar.querySelector('.sp-num');
    if (num.textContent !== String(ids.length)) { num.textContent = ids.length; num.classList.remove('bump'); void num.offsetWidth; num.classList.add('bump'); }
    const cov = new Set(ids.map((id) => byId[id] && byId[id].category));
    bar.querySelectorAll('.sp-fronts span, .sp-arc').forEach((s) => s.classList.toggle('hit', cov.has(s.dataset.f)));
    const nf = keys.filter((k) => cov.has(k)).length;
    bar.querySelector('.sp-cov').textContent = nf === keys.length ? 'ecossistema completo' : `${nf} de ${keys.length} frentes`;
    bar.classList.toggle('full', nf === keys.length);
    bar.querySelector('.sp-chips').innerHTML = ids.map((id) => `<button type="button" data-rm="${id}">${byId[id].title}<i aria-hidden="true">×</i></button>`).join('');
    const msg = `Olá! Montei meu plano no site e quero uma proposta:\n${ids.map((id) => '• ' + byId[id].title).join('\n')}`;
    bar.querySelector('.sp-send').href = 'https://wa.me/5511943935206?text=' + encodeURIComponent(msg);
    grid.querySelectorAll('.solution-card').forEach((c) => {
      const on = picked.has(c.dataset.sol);
      c.classList.toggle('sp-in', on);
      const b = c.querySelector('.sp-add');
      if (b) { b.setAttribute('aria-pressed', on); b.innerHTML = on ? '✓ No plano' : '＋ Adicionar'; }
    });
    document.dispatchEvent(new CustomEvent('sp:change', { detail: ids }));
  };
  window.SP = { toggle: (id) => { if (!byId[id]) return; picked.has(id) ? picked.delete(id) : picked.add(id); update(); }, has: (id) => picked.has(id) };
  const decorate = () => {
    grid.querySelectorAll('.solution-card:not([data-sp])').forEach((c) => {
      c.dataset.sp = '1';
      if (!byId[c.dataset.sol] || c.classList.contains('featured')) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sp-add';
      c.appendChild(b);
    });
    update();
  };
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.sp-add');
    if (!b) return;
    const id = b.closest('.solution-card').dataset.sol;
    picked.has(id) ? picked.delete(id) : picked.add(id);
    update();
    if (picked.has(id)) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  });
  bar.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-rm]');
    if (rm) { picked.delete(rm.dataset.rm); update(); }
    if (e.target.closest('.sp-clear')) { picked.clear(); update(); }
  });
  new MutationObserver(decorate).observe(grid, { childList: true });
  decorate();
})();

/* Soluções: mapa do ecossistema — mostra como cada solução alimenta as outras */
(() => {
  const grid = document.getElementById('solutions-grid');
  if (!grid || !window.SP) return;
  const N = {
    'google-ads': [12, 14, 'Google Ads', 'Aparece para quem já está procurando o que você vende.'],
    'meta-ads': [12, 38, 'Meta Ads', 'Gera demanda no Instagram e no Facebook com o público certo.'],
    'seo-estrategico': [12, 62, 'SEO', 'Traz visitas do Google sem pagar por clique.'],
    'gestao-redes-sociais': [12, 86, 'Redes sociais', 'Mantém a marca presente e gera confiança antes da compra.'],
    'sites-institucionais': [50, 32, 'Site', 'Mostra autoridade e transforma visita em contato.'],
    'landing-pages': [50, 68, 'Landing page', 'Página focada em uma oferta, feita para converter campanhas.'],
    'crm-comercial': [88, 18, 'CRM', 'Organiza cada contato até virar venda. Nenhum lead esquecido.'],
    'automacao-e-ia': [88, 50, 'Automação e IA', 'Responde na hora e faz o follow-up sem depender de ninguém.'],
    'business-intelligence': [88, 82, 'BI', 'Mostra o que dá resultado e orienta onde investir mais.'],
  };
  // Ícones Material (Google), cada um com a sua animação
  const ICN = {
    'google-ads': ['flip', 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.91s4.18 1.39 4.18 3.91c-.01 1.83-1.38 2.83-3.12 3.16z'],
    'meta-ads': ['shake', 'M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm11.5 3c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z'],
    'seo-estrategico': ['scan', 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z'],
    'gestao-redes-sociais': ['bounce', 'M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z'],
    'sites-institucionais': ['spin', 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z'],
    'landing-pages': ['slide', 'M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-5 14H4v-4h11v4zm0-5H4V9h11v4zm5 5h-4V9h4v9z'],
    'crm-comercial': ['pulse', 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z'],
    'automacao-e-ia': ['flash', 'M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z'],
    'business-intelligence': ['grow', 'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z'],
  };
  const E = [];
  ['google-ads', 'meta-ads', 'seo-estrategico', 'gestao-redes-sociais'].forEach((a) => { E.push([a, 'sites-institucionais'], [a, 'landing-pages']); });
  E.push(['sites-institucionais', 'crm-comercial'], ['landing-pages', 'crm-comercial'], ['crm-comercial', 'automacao-e-ia'], ['crm-comercial', 'business-intelligence'], ['automacao-e-ia', 'business-intelligence']);
  // No celular o mapa fica na vertical: Atrair em cima, Vender e medir embaixo
  const M = {
    'google-ads': [27, 6], 'meta-ads': [73, 6], 'seo-estrategico': [27, 19], 'gestao-redes-sociais': [73, 19],
    'sites-institucionais': [27, 50], 'landing-pages': [73, 50],
    'crm-comercial': [50, 74], 'automacao-e-ia': [24, 94], 'business-intelligence': [76, 94],
  };
  const mq = matchMedia('(max-width: 760px)');
  const P = (id) => (mq.matches ? M[id] : N[id]);
  const path = ([a, b]) => {
    const [x1, y1] = P(a), [x2, y2] = P(b);
    if (mq.matches) { const m = (y1 + y2) / 2; return `M${x1} ${y1} C${x1} ${m} ${x2} ${m} ${x2} ${y2}`; }
    const m = (x1 + x2) / 2;
    return `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
  };
  const box = document.createElement('div');
  box.className = 'eco';
  box.innerHTML = `
    <div class="eco-cols" aria-hidden="true"><span>Atrair</span><span>Converter</span><span>Vender e medir</span></div><div class="eco-rows" aria-hidden="true"><span style="top:0%">Atrair</span><span style="top:38%">Converter</span><span style="top:63%">Vender e medir</span></div>
    <div class="eco-map">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${E.map((e) => `<path class="eco-e" data-a="${e[0]}" data-b="${e[1]}" d="${path(e)}"/>`).join('')}
      </svg>
      ${Object.entries(N).map(([id, [x, y, name]]) => `<button type="button" class="eco-n" data-id="${id}" style="left:${x}%;top:${y}%" aria-pressed="false"><span class="eco-ic eco-a-${ICN[id][0]}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${ICN[id][1]}"/></svg></span>${name}</button>`).join('')}
    </div>
    <div class="eco-info" aria-live="polite"><b>Passe o mouse ou toque numa solução</b><span>para ver como ela se conecta ao resto. Clique para adicionar ao seu plano.</span></div>`;
  const hint = grid.parentElement.querySelector('.sp-hint');
  (hint || grid).before(box);
  const edges = [...box.querySelectorAll('.eco-e')];
  const nodes = [...box.querySelectorAll('.eco-n')];
  const layout = () => {
    edges.forEach((e) => e.setAttribute('d', path([e.dataset.a, e.dataset.b])));
    nodes.forEach((n) => { const [x, y] = P(n.dataset.id); n.style.left = x + '%'; n.style.top = y + '%'; });
  };
  layout();
  mq.addEventListener('change', layout);
  const info = box.querySelector('.eco-info');
  const name = (id) => N[id][2];
  const focus = (id) => {
    box.classList.toggle('has-focus', !!id);
    const linked = new Set([id]);
    edges.forEach((e) => {
      const hot = e.dataset.a === id || e.dataset.b === id;
      e.classList.toggle('hot', hot);
      if (hot) { linked.add(e.dataset.a); linked.add(e.dataset.b); }
    });
    nodes.forEach((n) => n.classList.toggle('lit', linked.has(n.dataset.id)));
    if (!id) return;
    const out = edges.filter((e) => e.dataset.a === id).map((e) => name(e.dataset.b));
    const inn = edges.filter((e) => e.dataset.b === id).map((e) => name(e.dataset.a));
    info.innerHTML = `<b>${name(id)}</b><span>${N[id][3]}${out.length ? ` <em>Alimenta: ${out.join(', ')}.</em>` : ''}${inn.length && !out.length ? ` <em>Recebe de: ${inn.join(', ')}.</em>` : ''}</span>`;
  };
  nodes.forEach((n) => {
    n.addEventListener('mouseenter', () => focus(n.dataset.id));
    n.addEventListener('focus', () => focus(n.dataset.id));
    n.addEventListener('click', () => { focus(n.dataset.id); window.SP.toggle(n.dataset.id); n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); });
  });
  box.querySelector('.eco-map').addEventListener('mouseleave', () => focus(null));
  document.addEventListener('sp:change', (e) => {
    const set = new Set(e.detail);
    nodes.forEach((n) => { const on = set.has(n.dataset.id); n.classList.toggle('on', on); n.setAttribute('aria-pressed', on); });
    edges.forEach((ed) => ed.classList.toggle('both', set.has(ed.dataset.a) && set.has(ed.dataset.b)));
  });
})();

/* Soluções compactas: mostra por etapas com barra de exploração */
(function () {
  const grid = document.getElementById('solutions-grid');
  if (!grid) return;
  const STEP = 8;
  let shown = STEP;
  const bar = document.createElement('div');
  bar.className = 'sol-more';
  bar.innerHTML = '<div class="sol-more-info"><span class="sol-more-txt"></span><span class="sol-more-track"><i></i></span></div><button type="button" class="sol-more-btn"></button>';
  grid.after(bar);
  const txt = bar.querySelector('.sol-more-txt'), fill = bar.querySelector('i'), btn = bar.querySelector('button');
  function apply() {
    const cards = [...grid.querySelectorAll('.solution-card')];
    const total = cards.length;
    if (total <= STEP) { bar.hidden = true; cards.forEach((c) => c.classList.remove('sol-hid')); return; }
    bar.hidden = false;
    const n = Math.min(shown, total);
    cards.forEach((c, i) => c.classList.toggle('sol-hid', i >= n));
    txt.innerHTML = n >= total ? '<b>Você explorou todas as ' + total + ' soluções</b>' : 'Você explorou <b>' + n + ' de ' + total + '</b> soluções';
    fill.style.width = (n / total * 100) + '%';
    btn.textContent = n >= total ? 'Mostrar menos' : 'Revelar mais ' + Math.min(STEP, total - n) + ' +';
    bar.classList.toggle('done', n >= total);
  }
  btn.addEventListener('click', () => {
    const total = grid.querySelectorAll('.solution-card').length;
    if (shown >= total) { shown = STEP; apply(); grid.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const first = shown; shown += STEP; apply();
    [...grid.querySelectorAll('.solution-card')].slice(first, shown).forEach((c, i) => { c.classList.remove('sol-pop'); void c.offsetWidth; c.style.animationDelay = (i * 60) + 'ms'; c.classList.add('sol-pop'); });
  });
  new MutationObserver((m) => { if (m.some((r) => r.addedNodes.length && [...r.addedNodes].some((x) => x.classList && x.classList.contains('solution-card')))) { shown = STEP; apply(); } }).observe(grid, { childList: true });
  apply();
})();

/* Soluções: mini-tiles que abrem em pop-up */
(function () {
  const grid = document.getElementById('solutions-grid');
  if (!grid) return;
  grid.classList.add('sol-tiles');
  const pop = document.createElement('div');
  pop.className = 'sol-pop-wrap';
  pop.hidden = true;
  pop.innerHTML = '<div class="sol-pop-bg"></div><div class="sol-pop-box" role="dialog" aria-modal="true"><button type="button" class="sol-pop-x" aria-label="Fechar">×</button><div class="sol-pop-body"></div></div>';
  document.body.appendChild(pop);
  const body = pop.querySelector('.sol-pop-body');
  let src = null;
  function close() { pop.classList.remove('open'); setTimeout(() => { pop.hidden = true; body.innerHTML = ''; }, 250); if (src) src.focus(); }
  function open(card) {
    src = card;
    const cl = card.cloneNode(true);
    cl.classList.remove('sol-hid', 'sol-pop', 'v-enter');
    cl.classList.add('in-pop');
    body.innerHTML = '';
    body.appendChild(cl);
    const ob = [...card.querySelectorAll('button')], cb = [...cl.querySelectorAll('button')];
    cb.forEach((b, i) => b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); if (ob[i]) ob[i].click(); if (b.dataset.openSolution) { close(); return; } setTimeout(() => { b.className = ob[i].className; b.innerHTML = ob[i].innerHTML; }, 30); }));
    pop.hidden = false; requestAnimationFrame(() => pop.classList.add('open'));
    pop.querySelector('.sol-pop-x').focus();
  }
  grid.addEventListener('click', (e) => {
    if (e.target.closest('a,button')) return;
    const c = e.target.closest('.solution-card'); if (c) open(c);
  });
  grid.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('solution-card')) { e.preventDefault(); open(e.target); } });
  new MutationObserver(() => grid.querySelectorAll('.solution-card:not([tabindex])').forEach((c) => { c.tabIndex = 0; c.setAttribute('role', 'button'); })).observe(grid, { childList: true });
  grid.querySelectorAll('.solution-card').forEach((c) => { c.tabIndex = 0; c.setAttribute('role', 'button'); });
  pop.querySelector('.sol-pop-bg').addEventListener('click', close);
  pop.querySelector('.sol-pop-x').addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) close(); });
})();

/* Para quem: visual tecnológico (ícones, radar animado) */
(function () {
  const au = document.getElementById('au');
  if (!au) return;
  document.getElementById('quem-atendemos').classList.add('au-tech');
  const IC = [
    'M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z',
    'M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z',
    'M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z',
    'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'
  ];
  au.querySelectorAll('.au-tab').forEach((t, i) => {
    const s = document.createElement('span');
    s.className = 'au-ic'; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + IC[i] + '"/></svg>';
    t.appendChild(s);
  });
  const side = au.querySelector('.au-side');
  const R = 74, cx = 110, cy = 110, ang = [-90, 0, 90, 180].map((a) => a * Math.PI / 180);
  const pt = (v, k) => [cx + Math.cos(ang[k]) * R * v, cy + Math.sin(ang[k]) * R * v];
  const poly = (v) => ang.map((_, k) => pt(v, k).map((n) => n.toFixed(1)).join(',')).join(' ');
  const names = ['Visibilidade', 'Leads', 'Autoridade', 'Automação'];
  const pos = [[110, 16, 'middle'], [218, 96, 'end'], [110, 214, 'middle'], [2, 96, 'start']];
  const radar = document.createElement('div');
  radar.className = 'au-radar';
  radar.innerHTML = '<svg viewBox="0 0 220 224" aria-hidden="true"><defs><radialGradient id="auG"><stop offset="0" stop-color="#33c5ff" stop-opacity=".55"/><stop offset="1" stop-color="#1a73e8" stop-opacity=".15"/></radialGradient></defs>' +
    [1, .75, .5, .25].map((v) => '<polygon class="au-grid" points="' + poly(v) + '"/>').join('') +
    ang.map((_, k) => { const [x, y] = pt(1, k); return '<line class="au-axis" x1="110" y1="110" x2="' + x + '" y2="' + y + '"/>'; }).join('') +
    '<circle class="au-scan" cx="110" cy="110" r="74"/>' +
    '<polygon class="au-shape" fill="url(#auG)" points="' + poly(0) + '"/>' +
    ang.map(() => '<circle class="au-dot" r="4" cx="110" cy="110"/>').join('') +
    names.map((n, k) => '<text class="au-lbl" x="' + pos[k][0] + '" y="' + pos[k][1] + '" text-anchor="' + pos[k][2] + '">' + n + '</text>').join('') +
    '</svg>';
  side.insertBefore(radar, side.firstChild);
  const shape = radar.querySelector('.au-shape'), dots = radar.querySelectorAll('.au-dot');
  let curV = [0, 0, 0, 0], raf;
  function draw() {
    const tgt = [...au.querySelectorAll('.au-stat b')].map((b) => (+b.textContent || 0) / 100);
    const from = curV.slice(), t0 = performance.now();
    cancelAnimationFrame(raf);
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - p, 3);
      curV = from.map((f, k) => f + (tgt[k] - f) * e);
      shape.setAttribute('points', ang.map((_, k) => pt(curV[k], k).join(',')).join(' '));
      dots.forEach((d, k) => { const [x, y] = pt(curV[k], k); d.setAttribute('cx', x); d.setAttribute('cy', y); });
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  new MutationObserver(draw).observe(au.querySelector('#au-gets'), { childList: true });
  draw();
})();

/* Mapa do ecossistema: blocos de encaixe 3D + base de montagem */
(function () {
  const eco = document.querySelector('.eco');
  const map = eco && eco.querySelector('.eco-map');
  if (!map) return;
  eco.classList.add('eco-brick');
  const COL = {
    'google-ads': 'a', 'meta-ads': 'a', 'seo-estrategico': 'a', 'gestao-redes-sociais': 'a',
    'sites-institucionais': 'b', 'landing-pages': 'b',
    'crm-comercial': 'c', 'automacao-e-ia': 'c', 'business-intelligence': 'c'
  };
  const nodes = {};
  map.querySelectorAll('.eco-n').forEach((n) => {
    nodes[n.dataset.id] = n;
    n.classList.add('bk', 'bk-' + (COL[n.dataset.id] || 'a'));
    const s = document.createElement('i');
    s.className = 'bk-studs'; s.setAttribute('aria-hidden', 'true');
    n.appendChild(s);
  });
  // Base de montagem
  const base = document.createElement('div');
  base.className = 'bk-base';
  base.innerHTML = '<div class="bk-base-head"><b>Sua estrutura</b><span class="bk-base-n">0 peças encaixadas</span></div><div class="bk-plate" aria-live="polite"><span class="bk-empty">Clique numa peça do mapa para encaixá-la aqui</span></div>';
  map.parentNode.insertBefore(base, map.nextSibling);
  const plate = base.querySelector('.bk-plate'), cnt = base.querySelector('.bk-base-n'), empty = base.querySelector('.bk-empty');
  const order = { a: 0, b: 1, c: 2 };
  let prev = [];
  document.addEventListener('sp:change', (e) => {
    const ids = e.detail.filter((id) => nodes[id]);
    ids.sort((x, y) => order[COL[x]] - order[COL[y]]);
    const added = ids.filter((id) => !prev.includes(id));
    plate.querySelectorAll('.bk-piece').forEach((p) => { if (!ids.includes(p.dataset.id)) { p.classList.add('out'); setTimeout(() => p.remove(), 300); } });
    ids.forEach((id) => {
      let p = plate.querySelector('.bk-piece[data-id="' + id + '"]:not(.out)');
      if (!p) {
        p = document.createElement('button');
        p.type = 'button';
        p.className = 'bk-piece bk bk-' + COL[id];
        p.dataset.id = id;
        const ic = nodes[id].querySelector('.eco-ic');
        p.innerHTML = (ic ? ic.outerHTML : '') + '<span>' + nodes[id].textContent.trim() + '</span><i class="bk-studs" aria-hidden="true"></i>';
        p.setAttribute('aria-label', 'Remover ' + nodes[id].textContent.trim());
        p.addEventListener('click', () => window.SP && SP.toggle(id));
      }
      plate.appendChild(p);
    });
    added.forEach((id, i) => { const p = plate.querySelector('.bk-piece[data-id="' + id + '"]'); if (p) { p.style.animationDelay = (i * 80) + 'ms'; p.classList.add('drop'); } });
    empty.hidden = ids.length > 0;
    cnt.textContent = ids.length + (ids.length === 1 ? ' peça encaixada' : ' peças encaixadas');
    const cols = new Set(ids.map((id) => COL[id]));
    base.classList.toggle('full', cols.size === 3);
    if (base.classList.contains('full')) cnt.textContent += ' · estrutura completa!';
    if (added.length) { base.classList.remove('snap'); void base.offsetWidth; base.classList.add('snap'); }
    prev = ids;
  });
})();

/* Cases: prévia ao vivo (computador + celular) e visualizador */
(function () {
  const grid = document.getElementById('portfolio-grid');
  if (!grid) return;
  const D = (window.SITEPRO_DATA || {}).portfolio || [];
  let scaleRaf = 0;
  const scale = () => {
    if (scaleRaf) return;
    scaleRaf = requestAnimationFrame(() => {
      scaleRaf = 0;
      const vps = [...grid.querySelectorAll('.pf-vp')];
      const vals = vps.map((vp) => (vp.clientWidth / (vp.classList.contains('pf-vp-m') ? 390 : 1280)).toFixed(4));
      vps.forEach((vp, idx) => vp.style.setProperty('--s', vals[idx]));
    });
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.querySelectorAll('.pf-vp[data-iframe-src]').forEach((vp) => {
      const f = document.createElement('iframe');
      f.src = vp.dataset.iframeSrc;
      f.title = vp.dataset.iframeTitle || 'Prévia do site';
      f.tabIndex = -1;
      f.loading = 'lazy';
      vp.removeAttribute('data-iframe-src');
      f.addEventListener('load', () => vp.classList.add('ok'), { once: true });
      vp.appendChild(f);
    });
    io.unobserve(e.target);
  }), { rootMargin: '250px' });
  const hook = () => { scale(); grid.querySelectorAll('.pf-card').forEach((c) => io.observe(c)); };
  new ResizeObserver(scale).observe(grid);
  document.addEventListener('pf:render', hook);
  new MutationObserver(hook).observe(grid, { childList: true });
  hook();

  // Visualizador
  const v = document.createElement('div');
  v.className = 'pfv'; v.hidden = true;
  v.innerHTML = '<div class="pfv-bg"></div><div class="pfv-box" role="dialog" aria-modal="true" aria-label="Visualizar site"><div class="pfv-top"><span class="pf-logo pfv-logo"></span><div class="pfv-t"><b></b><small></small></div><div class="pfv-sw" role="group" aria-label="Dispositivo"><button type="button" data-d="d" aria-pressed="true">Computador</button><button type="button" data-d="m" aria-pressed="false">Celular</button></div><a class="pfv-go" href="#portfolio" target="_blank" rel="noopener">Abrir site ↗</a><button type="button" class="pfv-x" aria-label="Fechar">×</button></div><div class="pfv-stage"><div class="pfv-frame"><iframe title="Prévia do site"></iframe></div></div></div>';
  document.body.appendChild(v);
  const fr = v.querySelector('iframe'), frame = v.querySelector('.pfv-frame');
  let back;
  const setD = (d) => { frame.classList.toggle('m', d === 'm'); v.querySelectorAll('.pfv-sw button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.d === d)); };
  const close = () => { v.classList.remove('open'); setTimeout(() => { v.hidden = true; fr.src = 'about:blank'; }, 250); document.documentElement.style.overflow = ''; if (back) back.focus(); };
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pf-view]'); if (!b) return;
    const p = D.find((x) => x.id === b.dataset.pfView); if (!p) return;
    back = b;
    const card = b.closest('.pf-card');
    v.querySelector('.pfv-logo').textContent = card.querySelector('.pf-logo').textContent;
    v.querySelector('.pfv-t b').textContent = p.name;
    v.querySelector('.pfv-t small').textContent = p.catLabel;
    v.querySelector('.pfv-go').href = p.url;
    setD(innerWidth < 700 ? 'm' : 'd');
    fr.src = p.url;
    v.hidden = false; requestAnimationFrame(() => v.classList.add('open'));
    document.documentElement.style.overflow = 'hidden';
    v.querySelector('.pfv-x').focus();
  });
  v.querySelectorAll('.pfv-sw button').forEach((b) => b.addEventListener('click', () => setD(b.dataset.d)));
  v.querySelector('.pfv-bg').addEventListener('click', close);
  v.querySelector('.pfv-x').addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !v.hidden) close(); });
})();
