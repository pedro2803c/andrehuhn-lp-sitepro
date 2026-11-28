/* ============================================================
   SUA ESTRUTURA — torre 3D de peças de encaixe
   Cada solução adicionada ao plano vira uma peça 3D que cai e
   encaixa no topo da torre. Peças alternam 90° (amarração).
   ============================================================ */
import * as THREE from 'three';

const base = document.querySelector('.bk-base');
const map = document.querySelector('.eco-map');
if (base && map) init();

function init() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COL = {
    'google-ads': 'a', 'meta-ads': 'a', 'seo-estrategico': 'a', 'gestao-redes-sociais': 'a',
    'sites-institucionais': 'b', 'landing-pages': 'b',
    'crm-comercial': 'c', 'automacao-e-ia': 'c', 'business-intelligence': 'c'
  };
  const HEX = { a: 0x1a73e8, b: 0x0fa5c9, c: 0x16a36a };
  const names = {};
  const icons = {};
  map.querySelectorAll('.eco-n').forEach((n) => { names[n.dataset.id] = n.textContent.trim(); const p = n.querySelector('.eco-ic path'); if (p) icons[n.dataset.id] = p.getAttribute('d'); });

  const wrap = document.createElement('div');
  wrap.className = 'tw-wrap';
  wrap.innerHTML = '<canvas class="tw-cv" aria-hidden="true"></canvas><div class="tw-hint">Adicione soluções e veja sua torre ser construída</div><div class="tw-lvl"><b>0</b><span>andares</span></div>';
  base.insertBefore(wrap, base.querySelector('.bk-plate'));
  base.classList.add('tw-on');
  const canvas = wrap.querySelector('canvas');
  const hint = wrap.querySelector('.tw-hint');
  const lvl = wrap.querySelector('.tw-lvl b');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);

  scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x0b1f42, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(6, 12, 8);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x33c5ff, 1.2);
  rim.position.set(-8, 4, -6);
  scene.add(rim);

  const world = new THREE.Group();
  scene.add(world);

  // Placa base com pinos
  const plateMat = new THREE.MeshStandardMaterial({ color: 0x3a4657, roughness: 0.5, metalness: 0.1 });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 8), plateMat);
  plate.position.y = -0.2;
  world.add(plate);
  const studGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.22, 20);
  const pstuds = new THREE.InstancedMesh(studGeo, plateMat, 64);
  const m4 = new THREE.Matrix4();
  let k = 0;
  for (let x = 0; x < 8; x++) for (let z = 0; z < 8; z++) { m4.makeTranslation(x - 3.5, 0.11, z - 3.5); pstuds.setMatrixAt(k++, m4); }
  world.add(pstuds);
  // Anel luminoso
  const ring = new THREE.Mesh(new THREE.RingGeometry(4.6, 4.8, 64), new THREE.MeshBasicMaterial({ color: 0x33c5ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.39;
  world.add(ring);

  const H = 1.2;
  function labelTex(text, w, h, color, iconD, iconOnly) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    const col = '#' + color.toString(16).padStart(6, '0');
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.18)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const icon = (cx, cy, r) => {
      g.fillStyle = 'rgba(255,255,255,.95)';
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      if (!iconD) return;
      const s = (r * 1.25) / 24;
      g.save(); g.translate(cx - 12 * s, cy - 12 * s); g.scale(s, s);
      g.fillStyle = col; g.fill(new Path2D(iconD)); g.restore();
    };
    if (iconOnly) { icon(w / 2, h / 2, h * 0.34); }
    else {
      const r = h * 0.28, ix = h * 0.2 + r;
      icon(ix, h / 2, r);
      g.fillStyle = '#fff';
      const avail = w - (ix + r) - h * 0.2;
      let fs = Math.round(h * 0.36);
      g.font = '700 ' + fs + 'px Inter, system-ui, sans-serif';
      while (g.measureText(text).width > avail && fs > 10) { fs -= 2; g.font = '700 ' + fs + 'px Inter, system-ui, sans-serif'; }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, ix + r + avail / 2 + h * 0.06, h / 2 + 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function makeBrick(id) {
    const color = HEX[COL[id]] || HEX.a;
    const plain = new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.05 });
    const long = new THREE.MeshStandardMaterial({ map: labelTex(names[id] || '', 512, 154, color, icons[id]), roughness: 0.32 });
    const short = new THREE.MeshStandardMaterial({ map: labelTex('', 256, 154, color, icons[id], true), roughness: 0.32 });
    // ordem das faces: +x, -x, +y, -y, +z, -z
    const body = new THREE.Mesh(new THREE.BoxGeometry(4, H, 2), [short, short, plain, plain, long, long]);
    const g = new THREE.Group();
    g.add(body);
    const studs = new THREE.InstancedMesh(studGeo, plain, 8);
    let i = 0;
    for (let x = 0; x < 4; x++) for (let z = 0; z < 2; z++) { m4.makeTranslation(x - 1.5, H / 2 + 0.11, z - 0.5); studs.setMatrixAt(i++, m4); }
    g.add(studs);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 }));
    g.add(edges);
    g.userData = { id, mats: [plain, long, short] };
    return g;
  }

  let stack = []; // {id, obj, from, to, t0}
  const tower = new THREE.Group();
  world.add(tower);
  const ease = (t) => { // quique ao encaixar
    if (t < 0.7) { const u = t / 0.7; return u * u; }
    const u = (t - 0.7) / 0.3; return 1 - Math.sin(u * Math.PI) * 0.08 * (1 - u);
  };

  function layout() {
    stack.forEach((s, i) => {
      const y = H / 2 + i * H;
      if (Math.abs(s.to - y) > 1e-3) { s.from = s.obj.position.y; s.to = y; s.t0 = performance.now(); s.dur = 450; }
      s.obj.rotation.y = (i % 2) * Math.PI / 2;
    });
  }

  function sync(ids) {
    const keep = ids.filter((id) => COL[id]);
    // remove
    stack = stack.filter((s) => {
      if (keep.includes(s.id)) return true;
      tower.remove(s.obj);
      s.obj.traverse((o) => { if (o.geometry && o.geometry !== studGeo) o.geometry.dispose(); });
      s.obj.userData.mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      return false;
    });
    // add
    const now = performance.now();
    let n = 0;
    keep.forEach((id) => {
      if (stack.some((s) => s.id === id)) return;
      const obj = makeBrick(id);
      const i = stack.length;
      const to = H / 2 + i * H;
      obj.position.y = to + 9;
      obj.rotation.y = (i % 2) * Math.PI / 2;
      tower.add(obj);
      stack.push({ id, obj, from: to + 9, to, t0: now + n * 220, dur: reduce ? 1 : 750, fresh: true });
      n++;
    });
    layout();
    hint.hidden = stack.length > 0;
    lvl.textContent = stack.length;
    kick();
  }

  // tamanho
  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(wrap);
  resize();

  let camY = 3, visible = false, running = false, last = performance.now();
  function frame(t) {
    const dt = Math.min(50, t - last); last = t;
    let busy = false;
    stack.forEach((s) => {
      if (s.t0 == null) return;
      const p = Math.max(0, Math.min(1, (t - s.t0) / s.dur));
      s.obj.position.y = s.from + (s.to - s.from) * (s.fresh ? ease(p) : 1 - Math.pow(1 - p, 3));
      if (p < 1) busy = true;
      else { if (s.fresh) flash(); s.t0 = null; s.fresh = false; }
    });
    if (!reduce) world.rotation.y += dt * 0.00025;
    const top = Math.max(1, stack.length) * H;
    const ty = top * 0.5 + 0.6;
    camY += (ty - camY) * 0.06;
    const dist = 10 + top * 0.75;
    camera.position.set(dist * 0.72, camY + dist * 0.42, dist * 0.72);
    camera.lookAt(0, camY - 0.6, 0);
    ring.material.opacity += (0.25 - ring.material.opacity) * 0.08;
    renderer.render(scene, camera);
    if (visible && (!reduce || busy)) requestAnimationFrame(frame); else running = false;
  }
  function flash() { ring.material.opacity = 1; base.classList.remove('snap'); void base.offsetWidth; base.classList.add('snap'); }
  function kick() { if (!running && visible) { running = true; last = performance.now(); requestAnimationFrame(frame); } else if (!visible) renderer.render(scene, camera); }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '100px' }).observe(wrap);

  document.addEventListener('sp:change', (e) => sync(e.detail));
  if (window.SP) sync(Object.keys(COL).filter((id) => SP.has(id)));
}
