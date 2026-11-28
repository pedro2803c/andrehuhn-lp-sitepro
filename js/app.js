/* ============================================================
   INTERAÇÕES DA PÁGINA INICIAL (ESTRUTURA ANDREHUHN + VISUAL SITEPRO)
   ============================================================ */

(function () {
  'use strict';

  const data = window.SITEPRO_DATA || { solutions: [], portfolio: [], testimonials: [] };

  /* ─── 1. Renderização e Filtro de Soluções (18 cards) ─── */
  const solutionsGrid = document.getElementById('solutions-grid');
  const solutionFilters = document.querySelectorAll('[data-solution-filter]');

  function renderSolutions(filter = 'all') {
    if (!solutionsGrid) return;
    const list = filter === 'all'
      ? data.solutions
      : data.solutions.filter((s) => s.category === filter);

    solutionsGrid.innerHTML = list.map((s) => `
      <article class="solution-card ${s.featured ? 'featured' : ''}" data-sol="${s.id}">
        <div>
          <span class="solution-tag">${s.tag}</span>
          <h3>${s.title}</h3>
          <p>${s.summary}</p>
        </div>
        <div>
          ${s.ctaUrl
            ? `<a href="${s.ctaUrl}" class="btn btn-lime btn-sm">${s.ctaLabel || 'Fazer Diagnóstico Gratuito'}</a>`
            : `<button type="button" class="btn btn-outline btn-sm" data-open-solution="${s.id}">Quero Essa Solução</button>`
          }
        </div>
      </article>
    `).join('');

    solutionsGrid.querySelectorAll('[data-open-solution]').forEach((btn) => {
      btn.addEventListener('click', () => openSolutionModal(btn.dataset.openSolution));
    });
  }

  solutionFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      solutionFilters.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderSolutions(btn.dataset.solutionFilter);
    });
  });

  renderSolutions('all');

  /* ─── 2. Renderização e Filtro de Portfólio (Cases de Sucesso) ─── */
  const portfolioGrid = document.getElementById('portfolio-grid');
  const modelFilters = document.querySelectorAll('[data-model-filter]');
  const showMoreBtn = document.getElementById('btn-more-portfolio');
  let showAllPortfolio = false;
  let activePortfolioFilter = 'all';

  function renderPortfolio() {
    if (!portfolioGrid) return;
    const filtered = activePortfolioFilter === 'all'
      ? data.portfolio
      : data.portfolio.filter((p) => p.cat === activePortfolioFilter);
    const visible = showAllPortfolio ? filtered : filtered.slice(0, 9);

    const ini = (n) => n.split(/\s+/).filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
    portfolioGrid.innerHTML = visible.map((p, idx) => `
      <article class="pf-card" data-pf="${p.id}">
        <div class="pf-shot">
          <div class="pf-chips"><span class="pf-chip pf-n">${p.id || String(idx + 1).padStart(2, '0')}</span><span class="pf-chip pf-cat">${p.catLabel}</span></div>
          <span class="pf-chip pf-dev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v10H4zM2 17h20v2H2z"/></svg>Desktop + mobile</span>
          <div class="pf-desk" aria-hidden="true"><div class="pf-bar"><i></i><i></i><i></i><span>${host(p.url)}</span></div><div class="pf-vp pf-vp-d ok"><img class="pf-img" src="assets/cases/${p.id}-d.webp" alt="" width="640" height="400" loading="lazy" decoding="async"></div></div>
          <div class="pf-phone" aria-hidden="true"><div class="pf-vp pf-vp-m ok"><img class="pf-img" src="assets/cases/${p.id}-m.webp" alt="" width="240" height="480" loading="lazy" decoding="async"></div></div>
        </div>
        <div class="pf-body">
          <div class="pf-head"><span class="pf-logo" aria-hidden="true">${ini(p.name)}</span><div><h3>${p.name}</h3><small>${host(p.url)}</small></div></div>
          <p>${p.desc || ''}</p>
          <button type="button" class="pf-view" data-pf-view="${p.id}">Visualizar site <span aria-hidden="true">↗</span></button>
        </div>
      </article>
    `).join('');
    document.dispatchEvent(new CustomEvent('pf:render'));

    if (showMoreBtn) {
      showMoreBtn.style.display = filtered.length > 9 && !showAllPortfolio ? 'inline-flex' : 'none';
    }
  }

  modelFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      modelFilters.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activePortfolioFilter = btn.dataset.modelFilter;
      showAllPortfolio = false;
      renderPortfolio();
    });
  });

  if (showMoreBtn) {
    showMoreBtn.addEventListener('click', () => {
      showAllPortfolio = true;
      renderPortfolio();
    });
  }

  renderPortfolio();

  /* ─── 3. Renderização de Depoimentos ─── */
  const depGrid = document.getElementById('depoimentos-grid');
  if (depGrid && data.testimonials.length) {
    depGrid.innerHTML = data.testimonials.map((t) => `
      <article class="trust-card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; font-size:0.8rem; font-weight:700;">
          <span style="background:var(--lime); color:#FFFFFF; padding:3px 10px; border-radius:999px;">✓ Cliente Verificado</span>
          <span>★★★★★</span>
        </div>
        <p style="margin-bottom:14px;">“${t.text}”</p>
        <strong style="display:block; font-family:var(--font-heading); font-size:0.98rem;">${t.author}</strong>
        <span style="font-size:0.82rem; color:var(--mut);">${t.role}</span>
      </article>
    `).join('');
  }

  /* ─── 4. Acordeão do FAQ (com aria-expanded) ─── */
  document.querySelectorAll('.faq-q').forEach((btn) => {
    const item = btn.closest('.faq-item');
    btn.setAttribute('aria-expanded', item.classList.contains('open') ? 'true' : 'false');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((el) => {
        el.classList.remove('open');
        const q = el.querySelector('.faq-q');
        if (q) q.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ─── 5. Controle Genérico de Modais (com foco acessível) ─── */
  let lastFocusedEl = null;
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    lastFocusedEl = document.activeElement;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
    const focusTarget = el.querySelector('input:not([type="hidden"]), select, textarea, .modal-close');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 40);
  }

  function closeModal(el) {
    if (!el) return;
    el.classList.remove('open');
    if (!document.querySelector('.modal-backdrop.open')) {
      document.body.style.overflow = '';
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => openModal(trigger.dataset.openModal));
  });

  document.querySelectorAll('[data-switch-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const current = trigger.closest('.modal-backdrop');
      if (current) current.classList.remove('open');
      openModal(trigger.dataset.switchModal);
    });
  });

  const privModal = document.getElementById('modal-manage-privacy');
  if (privModal) {
    const cbA = document.getElementById('priv-analytics');
    const cbM = document.getElementById('priv-marketing');
    try {
      const saved = JSON.parse(localStorage.getItem('sitepro_privacy_prefs') || 'null');
      if (saved) { if (cbA) cbA.checked = !!saved.analytics; if (cbM) cbM.checked = !!saved.marketing; }
    } catch (e) {}
    const savePrefs = (analytics, marketing) => {
      if (cbA) cbA.checked = analytics;
      if (cbM) cbM.checked = marketing;
      try {
        localStorage.setItem('sitepro_privacy_prefs', JSON.stringify({ essential: true, analytics, marketing }));
        localStorage.setItem('sitepro_cookie_consent', 'accepted');
      } catch (e) {}
      const banner = document.getElementById('cookie-banner');
      if (banner) banner.classList.remove('show');
      closeModal(privModal);
    };
    document.getElementById('priv-save')?.addEventListener('click', () => savePrefs(!!cbA?.checked, !!cbM?.checked));
    document.getElementById('priv-accept-all')?.addEventListener('click', () => savePrefs(true, true));
  }

  document.querySelectorAll('.yt-facade[data-yt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.yt;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      iframe.title = btn.getAttribute('aria-label') || 'Vídeo depoimento';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      btn.replaceWith(iframe);
    }, { once: true });
  });

  const hxPipe = document.getElementById('hx-pipe');
  if (hxPipe && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const pills = [...hxPipe.querySelectorAll('.hx-pill')];
    const lists = pills.map((p) => (p.dataset.alts || '').split('|').filter(Boolean));
    const idxs = pills.map(() => 0);
    let step = 0;
    setInterval(() => {
      step = (step + 1) % pills.length;
      pills.forEach((p, i) => p.classList.toggle('is-on', i === step));
      const list = lists[step];
      const sp = pills[step].querySelector('span');
      if (sp && list.length > 1) {
        idxs[step] = (idxs[step] + 1) % list.length;
        sp.classList.add('hx-swap');
        setTimeout(() => { sp.textContent = list[idxs[step]]; sp.classList.remove('hx-swap'); }, 180);
      }
    }, 2200);
  }

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
    const closeBtn = backdrop.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', () => closeModal(backdrop));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach(closeModal);
    }
  });

  /* ─── 6. Modal de Solução (Wizard) ─── */
  function openSolutionModal(solId) {
    const sol = data.solutions.find((s) => s.id === solId) || data.solutions[0];
    if (!sol) return;
    document.getElementById('sol-modal-tag').textContent = sol.tag;
    document.getElementById('sol-modal-title').textContent = sol.title;
    document.getElementById('sol-modal-summary').textContent = sol.summary;
    document.getElementById('sol-modal-list').innerHTML = sol.deliverables
      .map((item) => `<li>✓ ${item}</li>`)
      .join('');
    const hiddenInput = document.getElementById('sol-input-selected');
    if (hiddenInput) hiddenInput.value = sol.title;
    const fb = document.getElementById('sol-form-feedback');
    if (fb) fb.classList.remove('show');
    openModal('modal-solucao');
  }

  /* ─── 7. Formulários (máscara BR, validação, anti-duplicação e handoff WhatsApp) ─── */
  function maskPhoneBR(val) {
    const d = String(val || '').replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  document.querySelectorAll('input[name="whatsapp"]').forEach((inp) => {
    inp.setAttribute('inputmode', 'tel');
    inp.setAttribute('autocomplete', 'tel');
    inp.addEventListener('input', () => {
      inp.value = maskPhoneBR(inp.value);
      inp.setCustomValidity('');
    });
  });

  function bindForm(formId, feedbackId, waNumber, waTextBuilder, msgBuilder) {
    const form = document.getElementById(formId);
    const fb = document.getElementById(feedbackId);
    if (!form || !fb) return;

    // Honeypot anti-spam oculto
    const hp = document.createElement('input');
    hp.type = 'text';
    hp.name = '_hp_website';
    hp.tabIndex = -1;
    hp.autocomplete = 'off';
    hp.setAttribute('aria-hidden', 'true');
    hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0;';
    form.appendChild(hp);

    let submitting = false;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (submitting) return;
      if (hp.value) return; // bloqueio anti-spam

      const whatsInput = form.querySelector('input[name="whatsapp"]');
      if (whatsInput) {
        const digits = whatsInput.value.replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 11) {
          whatsInput.setCustomValidity('Informe um WhatsApp válido com DDD (10 ou 11 dígitos).');
          whatsInput.reportValidity();
          return;
        }
        whatsInput.setCustomValidity('');
      }

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      submitting = true;
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Abrindo WhatsApp...';
      }

      const fd = new FormData(form);
      const waText = encodeURIComponent(waTextBuilder(fd));
      const waUrl = `https://wa.me/${waNumber}?text=${waText}`;

      fb.innerHTML = `${msgBuilder(fd)} <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; font-weight:800; margin-left:6px;">Abrir WhatsApp agora ↗</a>`;
      fb.classList.add('show');
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      form.reset();

      setTimeout(() => {
        submitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }, 2000);
    });
  }

  bindForm(
    'form-solucao',
    'sol-form-feedback',
    '5511943935206',
    (fd) => `Olá! Vim pelo site e tenho interesse em ${fd.get('solucao')}.\nNome: ${fd.get('nome')}\nCargo: ${fd.get('cargo')}\nEmpresa: ${fd.get('empresa')}\nWhatsApp: ${fd.get('whatsapp')}\nE-mail: ${fd.get('email')}\nPrazo: ${fd.get('prazo')}`,
    (fd) => `Solicitação preparada para ${fd.get('nome')} (${fd.get('solucao')}).`
  );
  bindForm(
    'form-novos-clientes',
    'novos-form-feedback',
    '5511943935206',
    (fd) => `Olá! Vim pelo site e gostaria de atendimento consultivo.\nNome: ${fd.get('nome')}\nEmpresa: ${fd.get('empresa')}\nSolução: ${fd.get('solucao')}\nWhatsApp: ${fd.get('whatsapp')}\nE-mail: ${fd.get('email')}${fd.get('descricao') ? `\nDetalhes: ${fd.get('descricao')}` : ''}`,
    (fd) => `Obrigado, ${fd.get('nome')}! Sua mensagem comercial está pronta.`
  );
  bindForm(
    'form-clientes-ativos',
    'ativos-form-feedback',
    '5511943935206',
    (fd) => `Olá! Sou cliente ativo e preciso de suporte.\nNome: ${fd.get('nome')}\nWhatsApp: ${fd.get('whatsapp')}\nAssunto: ${fd.get('assunto')}\nSolução: ${fd.get('solucao')}\nDescrição: ${fd.get('descricao')}`,
    (fd) => `Chamado de suporte preparado para ${fd.get('nome')}.`
  );

  /* ─── 8. Menu Mobile & Cookies ─── */
  const menuBtn = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    const setMenuOpen = (isOpen) => {
      mobileNav.style.display = isOpen ? 'flex' : 'none';
      menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    };
    menuBtn.addEventListener('click', () => {
      setMenuOpen(mobileNav.style.display !== 'flex');
    });
    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => setMenuOpen(false));
    });
  }

  const cookieBanner = document.getElementById('cookie-banner');
  const acceptCookies = document.getElementById('cookie-accept');
  if (cookieBanner && !localStorage.getItem('sitepro_cookies_ok')) {
    cookieBanner.classList.add('show');
  }
  if (acceptCookies) {
    acceptCookies.addEventListener('click', () => {
      localStorage.setItem('sitepro_cookies_ok', '1');
      cookieBanner.classList.remove('show');
    });
  }

  /* ─── 9. Efeitos de Animação (Inspiração V4 Company) ─── */
  // 9.1 Barra de progresso de rolagem
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
        progressBar.style.width = `${pct}%`;
        ticking = false;
      });
    }, { passive: true });
  }

  // 9.2 Scroll reveal em cascata (IntersectionObserver)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = document.querySelectorAll(
    '.section-head, .authority-card, .pain-card, .step-card, .audience-card, .timeline-item, .contact-card, .about-photo-card, .transition-banner, .final-cta'
  );
  if (!reduceMotion && 'IntersectionObserver' in window) {
    revealTargets.forEach((el, idx) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${(idx % 4) * 65}ms`;
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((el) => io.observe(el));
  }

  // 9.3 Contadores animados nos cards de Autoridade
  const authNums = document.querySelectorAll('#autoridade .authority-card strong');
  if (!reduceMotion && authNums.length && 'IntersectionObserver' in window) {
    const numIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const raw = el.textContent.trim();
        const match = raw.match(/[\d.,]+/);
        if (!match) return;
        const numStr = match[0];
        const target = parseFloat(numStr.replace(/\./g, '').replace(',', '.'));
        const isDecimal = numStr.includes('.');
        const isThousand = raw.includes('1.000');
        const prefix = raw.slice(0, match.index);
        const suffix = raw.slice(match.index + numStr.length);
        const start = performance.now();
        const dur = 1100;
        function tick(now) {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const cur = target * eased;
          let formatted;
          if (isThousand) {
            formatted = Math.round(cur).toLocaleString('pt-BR');
          } else if (isDecimal && target < 10) {
            formatted = cur.toFixed(1);
          } else {
            formatted = String(Math.round(cur));
          }
          el.textContent = `${prefix}${formatted}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = raw;
        }
        requestAnimationFrame(tick);
        numIO.unobserve(el);
      });
    }, { threshold: 0.4 });
    authNums.forEach((el) => numIO.observe(el));
  }

  // 9.4 Destaque rotativo suave nos chips do Hero
  const heroChips = Array.from(document.querySelectorAll('.hero-rotator .chip'));
  if (heroChips.length > 1) {
    let chipIdx = 0;
    let chipTimer = !reduceMotion ? setInterval(() => {
      heroChips[chipIdx].classList.remove('active');
      chipIdx = (chipIdx + 1) % heroChips.length;
      heroChips[chipIdx].classList.add('active');
    }, 2200) : null;

    heroChips.forEach((chip, i) => {
      chip.style.cursor = 'pointer';
      chip.addEventListener('click', () => {
        if (chipTimer) clearInterval(chipTimer);
        heroChips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        chipIdx = i;
      });
    });
  }

  // 9.5 Controles do Carrossel de Depoimentos
  const depoTrack = document.getElementById('depoimentos-grid');
  const depoPrev = document.getElementById('depo-prev');
  const depoNext = document.getElementById('depo-next');
  if (depoTrack && depoPrev && depoNext) {
    depoPrev.addEventListener('click', () => depoTrack.scrollBy({ left: -380, behavior: 'smooth' }));
    depoNext.addEventListener('click', () => depoTrack.scrollBy({ left: 380, behavior: 'smooth' }));
  }
})();

/* Receber proposta (plano montado) abre o formulario antes do WhatsApp */
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('.sp-send');
  const modal = document.getElementById('modal-solucao');
  if (!a || !modal) return;
  e.preventDefault();
  const titles = [...document.querySelectorAll('.sp-chips [data-rm]')].map((b) => b.firstChild.textContent.trim());
  const set = (id, v, html) => { const el = document.getElementById(id); if (el) el[html ? 'innerHTML' : 'textContent'] = v; };
  set('sol-modal-tag', 'Seu plano');
  set('sol-modal-title', 'Receber proposta');
  set('sol-modal-summary', titles.length + (titles.length === 1 ? ' solução selecionada' : ' soluções selecionadas') + '. Preencha seus dados para receber a proposta.');
  set('sol-modal-list', titles.map((t) => '<li>✓ ' + t.replace(/</g, '&lt;') + '</li>').join(''), true);
  const hid = document.getElementById('sol-input-selected');
  if (hid) hid.value = 'Plano: ' + titles.join(', ');
  const fb = document.getElementById('sol-form-feedback');
  if (fb) fb.classList.remove('show');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  const f = modal.querySelector('input:not([type="hidden"])');
  if (f) setTimeout(() => f.focus(), 40);
}, true);
