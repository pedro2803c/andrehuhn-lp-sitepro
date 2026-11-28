/* ============================================================
   O SISTEMA — narrativa 3D guiada pela rolagem
   Objeto: quatro camadas (Automação, CRM, Tráfego, Site) que
   formam um único bloco. A rolagem conta a história em 5 momentos:
   01 surge montado · 02 cada camada se destaca · 03 abre (diagnóstico)
   04 conecta e acelera · 05 volta a ser um bloco só.
   Three.js renderiza; GSAP ScrollTrigger (scrub) dirige um único
   objeto de estado. Renderiza só com a seção visível.
   ============================================================ */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const section = document.getElementById('sistema');
const canvas = document.getElementById('s3-canvas');
const stage = document.getElementById('s3-stage');
const steps = [...document.querySelectorAll('#s3-steps .s3-step')];
const layerItems = [...document.querySelectorAll('.s3-layers li')];
const bar = document.getElementById('s3-bar');

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 960px)').matches;
const lowEnd = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2;

const hasGL = (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
})();

const goStatic = (noGL) => {
  section.classList.add('s3-static');
  if (noGL) section.classList.add('s3-nogl');
};

if (section && canvas) {
  if (!hasGL || lowEnd) goStatic(true);
  else init();
}

function init() {
  /* ---------- Renderer, cena e câmera ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(mobile ? 38 : 32, 1, 0.1, 50);

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 6, 5);
  const rim = new THREE.DirectionalLight(0x33c5ff, 1.6);
  rim.position.set(-5, 2, -4);
  scene.add(key, rim, new THREE.AmbientLight(0x8fb4ff, 0.25));

  /* ---------- Objeto: 4 camadas ---------- */
  const root = new THREE.Group();
  scene.add(root);
  const seg = mobile ? 2 : 4;
  const W = 2.2, H = 0.36;
  const slabGeo = new RoundedBoxGeometry(W, H, W, seg, 0.09);
  const stripGeo = new THREE.BoxGeometry(W * 0.56, 0.035, 0.02);
  const defs = [
    { color: 0x1b3a6b, metal: 0.35, rough: 0.32 }, // 0 Automação (base)
    { color: 0x0077cc, metal: 0.15, rough: 0.28 }, // 1 CRM
    { color: 0x33c5ff, metal: 0.05, rough: 0.3 },  // 2 Tráfego
    { color: 0xf4f3ef, metal: 0.0, rough: 0.42 },  // 3 Site (topo)
  ];
  const disposables = [slabGeo, stripGeo, envTex];
  const slabs = defs.map((d) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({ color: d.color, metalness: d.metal, roughness: d.rough, clearcoat: 0.5, clearcoatRoughness: 0.35, envMapIntensity: 0.9 });
    const mesh = new THREE.Mesh(slabGeo, mat);
    const stripMat = new THREE.MeshBasicMaterial({ color: 0x33c5ff, transparent: true, opacity: 0.25 });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(0, 0, W / 2 + 0.005);
    g.add(mesh, strip);
    root.add(g);
    disposables.push(mat, stripMat);
    return { g, mat, stripMat };
  });

  // Conexões entre camadas (aparecem no momento 04)
  const rodGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 8);
  const rodMat = new THREE.MeshBasicMaterial({ color: 0x33c5ff, transparent: true, opacity: 0.9 });
  const rods = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => {
    const r = new THREE.Mesh(rodGeo, rodMat);
    r.position.set(x * (W / 2 - 0.22), 0, z * (W / 2 - 0.22));
    root.add(r);
    return r;
  });
  const ringGeo = new THREE.TorusGeometry(1.9, 0.012, 8, mobile ? 64 : 128);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x33c5ff, transparent: true, opacity: 0 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  const ring2 = ring.clone();
  ring2.scale.setScalar(1.25);
  root.add(ring, ring2);
  disposables.push(rodGeo, rodMat, ringGeo, ringMat);

  // Faíscas: dados subindo e descendo pelas conexões (momento 04)
  const sparkGeo = new THREE.SphereGeometry(0.06, 10, 10);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xbff0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const sparks = [];
  rods.forEach((r, k) => {
    for (let j = 0; j < 2; j++) {
      const s = new THREE.Mesh(sparkGeo, sparkMat);
      s.position.x = r.position.x; s.position.z = r.position.z;
      s.userData = { off: (k * 0.27 + j * 0.5) % 1, dir: (k + j) % 2 ? 1 : -1 };
      root.add(s);
      sparks.push(s);
    }
  });
  disposables.push(sparkGeo, sparkMat);

  // Etiquetas ilustradas presas a cada camada (HTML projetado do 3D)
  const tagDefs = [
    ['⚡', 'Automação', 'responde o cliente na hora'],
    ['🗂️', 'CRM', 'nenhum contato esquecido'],
    ['📣', 'Tráfego pago', 'traz quem procura você'],
    ['💻', 'Site', 'onde o cliente decide'],
  ];
  const tagBox = document.createElement('div');
  tagBox.className = 's3-tags';
  const tags = tagDefs.map(([ic, name, txt]) => {
    const el = document.createElement('div');
    el.className = 's3-tag';
    el.innerHTML = `<span class="s3-tag-ic">${ic}</span><span><b>${name}</b><small>${txt}</small></span>`;
    tagBox.appendChild(el);
    return el;
  });
  const flowTag = document.createElement('div');
  flowTag.className = 's3-flow';
  flowTag.textContent = 'dados circulando entre as camadas';
  tagBox.appendChild(flowTag);
  stage.appendChild(tagBox);
  const tmpV = new THREE.Vector3();
  const placeTags = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w) return;
    root.updateMatrixWorld();
    tmpV.set(0, 0, 0).applyMatrix4(root.matrixWorld).project(camera);
    const cx = (tmpV.x * 0.5 + 0.5) * w;
    const off = Math.min(w * 0.2, 150) * S.scale + (mobile ? 30 : 60);
    const left = Math.min(cx + off, w - (mobile ? 150 : 210));
    slabs.forEach((s, i) => {
      tmpV.set(0, 0, 0).applyMatrix4(s.g.matrixWorld).project(camera);
      const lift = Math.max(0, 1 - Math.abs(S.hl - i));
      const op = Math.min(1, lift * 1.2 + S.explode * 1.6);
      const el = tags[i];
      el.style.transform = `translate(${left.toFixed(1)}px, ${((-tmpV.y * 0.5 + 0.5) * h).toFixed(1)}px) translateY(-50%)`;
      el.style.opacity = op.toFixed(2);
      el.classList.toggle('hot', lift > 0.5);
    });
    flowTag.style.opacity = (S.rods * S.glow).toFixed(2);
  };

  // Sombra de contato suave (textura radial, sem shadow map)
  const sc = document.createElement('canvas');
  sc.width = sc.height = 128;
  const sx = sc.getContext('2d');
  const grd = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,.55)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  sx.fillStyle = grd; sx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(sc);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  disposables.push(shadowTex, shadowMat, shadow.geometry);

  /* ---------- Estado dirigido pela rolagem ---------- */
  const S = { scale: 0.55, y: -0.6, rx: 0.62, ry: -0.9, px: 0, camZ: 10, explode: 0, hl: -1, rods: 0, glow: 0, warm: 1 };
  const coolKey = new THREE.Color(0xd6ecff), warmKey = new THREE.Color(0xfff1e0);

  const apply = (t) => {
    const fl = reduce ? 0 : Math.sin(t * 0.9) * 0.05;
    root.scale.setScalar(S.scale);
    root.position.set(S.px, S.y + fl, 0);
    root.rotation.set(S.rx + pointer.y * 0.08, S.ry + pointer.x * 0.12, 0);
    const gap = 0.46 + S.explode * 0.72;
    slabs.forEach((s, i) => {
      const lift = Math.max(0, 1 - Math.abs(S.hl - i)) * 0.28;
      s.g.position.y = (i - 1.5) * gap + lift;
      s.g.rotation.y = (i - 1.5) * S.explode * 0.22;
      s.stripMat.opacity = 0.2 + S.glow * 0.8 + lift * 2.5;
      s.mat.emissive.setHex(0x0a3a66);
      s.mat.emissiveIntensity = lift * 1.6 + S.glow * 0.25;
    });
    const span = 3 * gap + H;
    rods.forEach((r) => { r.scale.y = Math.max(0.001, span * S.rods); r.visible = S.rods > 0.01; });
    rodMat.opacity = 0.9 * S.rods;
    ringMat.opacity = S.glow * 0.55;
    ring.rotation.z = t * 0.25; ring2.rotation.z = -t * 0.18;
    ring.scale.setScalar(0.9 + S.glow * 0.15);
    key.color.lerpColors(coolKey, warmKey, S.warm);
    rim.intensity = 1.2 + S.glow * 1.8;
    shadow.position.y = -1.9 * S.scale - 0.3;
    shadow.scale.setScalar(S.scale * (1 + S.explode * 0.2));
    shadowMat.opacity = 0.9 - S.explode * 0.4;
    // Enquadramento: afasta a câmera o quanto for preciso para o objeto inteiro caber
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tanH = tanV * camera.aspect;
    const halfV = (span / 2) * S.scale + 0.75;
    const halfH = Math.max(W * 0.75, 1.9 * (0.9 + S.glow * 0.15) * 1.25 * (S.glow > 0.02 ? 1 : 0)) * S.scale + 0.25;
    const fitZ = Math.max(halfV / tanV, halfH / tanH) + 1.2;
    camera.position.set(mobile ? 0 : 0.4, 1.2, Math.max(S.camZ, fitZ));
    camera.lookAt(mobile ? 0 : 0.4, 0, 0);
    sparkMat.opacity = S.rods * S.glow;
    sparks.forEach((s) => {
      const u = (((t * 0.45 * s.userData.dir + s.userData.off) % 1) + 1) % 1;
      s.position.y = (u - 0.5) * span * S.rods;
      s.visible = S.rods * S.glow > 0.02;
    });
    camera.updateMatrixWorld();
    placeTags();
  };

  /* ---------- Tamanho ---------- */
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  /* ---------- Cursor (apenas desktop) ---------- */
  const pointer = { x: 0, y: 0 }, pTarget = { x: 0, y: 0 };
  if (!mobile && !reduce) {
    addEventListener('pointermove', (e) => {
      pTarget.x = e.clientX / innerWidth - 0.5;
      pTarget.y = e.clientY / innerHeight - 0.5;
    }, { passive: true });
  }

  /* ---------- Loop: só roda com a seção visível ---------- */
  let dirty = true, visible = false;
  const clock = new THREE.Clock();
  const frame = () => {
    const t = clock.getElapsedTime();
    pointer.x += (pTarget.x - pointer.x) * 0.06;
    pointer.y += (pTarget.y - pointer.y) * 0.06;
    apply(t);
    renderer.render(scene, camera);
    dirty = false;
  };
  const setLoop = () => renderer.setAnimationLoop(visible && !document.hidden && !reduce ? frame : null);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; setLoop(); }, { rootMargin: '100px' }).observe(section);
  document.addEventListener('visibilitychange', setLoop);

  /* ---------- Movimento reduzido: um quadro estático ---------- */
  if (reduce || !window.gsap || !window.ScrollTrigger) {
    goStatic(false);
    Object.assign(S, { scale: 0.85, y: 0, rx: 0.5, ry: 0.7, camZ: 8, explode: 0.45, rods: 1, glow: 0.4, warm: 0.5 });
    resize();
    requestAnimationFrame(() => { resize(); apply(0); renderer.render(scene, camera); section.classList.add('s3-ready'); });
    addEventListener('resize', () => { resize(); apply(0); renderer.render(scene, camera); });
    return;
  }

  /* ---------- Timeline: 5 momentos, reversível, scrub ---------- */
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  const E = 'power2.inOut';
  const tl = gsap.timeline({ defaults: { ease: E, duration: 1 }, paused: true });
  // 01 Introdução: surge e se aproxima
  tl.to(S, { scale: 1, y: 0, rx: 0.42, ry: 0.35, camZ: 7.6, ease: 'power3.out' }, 0)
  // 02 Exploração: gira, muda de lado e destaca cada camada
    .to(S, { ry: 2.1, rx: 0.3, px: mobile ? 0 : -0.25, camZ: 7.2 }, 1)
    .fromTo(S, { hl: -0.6 }, { hl: 3.6, ease: 'none' }, 1)
  // 03 Transformação: abre em camadas, luz esfria
    .to(S, { explode: 1, ry: 3.0, scale: 0.86, camZ: 9, warm: 0, hl: 4.5 }, 2)
  // 04 Impacto: conecta, aproxima e acelera a rotação
    .to(S, { rods: 1, glow: 1, camZ: 5.6, rx: 0.58, ry: 4.9, explode: 0.55, scale: 0.95, ease: 'power3.inOut' }, 3)
  // 05 Encerramento: volta a ser um bloco, câmera se afasta
    .to(S, { explode: 0, rods: 0.35, glow: 0.45, scale: 0.78, camZ: 8.2, rx: 0.4, ry: Math.PI * 2 + 0.4, px: 0, warm: 0.6 }, 4);

  let current = -1;
  const setStep = (p) => {
    const i = Math.min(4, Math.floor(p * 5 + 0.0001));
    if (i !== current) {
      current = i;
      steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
    }
    const hl = S.hl;
    layerItems.forEach((li) => li.classList.toggle('is-on', Math.abs(hl - Number(li.dataset.l)) < 0.5));
    bar.style.width = (p * 100).toFixed(1) + '%';
  };

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.8,
    animation: tl,
    onUpdate: (self) => { setStep(self.progress); dirty = true; },
  });
  // Entrada do objeto antes da fixação: aparece ao chegar na seção
  ScrollTrigger.create({ trigger: section, start: 'top 75%', once: true, onEnter: () => section.classList.add('s3-ready') });

  resize();
  setStep(0);

  // Libera memória se a página for descartada
  addEventListener('pagehide', () => {
    renderer.setAnimationLoop(null);
    ro.disconnect();
    disposables.forEach((d) => d.dispose && d.dispose());
    renderer.dispose();
  }, { once: true });
}
