/* Сцена: цена товара за 2 000 ₽ разбирается на слои по скроллу.
   Идея сайта: «заработаете ли вы» = стопка слоёв цены, которую съедают комиссия, логистика, реклама и налог. */
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sceneEl = document.getElementById('scene');
const gl = document.getElementById('gl');
const cv = document.getElementById('cv');
const flat = document.getElementById('flat');
const labsEl = document.getElementById('labs');
const panels = [...document.querySelectorAll('.panel')];
const hint = document.querySelector('.scroll-hint');

const PRICE = 2000, H = 4.2, U = H / PRICE, VIOLET = '#4F2BEA';
const SL = [ // снизу вверх
  { k: 'profit', n: 'Прибыль', c: '#2BB673' },
  { k: 'cost', n: 'Себестоимость', c: '#BFC9E8' },
  { k: 'comm', n: 'Комиссия Ozon', c: '#F1117E' },
  { k: 'log', n: 'Логистика', c: '#F666A9' },
  { k: 'ads', n: 'Реклама', c: '#F9A3CB' },
  { k: 'tax', n: 'Налог', c: '#FCD0E4' }
];
const COST = 700, LOG = 160, ADS = 200, TAX = 120, COMM0 = 36, COMM1 = 52;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const NB = ' ';
const rub = n => (n < 0 ? '−' : '') + Math.round(Math.abs(n)).toLocaleString('ru-RU').replace(/\s/g, NB) + NB + '₽';

function model(p) {
  const a = sm(p, .09, .34);
  const eat = sm(p, .44, .72);
  const ret = sm(p, .76, .84);
  const collapse = sm(p, .76, .86);
  const grow = sm(p, .86, .97);
  const commPct = COMM0 + (COMM1 - COMM0) * grow;
  const val = { cost: COST, comm: PRICE * commPct / 100, log: LOG, ads: ADS, tax: TAX };
  const profit = PRICE - (val.cost + val.comm + val.log + val.ads + val.tax);
  val.profit = Math.max(0, profit);
  const gap = .24 * a * (1 - collapse);
  const start = { tax: 0, ads: .15, log: .3, comm: .45, cost: .6 };
  const la = sm(p, .18, .3);
  let y = 0;
  const slabs = SL.map(s => {
    const h = val[s.k] * U;
    const e = s.k === 'profit' ? 0 : sm(eat, start[s.k], start[s.k] + .4) * (1 - ret);
    const o = {
      k: s.k, n: s.n, y, h, x: e * 7.5, op: 1 - e, e,
      col: mix(VIOLET, s.c, a), val: s.k === 'profit' ? profit : val[s.k],
      pct: (s.k === 'profit' ? profit : val[s.k]) / PRICE * 100
    };
    if (h > 0.004) y += h + gap;
    // прозрачность подписи
    let la2 = la * (1 - e) * (1 - collapse);
    if (s.k === 'profit') la2 = la * clamp(profit / 25);
    if (s.k === 'comm') la2 = Math.max(la2, sm(p, .88, .95));
    o.la = la2;
    return o;
  });
  const top = Math.max(...slabs.map(s => s.y + s.h));
  return {
    slabs, a, profit, commPct, top,
    line: sm(p, .84, .9), price: clamp((1 - sm(p, .07, .15)) + sm(p, .84, .9)),
    loss: profit < 0 ? clamp(-profit / 40) * sm(p, .93, .99) : 0
  };
}

// подписи
const mk = (cls, key, color) => {
  const d = document.createElement('div');
  d.className = 'lab ' + cls; d.dataset.k = key;
  d.innerHTML = '<i></i><b></b><span></span>';
  if (color) d.querySelector('i').style.background = color;
  labsEl.appendChild(d); return d;
};
const LAB = {};
SL.forEach(s => LAB[s.k] = mk('', s.k, s.c));
LAB.price = mk('', 'price', '#1B2A4A');
LAB.loss = mk('', 'loss', '#F1117E');
const setLab = (el, o, b, t, sx, sy) => {
  el.style.opacity = o.toFixed(3);
  if (o < .01) return;
  const bb = el.children[1], tt = el.children[2];
  if (bb.textContent !== b) bb.textContent = b;
  if (tt.textContent !== t) tt.textContent = t;
  el.style.transform = `translate3d(${sx.toFixed(1)}px,${(sy - el.offsetHeight / 2).toFixed(1)}px,0)`;
};
function updateLabels(st, proj) {
  st.slabs.forEach(s => {
    const pt = proj(2.1 + s.x, s.y + s.h / 2);
    setLab(LAB[s.k], s.la, rub(s.val), (innerWidth <= 860 ? s.n : s.n + ' · ' + Math.round(s.pct) + ' %'), pt[0] + 6, pt[1]);
  });
  const pl = proj(2.5, H);
  setLab(LAB.price, st.price, rub(PRICE), 'цена', pl[0] + 6, pl[1]);
  const lt = proj(2.1, st.top);
  setLab(LAB.loss, st.loss, rub(st.profit), 'убыток', lt[0] + 6, lt[1] - 4);
}

// панели текста
let stepNow = -1;
function setStep(p) {
  const s = p < .17 ? 0 : p < .47 ? 1 : p < .75 ? 2 : 3;
  if (s !== stepNow) { stepNow = s; panels.forEach((el, i) => el.classList.toggle('on', i === s)); }
  if (hint) hint.style.opacity = p < .02 ? 1 : 0;
}

function scrollP() {
  const r = sceneEl.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, sceneEl.offsetHeight - innerHeight));
}

// ---------- плоский запасной вариант ----------
const TOTAL = 6.6;
let flatEls = null;
function initFlat() {
  flat.hidden = false; cv.style.display = 'none';
  flatEls = {};
  SL.forEach(s => { const d = document.createElement('div'); d.className = 'sl'; flat.appendChild(d); flatEls[s.k] = d; });
  const pl = document.createElement('div'); pl.className = 'sl'; pl.style.cssText = 'left:6%;width:60%;height:3px;background:#1B2A4A';
  flat.appendChild(pl); flatEls.line = pl;
}
function drawFlat(st) {
  SL.forEach(s => {
    const o = st.slabs.find(x => x.k === s.k), d = flatEls[s.k];
    d.style.bottom = (o.y / TOTAL * 100) + '%'; d.style.height = Math.max(0, o.h / TOTAL * 100) + '%';
    d.style.background = o.col; d.style.opacity = o.op; d.style.transform = `translateX(${o.x * 14}vw)`;
    d.style.display = o.h < .004 ? 'none' : '';
  });
  flatEls.line.style.bottom = (H / TOTAL * 100) + '%'; flatEls.line.style.opacity = st.line;
  const fr = flat.getBoundingClientRect(), gr = gl.getBoundingClientRect();
  updateLabels(st, (x, y) => [fr.left - gr.left + fr.width * .12 + fr.width * .44 + (x - 1.5) * 20, fr.top - gr.top + fr.height * (1 - y / TOTAL)]);
}

// ---------- WebGL ----------
let renderer, camera, group, meshes = {}, lineMesh, THREE_, ready = false;
const mouse = { x: 0, y: 0, cx: 0, cy: 0 };
async function initGL() {
  const THREE = await import('three');
  const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  THREE_ = THREE;
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  camera.position.set(0, 5.2, 19.5); camera.lookAt(0, 2.45, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe5fa, 1.7));
  const fill = new THREE.DirectionalLight(0xffffff, .9); fill.position.set(7, 4, 6); scene.add(fill);
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(-3, 12, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  sun.shadow.radius = 6; sun.shadow.bias = -.0006;
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .11 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  group = new THREE.Group(); scene.add(group);
  const geo = new RoundedBoxGeometry(1, 1, 1, 4, .1);
  SL.forEach(s => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: s.c, roughness: .55, metalness: 0, transparent: true }));
    m.castShadow = true; m.receiveShadow = true; group.add(m); meshes[s.k] = m;
  });
  lineMesh = new THREE.Mesh(new THREE.BoxGeometry(3.3, .035, 3.3), new THREE.MeshBasicMaterial({ color: 0x1B2A4A, transparent: true }));
  lineMesh.position.set(0, H, 0); group.add(lineMesh);
  ready = true;
  sizeGL();
}
function sizeGL() {
  if (!renderer) return;
  const w = gl.clientWidth, h = gl.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.z = innerWidth <= 860 ? 16.5 : 19.5; camera.updateProjectionMatrix();
  group.position.x = innerWidth <= 860 ? -2.1 : -1.5;
}
function drawGL(st) {
  const W = 2.4;
  st.slabs.forEach(o => {
    const m = meshes[o.k];
    m.visible = o.h > .004 && o.op > .01;
    m.scale.set(W, Math.max(o.h, .001), W);
    m.position.set(o.x, o.y + o.h / 2, 0);
    m.material.color.set(o.col); m.material.opacity = o.op;
  });
  lineMesh.material.opacity = st.line * .75; lineMesh.visible = st.line > .01;
  mouse.cx += (mouse.x - mouse.cx) * .06; mouse.cy += (mouse.y - mouse.cy) * .06;
  group.rotation.y = -.62 + mouse.cx * .3;
  group.rotation.x = mouse.cy * .05;
  renderer.render(group.parent, camera);
  group.updateMatrixWorld(true);
  const w = gl.clientWidth, h = gl.clientHeight, v = new THREE_.Vector3();
  updateLabels(st, (x, y) => {
    v.set(x, y, 0); group.localToWorld(v); v.project(camera);
    return [(v.x * .5 + .5) * w, (-v.y * .5 + .5) * h];
  });
}

// ---------- цикл ----------
let cur = 0, target = 0, inView = true, useGL = false, raf = 0;
const draw = () => { const st = model(cur); useGL ? drawGL(st) : drawFlat(st); };
function loop() {
  raf = 0;
  target = scrollP();
  cur += (target - cur) * (Math.abs(target - cur) < .0004 ? 1 : .14);
  setStep(target);
  draw();
  if (inView && !document.hidden && (Math.abs(target - cur) > .0004 || useGL)) raf = requestAnimationFrame(loop);
}
const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

async function start() {
  try {
    await initGL(); useGL = true;
  } catch (e) {
    console.warn('WebGL недоступен, плоская версия', e);
    initFlat(); useGL = false;
  }
  root.classList.add('scene-ready');
  if (reduce) {
    cur = target = .42; draw();
    addEventListener('resize', () => { sizeGL(); draw(); });
    return;
  }
  cur = target = scrollP();
  new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView) kick(); }, { rootMargin: '100px' }).observe(sceneEl);
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { sizeGL(); kick(); });
  document.addEventListener('visibilitychange', kick);
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => {
    mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1;
  }, { passive: true });
  kick();
}
start();
