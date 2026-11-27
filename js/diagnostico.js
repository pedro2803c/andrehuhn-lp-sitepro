/* ============================================================
   SITEPRO BRASIL — DIAGNÓSTICO EM 7 ETAPAS (SCORE 0 A 40)
   ============================================================ */

(function () {
  'use strict';

  const form = document.getElementById('diagnostico-form');
  if (!form) return;

  const steps = Array.from(document.querySelectorAll('.wizard-step'));
  const total = steps.length;
  const stepNumEl = document.getElementById('step-num');
  const stepPctEl = document.getElementById('step-pct');
  const progressFill = document.getElementById('progress-fill');
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const submitBtn = document.getElementById('btn-submit');

  let current = 0;

  function renderStep() {
    steps.forEach((s, i) => s.classList.toggle('active', i === current));
    const pct = Math.round(((current + 1) / total) * 100);
    if (stepNumEl) stepNumEl.textContent = String(current + 1);
    if (stepPctEl) stepPctEl.textContent = `${pct}%`;
    if (progressFill) progressFill.style.width = `${pct}%`;
    prevBtn.style.visibility = current === 0 ? 'hidden' : 'visible';
    nextBtn.style.display = current === total - 1 ? 'none' : 'inline-flex';
    submitBtn.style.display = current === total - 1 ? 'inline-flex' : 'none';
  }

  function validateCurrent() {
    const active = steps[current];
    const fields = active.querySelectorAll('input[required], select[required], textarea[required]');
    for (const f of fields) {
      if (f.type === 'radio') {
        const group = active.querySelectorAll(`input[name="${f.name}"]`);
        if (!Array.from(group).some((r) => r.checked)) {
          f.reportValidity();
          return false;
        }
      } else if (!f.checkValidity()) {
        f.reportValidity();
        return false;
      }
    }
    return true;
  }

  nextBtn.addEventListener('click', () => {
    if (!validateCurrent()) return;
    if (current < total - 1) {
      current += 1;
      renderStep();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  prevBtn.addEventListener('click', () => {
    if (current > 0) {
      current -= 1;
      renderStep();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateCurrent()) return;

    const fd = new FormData(form);
    let score = 0;

    // Pontuação objetiva de 0 a 40 baseada nas respostas de maturidade digital
    const scoreMap = {
      tem_site: { ativo: 8, desatualizado: 4, nao: 0 },
      tem_gmn: { ativo: 6, nao: 1, nao_sei: 0 },
      redes_sociais: { ativo: 5, pouco: 2, nao: 0 },
      anuncios: { ambos: 6, um: 4, nao: 0 },
      email_profissional: { sim: 5, nao: 0 },
      processo_comercial: { padronizado: 5, parcial: 3, informal: 1 },
      prazo: { imediato: 5, trinta: 4, noventa: 2, pesquisando: 1 }
    };

    Object.entries(scoreMap).forEach(([key, map]) => {
      const val = fd.get(key);
      if (val && map[val] !== undefined) score += map[val];
    });

    const payload = {
      empresa: fd.get('empresa') || 'Sua empresa',
      nome: fd.get('nome') || '',
      segmento: fd.get('segmento') || '',
      score: Math.min(40, Math.max(0, score))
    };

    sessionStorage.setItem('sitepro_diagnostico_result', JSON.stringify(payload));
    window.location.href = 'obrigado.html';
  });

  renderStep();
})();
