/* Simulador "O sistema": o visitante liga as peças e vê o funil funcionar */
(() => {
  const root = document.getElementById('sistema');
  if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const toggles = $$('.sg-mod');
  const track = $('.sg-track');
  const stations = $$('.sg-st');
  const state = { traf: false, site: false, crm: false, auto: false };
  const fmt = (n) => Math.round(n).toLocaleString('pt-BR');

  // Números de um mês fictício, só para ilustrar o efeito de cada peça
  const calc = () => {
    const visitas = state.traf ? 1000 : 150;
    const leads = visitas * (state.site ? 0.06 : 0.015);
    const atendidos = leads * (state.crm ? 0.95 : 0.5);
    const vendas = atendidos * (state.auto ? 0.32 : 0.15);
    return { visitas, leads, perdidos: leads - atendidos, vendas };
  };

  const tips = {
    0: 'Comece ligando o <b>Tráfego</b>: sem ele, quase ninguém encontra sua empresa.',
    traf: 'Agora chega gente. Mas sem um bom <b>Site</b>, a maioria vai embora sem deixar contato.',
    site: 'Os contatos chegam. Sem <b>CRM</b>, metade é esquecida no WhatsApp ou na planilha.',
    crm: 'Nenhum lead se perde. Ligue a <b>Automação</b> para responder na hora e fechar mais.',
    all: '<b>Sistema completo!</b> Cada peça alimenta a outra, e a venda fica previsível.',
  };

  const update = () => {
    const on = Object.values(state).filter(Boolean).length;
    const r = calc();
    $('[data-k="visitas"]').textContent = fmt(r.visitas);
    $('[data-k="leads"]').textContent = fmt(r.leads);
    $('[data-k="perdidos"]').textContent = fmt(r.perdidos);
    $('[data-k="vendas"]').textContent = fmt(r.vendas);
    $('.sg-level b').textContent = on;
    $('.sg-xp i').style.width = (on / 4) * 100 + '%';
    const next = !state.traf ? 0 : !state.site ? 'traf' : !state.crm ? 'site' : !state.auto ? 'crm' : 'all';
    const t = on === 4 ? tips.all : next === 0 ? tips[0] : tips[next];
    $('.sg-tip').innerHTML = t;
    root.classList.toggle('sg-win', on === 4);
    stations.forEach((s) => s.classList.toggle('on', s.dataset.m === 'venda' ? on === 4 : state[s.dataset.m]));
  };

  toggles.forEach((b) => b.addEventListener('click', () => {
    const m = b.dataset.m;
    state[m] = !state[m];
    b.setAttribute('aria-pressed', state[m]);
    update();
  }));
  $('.sg-reset').addEventListener('click', () => {
    Object.keys(state).forEach((k) => (state[k] = false));
    toggles.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    update();
  });
  update();
  if (reduce) return;

  // Bolinhas = pessoas andando pelo funil. Em cada estação, podem se perder.
  const pos = [10, 30, 50, 70, 90]; // % das estações
  const pass = () => [
    state.traf ? 1 : 0.35, // chegar ao site
    state.site ? 0.55 : 0.18, // virar lead
    state.crm ? 0.95 : 0.45, // ser atendido
    state.auto ? 0.75 : 0.35, // fechar
  ];
  const spawn = () => {
    const d = document.createElement('i');
    d.className = 'sg-dot';
    d.style.left = pos[0] + '%';
    d.style.setProperty('--y', (Math.random() * 16 - 8).toFixed(1) + 'px');
    track.appendChild(d);
    const p = pass();
    let i = 0;
    const step = () => {
      if (i >= 4) { d.classList.add('won'); setTimeout(() => d.remove(), 900); return; }
      if (Math.random() > p[i]) { d.classList.add('lost'); setTimeout(() => d.remove(), 900); return; }
      i++;
      d.style.left = pos[i] + '%';
      if (i === 4) { const v = stations[4]; v.classList.remove('pop'); void v.offsetWidth; v.classList.add('pop'); }
      setTimeout(step, 900);
    };
    requestAnimationFrame(() => setTimeout(step, 400));
  };
  let timer = null;
  const loop = () => { spawn(); timer = setTimeout(loop, state.traf ? 380 : 1100); };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !timer) loop();
    else if (!e.isIntersecting) { clearTimeout(timer); timer = null; }
  }, { threshold: 0.15 }).observe(root);
})();
