// Scène 3D de « Qui arrivera à dépenser ? » : la fortune en pile d'argent, et tout ce que le joueur achète.
// Style maquette imprimée : deux tons, contours à l'encre, palette du site.
// Le jeu appelle window.V3.fortune(ratio), .buy(id, kind), .tax(), .reset().
import * as THREE from 'three';

const P = {paper: '#efe6d0', paper2: '#ddd0b4', sand: '#e6d2a2', grass: '#a9b98a', ink: '#1c1d20', grey: '#9b958a', dark: '#4a4b50',
  red: '#c4001a', blue: '#14228f', sea: '#3b5bbf', gold: '#e3b23c', cash: '#6ea86b', cash2: '#5a9157', white: '#ffffff', green: '#4f7a3a', skin: '#e9c3a0'};
const GRAD = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 255, 255, 255, 255]), 2, 1);
GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true;
const INK = new THREE.LineBasicMaterial({color: P.ink});
const MATS = {};
const mat = c => MATS[c] || (MATS[c] = new THREE.MeshToonMaterial({color: c, gradientMap: GRAD}));
const mesh = (p, geo, c, x = 0, y = 0, z = 0, edges = 30) => {
  const o = new THREE.Mesh(geo, typeof c === 'string' ? mat(c) : c); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
  if(edges) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edges), INK));
  p.add(o); return o;
};
const box = (p, w, h, d, c, x, y, z) => mesh(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
const cyl = (p, r1, r2, h, c, x, y, z, s = 10) => mesh(p, new THREE.CylinderGeometry(r1, r2, h, s), c, x, y, z);
const cone = (p, r, h, c, x, y, z, s = 8) => mesh(p, new THREE.ConeGeometry(r, h, s), c, x, y, z);
const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

const canvas = document.getElementById('c');
const R = new THREE.WebGLRenderer({canvas, antialias: true});
R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
R.shadowMap.enabled = true; R.shadowMap.type = THREE.BasicShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(P.paper);
const cam = new THREE.PerspectiveCamera(38, 1, .1, 200);
scene.add(new THREE.HemisphereLight(0xffffff, 0xffffff, 1));
const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(-8, 16, 10); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60}); sun.shadow.bias = -.002;
scene.add(sun);
const disc = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshBasicMaterial({color: P.red})); disc.position.set(7.2, 4.2, -14); scene.add(disc);

// ---------- le décor ----------
box(scene, 12, .6, 15, P.grass, -4.5, -.3, 0);            // la terre
box(scene, 10, .4, 15, P.sea, 6.5, -.45, 0);               // la mer
box(scene, 1, .62, 15, P.sand, 1.2, -.3, 0);               // la plage
box(scene, 9.5, .02, 1.1, P.dark, -5, .01, -5.6);          // la piste
[-9, -7, -5, -3, -1].forEach(x => box(scene, .5, .021, .06, P.white, x, .02, -5.6));
box(scene, 10.5, .02, .8, P.grey, -5, .01, 6.2);           // la route
const pad = cyl(scene, .9, .9, .05, P.grey, 0, .03, -3.2, 20); // pas de tir
[[2.5, -4], [4.5, 3], [8, -2]].forEach(([x, z]) => box(scene, 1.4, .02, .06, P.white, x, -.24, z));

// ---------- textures de billets verts ----------
function makeBillTop(){
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#5da858'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#255224'; g.lineWidth = 8; g.strokeRect(10, 10, 236, 108);
  g.fillStyle = '#89cb83'; g.fillRect(22, 22, 212, 84);
  g.fillStyle = '#255224'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('100', 50, 42); g.fillText('100', 206, 88);
  g.font = 'bold 54px sans-serif'; g.fillText('€', 128, 66);
  // bandeau papier autour de la liasse
  g.fillStyle = '#efe6d0'; g.fillRect(104, 0, 48, 128);
  g.strokeStyle = '#1c1d20'; g.lineWidth = 4; g.strokeRect(104, -2, 48, 132);
  g.fillStyle = '#c4001a'; g.font = 'bold 34px sans-serif'; g.fillText('€', 128, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeBillSide(strap){
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#6db368'; g.fillRect(0, 0, 256, 64);
  for(let y = 4; y < 64; y += 8){ g.fillStyle = y % 16 ? '#3a6e37' : '#d8ead5'; g.fillRect(0, y, 256, 2); }
  if(strap){
    g.fillStyle = '#efe6d0'; g.fillRect(104, 0, 48, 64);
    g.strokeStyle = '#1c1d20'; g.lineWidth = 4; g.strokeRect(104, -2, 48, 68);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const BILL_TOP_TEX = makeBillTop();
const BILL_MATS = [
  new THREE.MeshToonMaterial({map: makeBillSide(false), gradientMap: GRAD}),
  new THREE.MeshToonMaterial({map: makeBillSide(false), gradientMap: GRAD}),
  new THREE.MeshToonMaterial({map: BILL_TOP_TEX, gradientMap: GRAD}),
  new THREE.MeshToonMaterial({color: P.cash2, gradientMap: GRAD}),
  new THREE.MeshToonMaterial({map: makeBillSide(true), gradientMap: GRAD}),
  new THREE.MeshToonMaterial({map: makeBillSide(true), gradientMap: GRAD})
];
const BILL_FLY_MAT = new THREE.MeshBasicMaterial({map: BILL_TOP_TEX});

// ---------- la pile d'argent ----------
const TOWER = {x: -4, z: 0, slab: .24, base: 5.2}; // 5,2 unités de haut = fortune au 1er janvier
const tower = grp(scene, TOWER.x, 0, TOWER.z);
const slabs = [];
const ref = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[-1.75, -1.05], [1.75, -1.05], [1.75, 1.05], [-1.75, 1.05]].map(([x, z]) => new THREE.Vector3(x, 0, z))), new THREE.LineBasicMaterial({color: P.red}));
ref.position.set(TOWER.x, TOWER.base, TOWER.z); scene.add(ref);
const flag = grp(scene, TOWER.x + 1.75, TOWER.base, TOWER.z + 1.05);
cyl(flag, .03, .03, .9, P.ink, 0, .45, 0, 6); box(flag, .5, .3, .02, P.red, .26, .75, 0);
const top = new THREE.Vector3();
const SLAB_GEO = new THREE.BoxGeometry(3.0, TOWER.slab, 1.6);
const SLAB_EDGE = new THREE.EdgesGeometry(SLAB_GEO, 30);
function setTower(ratio){
  const h = Math.max(.2, TOWER.base * ratio), n = Math.ceil(h / TOWER.slab);
  while(slabs.length < n){
    const i = slabs.length;
    const s = new THREE.Mesh(SLAB_GEO, BILL_MATS);
    s.castShadow = s.receiveShadow = true;
    s.rotation.y = ((i % 3) - 1) * .025;
    s.add(new THREE.LineSegments(SLAB_EDGE, INK));
    tower.add(s); slabs.push(s);
  }
  while(slabs.length > n){ const s = slabs.pop(); tower.remove(s); }
  slabs.forEach((s, i) => { const last = i === n - 1, hh = last ? h - i * TOWER.slab : TOWER.slab; s.scale.y = Math.max(.05, hh / TOWER.slab); s.position.y = i * TOWER.slab + hh / 2; });
  top.set(TOWER.x, h, TOWER.z);
}

// ---------- les objets ----------
const MAKE = {
  yacht(g){ box(g, 1.7, .32, .55, P.white, 0, .16, 0); box(g, .9, .26, .45, P.paper, -.1, .44, 0); box(g, .6, .1, .47, P.ink, -.05, .48, 0); box(g, .4, .18, .35, P.white, -.15, .66, 0); },
  jet(g){ const f = cyl(g, .13, .1, 1.5, P.white, 0, .3, 0, 10); f.rotation.z = Math.PI / 2; box(g, .35, .04, 1.4, P.white, .05, .3, 0); box(g, .28, .32, .04, P.blue, -.65, .5, 0); box(g, .12, .04, .5, P.white, -.65, .34, 0); },
  heli(g){ cyl(g, .45, .45, .03, P.grey, 0, .02, 0, 16); box(g, .55, .3, .32, P.blue, 0, .25, 0); box(g, .6, .08, .08, P.blue, -.55, .3, 0); const r = box(g, 1.3, .02, .07, P.ink, 0, .45, 0); g.userData.rotor = r; },
  car(g){ box(g, .65, .18, .3, P.red, 0, .12, 0); box(g, .3, .12, .27, P.ink, -.05, .27, 0); },
  tableau(g){ box(g, 1.5, .1, 1.1, P.paper2, 0, .05, 0); box(g, 1.3, .55, .9, P.paper, 0, .38, 0); [-.5, -.17, .17, .5].forEach(x => cyl(g, .06, .06, .55, P.white, x, .38, .5, 6)); const r = cone(g, 1.05, .35, P.paper2, 0, .83, 0, 4); r.rotation.y = Math.PI / 4; r.scale.z = .75; },
  immeuble(g){ const h = 1.6 + Math.random() * 1.4; box(g, .9, h, .9, P.paper2, 0, h / 2, 0); for(let y = .35; y < h - .2; y += .38) [-.22, .22].forEach(x => box(g, .18, .18, .02, P.blue, x, y, .46)); },
  chateau(g){ box(g, 1.2, .7, .8, P.paper, 0, .35, 0); [[-.6, -.4], [.6, -.4], [-.6, .4], [.6, .4]].forEach(([x, z]) => { cyl(g, .16, .16, .95, P.paper, x, .48, z, 8); cone(g, .22, .35, P.red, x, 1.12, z, 8); }); },
  club(g){ mesh(g, new THREE.CylinderGeometry(1.15, 1.3, .45, 18, 1, true), P.paper2, 0, .22, 0); cyl(g, 1.1, 1.1, .03, P.green, 0, .03, 0, 18); box(g, .8, .01, .02, P.white, 0, .05, 0); },
  journal(g){ box(g, 1.1, .8, .8, P.paper, 0, .4, 0); box(g, 1.1, .3, .05, P.red, 0, 1, -.1); },
  ile(g){ cone(g, .9, .35, P.sand, 0, -.05, 0, 10); cyl(g, .04, .05, .8, P.ink, .1, .5, 0, 6); cone(g, .45, .2, P.green, .1, .95, 0, 6); }
};
const SLOTS = {
  jet: [], heli: [], car: [], land: [[-1.1, .6], [-1.1, 3.3], [-7.2, -2.6], [-7.5, 2.8], [-2.5, 3.6], [-5.6, 3.6], [-9.2, .2], [-2.2, -3.2], [-9.2, -2.8], [-9.3, 3.7], [-.9, 4.9], [-6.8, .4]]
};
for(let i = 0; i < 6; i++) SLOTS.jet.push([-9 + i * 1.6, -5.6]);
for(let i = 0; i < 6; i++) SLOTS.heli.push([-8.8 + (i % 2) * 1.1, -1.2 + Math.floor(i / 2) * 1.1]);
for(let i = 0; i < 12; i++) SLOTS.car.push([-9.6 + i * .85, 6.2]);

const things = [], flyers = [], bursts = [];
let used = {};
function place(kind){
  const u = used[kind] = (used[kind] || 0) + 1;
  if(kind === 'yacht' || kind === 'ile'){
    let best = [2.4 + Math.random() * 5.6, (Math.random() - .5) * 11], bestD = -1;
    const sea = things.filter(t => t.userData.kind === 'yacht' || t.userData.kind === 'ile');
    for(let k = 0; k < 12; k++){
      const c = [2.4 + Math.random() * 5.6, (Math.random() - .5) * 11];
      const d = sea.reduce((m, t) => Math.min(m, Math.hypot(t.position.x - c[0], t.position.z - c[1])), 99);
      if(d > bestD){ bestD = d; best = c; if(d >= 1.8) break; }
    }
    return best;
  }
  const list = SLOTS[kind] || SLOTS.land, key = SLOTS[kind] ? kind : 'land';
  const k = key === 'land' ? (used.__land = (used.__land || 0) + 1) : u;
  if(k <= list.length) return list[k - 1];
  return [-9.5 + Math.random() * 8.5, -4.6 + Math.random() * 10];
}
function spawn(kind){
  const [x, z] = place(kind), g = grp(scene, x, kind === 'yacht' ? -.2 : 0, z);
  MAKE[kind](g);
  if(kind === 'yacht') g.rotation.y = (Math.random() - .5) * .8;
  if(kind === 'car') g.rotation.y = 0;
  if(kind === 'immeuble' || kind === 'chateau' || kind === 'journal' || kind === 'tableau') g.rotation.y = (Math.random() - .5) * .3;
  g.scale.setScalar(.01); g.userData = Object.assign(g.userData, {kind, born: performance.now(), y0: g.position.y, ph: Math.random() * 6});
  if(things.length > 100) g.traverse(o => { if(o.isMesh) o.castShadow = false; });
  things.push(g);
  return g;
}
function chips(to, n = 6, color = P.cash, up = false, back = false){
  for(let i = 0; i < n; i++){
    const m = new THREE.Mesh(new THREE.BoxGeometry(.55, .025, .28), color === P.cash ? BILL_FLY_MAT : mat(color)); m.castShadow = true;
    const fromTop = top.clone().add(new THREE.Vector3((Math.random() - .5) * 1.5, .1, (Math.random() - .5) * 1.5));
    const atObj = to ? to.clone().add(new THREE.Vector3((Math.random() - .5) * .6, .3, (Math.random() - .5) * .6)) : fromTop.clone();
    m.position.copy(back ? atObj : fromTop); scene.add(m);
    const end = up ? new THREE.Vector3(top.x + (Math.random() - .5) * 8, 18, top.z + 6 + Math.random() * 4) : (back ? fromTop : atObj);
    flyers.push({m, a: m.position.clone(), b: end, t: -i * .04, d: up ? 1.1 : .55, spin: Math.random() * 10});
  }
}
function rocket(){
  const g = grp(scene, 0, .05, -3.2); cyl(g, .16, .2, 1.2, P.white, 0, .65, 0, 10); cone(g, .16, .4, P.red, 0, 1.45, 0, 10); [0, 2.1, 4.2].forEach(a => { const f = box(g, .04, .35, .3, P.red, Math.sin(a) * .18, .2, Math.cos(a) * .18); f.rotation.y = a; });
  const fl = cone(g, .14, .5, P.gold, 0, -.15, 0, 8); fl.rotation.x = Math.PI;
  g.userData = {kind: 'rocket', born: performance.now()}; things.push(g);
}
function fireworks(){
  const c = new THREE.Vector3(3 + Math.random() * 5, 4 + Math.random() * 2, (Math.random() - .5) * 8);
  const col = [P.red, P.gold, P.blue, P.white][Math.floor(Math.random() * 4)];
  for(let i = 0; i < 26; i++){
    const m = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1), new THREE.MeshBasicMaterial({color: col})); m.position.copy(c); scene.add(m);
    const v = new THREE.Vector3(Math.random() - .5, Math.random() - .3, Math.random() - .5).normalize().multiplyScalar(2.5 + Math.random() * 1.5);
    bursts.push({m, v, t: 0});
  }
}

window.V3 = {
  fortune: r => setTower(r),
  buy(id, k){
    if(id === 'orbite'){ rocket(); chips(new THREE.Vector3(0, 0, -3.2)); return; }
    if(id === 'fete'){ fireworks(); chips(new THREE.Vector3(4, 0, 0), 3); return; }
    const g = spawn(id);
    chips(g.position, k === 'd' ? 6 : 4, k === 'd' ? P.cash : P.blue, false, k === 'p');
  },
  tax(){ chips(null, 40, P.red, true); },
  reset(){ things.splice(0).forEach(t => scene.remove(t)); flyers.splice(0).forEach(f => scene.remove(f.m)); bursts.splice(0).forEach(b => scene.remove(b.m)); used = {}; }
};
setTower(1);

function resize(){
  const w = canvas.clientWidth, h = canvas.clientHeight; if(!w || !h) return;
  const pr = R.getPixelRatio();
  if(canvas.width === Math.round(w * pr) && canvas.height === Math.round(h * pr)) return;
  R.setSize(w, h, false); cam.aspect = w / h;
  const a = w / h; cam.fov = a < .8 ? 58 : a < 1.2 ? 48 : 38;
  cam.position.set(-.5, a < 1.2 ? 13 : 11, a < 1.2 ? 19 : 17); cam.lookAt(-.5, 1.4, 0);
  cam.updateProjectionMatrix();
}
let last = 0;
function loop(t){
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  resize();
  const now = performance.now();
  for(let i = things.length - 1; i >= 0; i--){
    const g = things[i], u = g.userData, age = (now - u.born) / 1000;
    if(u.kind === 'rocket'){ g.position.y = .05 + Math.max(0, age - .3) ** 2 * 4; if(age > 3){ scene.remove(g); things.splice(i, 1); } continue; }
    if(age < .45){ const k = age / .45, s = k < .7 ? k / .7 * 1.15 : 1.15 - (k - .7) / .3 * .15; g.scale.setScalar(Math.max(.01, s)); } else if(g.scale.x !== 1) g.scale.setScalar(1);
    if(u.kind === 'yacht') { g.position.y = u.y0 + Math.sin(t / 600 + u.ph) * .04; g.rotation.z = Math.sin(t / 800 + u.ph) * .03; }
    if(u.rotor) u.rotor.rotation.y += dt * 18;
  }
  for(let i = flyers.length - 1; i >= 0; i--){
    const f = flyers[i]; f.t += dt; const k = Math.min(1, Math.max(0, f.t / f.d));
    if(f.b){ f.m.position.lerpVectors(f.a, f.b, k); f.m.position.y += Math.sin(k * Math.PI) * 2.2; } else { f.m.position.y += dt * 8; f.m.position.x += dt * (Math.random() - .5) * 6; }
    f.m.rotation.set(f.spin * k, f.spin * k * .7, 0);
    if(k >= 1){ scene.remove(f.m); flyers.splice(i, 1); }
  }
  for(let i = bursts.length - 1; i >= 0; i--){
    const b = bursts[i]; b.t += dt; b.v.y -= dt * 3; b.m.position.addScaledVector(b.v, dt); b.m.scale.setScalar(Math.max(.01, 1 - b.t / 1.2));
    if(b.t > 1.2){ scene.remove(b.m); bursts.splice(i, 1); }
  }
  R.render(scene, cam);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
