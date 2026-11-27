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

    portfolioGrid.innerHTML = visible.map((p, idx) => `
      <article class="model-card">
        <div>
          <div class="model-top">
            <span class="model-num">${p.id || String(idx + 1).padStart(2, '0')}</span>
            <span class="model-cat">${p.catLabel}</span>
          </div>
          <h3>${p.name}</h3>
          <p>Projeto estratégico personalizado desenvolvido para fortalecer presença digital e geração de oportunidades.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${p.url ? `<a href="${p.url}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Visitar projeto ↗</a>` : ''}
          <button type="button" class="btn btn-lime btn-sm" data-open-modal="modal-novos-clientes">Quero um assim</button>
        </div>
      </article>
    `).join('');

    portfolioGrid.querySelectorAll('[data-open-modal]').forEach((t) => {
      t.addEventListener('click', () => openModal(t.dataset.openModal));
    });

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

  /* ─── 4. Acordeão do FAQ ─── */
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((el) => el.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ─── 5. Controle Genérico de Modais ─── */
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(el) {
    if (!el) return;
    el.classList.remove('open');
    if (!document.querySelector('.modal-backdrop.open')) {
      document.body.style.overflow = '';
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => openModal(trigger.dataset.openModal));
  });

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

  /* ─── 7. Formulários ─── */
  function bindForm(formId, feedbackId, msgBuilder) {
    const form = document.getElementById(formId);
    const fb = document.getElementById(feedbackId);
    if (!form || !fb) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const fd = new FormData(form);
      fb.textContent = msgBuilder(fd);
      fb.classList.add('show');
      form.reset();
    });
  }

  bindForm('form-solucao', 'sol-form-feedback', (fd) =>
    `Solicitação enviada para ${fd.get('nome')} (${fd.get('solucao')}). Nossa equipe comercial entrará em contato pelo WhatsApp informado.`
  );
  bindForm('form-novos-clientes', 'novos-form-feedback', (fd) =>
    `Obrigado, ${fd.get('nome')}! Recebemos suas informações para atendimento consultivo pelo WhatsApp Comercial (11) 93041-1722.`
  );
  bindForm('form-clientes-ativos', 'ativos-form-feedback', (fd) =>
    `Solicitação de suporte registrada para ${fd.get('nome')}. Encaminhada ao canal exclusivo de Clientes Ativos (11) 91405-9536.`
  );

  /* ─── 8. Menu Mobile & Cookies ─── */
  const menuBtn = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.style.display === 'flex';
      mobileNav.style.display = open ? 'none' : 'flex';
    });
    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => { mobileNav.style.display = 'none'; });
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
