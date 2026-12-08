// Scène 3D de « Qui arrivera à dépenser ? » : maquette imprimée optimisée mobile.
// Géométries et matériaux partagés (zéro téléchargement externe, fluide même avec 100+ objets).
// API appelée par index.html : window.V3.fortune(ratio), .buy(id, kind), .tax(), .reset().
import * as THREE from 'three';

const P = {
  paper: '#efe6d0', paper2: '#ddd0b4', earth: '#c6b492', sand: '#e6d2a2',
  grass: '#9db17d', grass2: '#879d67', ink: '#1c1d20', grey: '#9b958a', dark: '#45474d',
  red: '#c4001a', blue: '#14228f', sea: '#3556b8', seaDeep: '#233b84', shallow: '#5b8de0',
  gold: '#e3b23c', cash: '#5da858', cash2: '#4b8f47', white: '#ffffff',
  green: '#4a7a3a', leaf: '#5c8d45', glass: '#7fa7d8', wood: '#b98952', roof: '#4e545e'
};

const GRAD = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255, 255, 255, 255, 255]), 2, 1);
GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true;

const INK = new THREE.LineBasicMaterial({color: P.ink});
const MATS = {}, GEOS = {}, EDGES = {};
const mat = c => MATS[c] || (MATS[c] = new THREE.MeshToonMaterial({color: c, gradientMap: GRAD, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1}));
const geo = (key, fn) => GEOS[key] || (GEOS[key] = fn());
const edgeGeo = (key, g, deg = 30) => EDGES[key] || (EDGES[key] = new THREE.EdgesGeometry(g, deg));

const addMesh = (p, gKey, gFn, c, x = 0, y = 0, z = 0, deg = 30) => {
  const g = geo(gKey, gFn);
  const o = new THREE.Mesh(g, typeof c === 'string' ? mat(c) : c);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
  if(deg) o.add(new THREE.LineSegments(edgeGeo(gKey + ':' + deg, g, deg), INK));
  p.add(o); return o;
};
const box = (p, w, h, d, c, x = 0, y = 0, z = 0, deg = 30) =>
  addMesh(p, `b:${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d), c, x, y, z, deg);
const cyl = (p, r1, r2, h, c, x = 0, y = 0, z = 0, s = 10, deg = 30) =>
  addMesh(p, `c:${r1},${r2},${h},${s}`, () => new THREE.CylinderGeometry(r1, r2, h, s), c, x, y, z, deg);
const cone = (p, r, h, c, x = 0, y = 0, z = 0, s = 8, deg = 30) =>
  addMesh(p, `k:${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s), c, x, y, z, deg);
const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

const canvas = document.getElementById('c');
const MOBILE = matchMedia('(max-width: 899px)').matches;
const R = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance', logarithmicDepthBuffer: true});
R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(P.paper);
scene.fog = new THREE.Fog(P.paper, 36, 72);

const cam = new THREE.PerspectiveCamera(38, 1, 1, 90);
scene.add(new THREE.HemisphereLight(0xfffdf6, 0xd8cdb8, 1.05));
const sun = new THREE.DirectionalLight(0xfffaf0, 1.65);
sun.position.set(-9, 17, 11); sun.castShadow = true;
sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, {left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 55});
sun.shadow.bias = -.0008; sun.shadow.normalBias = .03;
scene.add(sun);

// Soleil rouge imprimé dans le ciel + nuages maquette
const disc = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshBasicMaterial({color: P.red}));
disc.position.set(7.2, 4.4, -14); scene.add(disc);

const clouds = [];
[[-7, 6.2, -13, 1.1], [1.5, 5.4, -15, .9], [9.5, 6.0, -16, 1.0]].forEach(([x, y, z, sc]) => {
  const cg = grp(scene, x, y, z); cg.scale.setScalar(sc);
  box(cg, 2.2, .42, .6, P.white, 0, 0, 0, 0);
  box(cg, 1.2, .38, .55, P.white, -.25, .32, 0, 0);
  box(cg, .8, .28, .5, P.white, .45, .25, 0, 0);
  cg.userData = {x0: x, sp: .14 + Math.random() * .1};
  clouds.push(cg);
});

// Texture hachurée (trait de crayon) pour éviter les aplats plats
function hatch(base, ink, n, len, ang, alpha){
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = ink; g.globalAlpha = alpha; g.lineWidth = 1.4; g.lineCap = 'round';
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for(let i = 0; i < n; i++){
    const x = rnd() * 256, y = rnd() * 256, a = ang + (rnd() - .5) * .5, l = len * (.6 + rnd() * .8);
    for(const [dx, dy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]){
      g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
const texMat = (tex, rx, ry) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshToonMaterial({map: t, gradientMap: GRAD, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1}); };
const GRASS_T = hatch(P.grass, '#5f7a45', 520, 9, -1.1, .55);
const SEA_T = hatch(P.sea, '#a9c2f2', 160, 22, 0, .45);
const EARTH_T = hatch(P.earth, '#8f7b58', 260, 14, 0, .5);

// ---------- le décor maquette ----------
// Socle terre + mer avec coupe épaisse (style maquette d'architecte)
box(scene, 12, .6, 15, texMat(GRASS_T, 4, 5), -4.5, -.3, 0);
box(scene, 11.98, .55, 14.98, texMat(EARTH_T, 4, .4), -4.5, -.885, 0);
box(scene, 9.7, .4, 14.97, texMat(SEA_T, 3, 4.5), 6.65, -.45, 0);
box(scene, 9.7, .6, 14.95, P.seaDeep, 6.65, -.955, 0);
box(scene, 1.3, .66, 15.04, P.sand, 1.15, -.31, 0);
// Table sur laquelle est posée la maquette (ombre portée, donne de l'échelle)
const table = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshToonMaterial({color: '#e4d9bf', gradientMap: GRAD}));
table.rotation.x = -Math.PI / 2; table.position.y = -1.3; table.receiveShadow = true; scene.add(table);

// Écume le long de la plage + vagues animées
const waves = [];
for(let i = 0; i < 6; i++){
  const w = box(scene, .16, .03, 2.0, P.white, 1.95, -.22, -5.8 + i * 2.3, 0);
  w.userData = {x0: 1.95, ph: i * 1.1}; waves.push(w);
}
[[3.2, -4.2], [5.4, 2.8], [7.8, -1.6], [4.1, 5.2], [6.8, -5.5]].forEach(([x, z], i) => {
  const w = box(scene, 1.3, .03, .08, P.shallow, x, -.215, z, 0);
  w.userData = {x0: x, ph: i * 1.5}; waves.push(w);
});

// Ponton en bois sur la mer
const pier = grp(scene, 2.15, -.14, 1.4);
box(pier, 1.5, .08, .55, P.wood, 0, 0, 0);
[-.6, 0, .6].forEach(x => { cyl(pier, .04, .04, .35, P.ink, x, -.15, -.22, 6, 0); cyl(pier, .04, .04, .35, P.ink, x, -.15, .22, 6, 0); });

// Piste d'atterrissage + marquages + petite tour de contrôle
box(scene, 9.6, .03, 1.2, P.dark, -5.0, .02, -5.6);
[-9.4, -9.2, -9.0].forEach(x => box(scene, .08, .02, .85, P.white, x, .045, -5.6, 0));
[-8, -6.5, -5, -3.5, -2, -.8].forEach(x => box(scene, .55, .02, .06, P.white, x, .045, -5.6, 0));
const ctrl = grp(scene, -9.9, 0, -6.6);
box(ctrl, .45, 1.1, .45, P.paper2, 0, .55, 0);
box(ctrl, .65, .32, .65, P.glass, 0, 1.25, 0);
box(ctrl, .72, .08, .72, P.red, 0, 1.44, 0);

// Route + ligne pointillée
box(scene, 10.6, .03, .9, P.grey, -5.0, .02, 6.2);
for(let x = -9.6; x <= -.4; x += 1.1) box(scene, .45, .02, .05, P.white, x, .045, 6.2, 0);

// Pas de tir spatial + portique rouge
cyl(scene, .92, .98, .06, P.grey, .1, .03, -3.4, 20);
cyl(scene, .68, .68, .07, P.dark, .1, .05, -3.4, 20, 0);
const gantry = grp(scene, -.55, 0, -3.95);
box(gantry, .16, 1.7, .16, P.red, 0, .85, 0);
box(gantry, .55, .1, .12, P.red, .28, 1.45, 0);

// Quelques arbres maquette sur les bords pour donner de la vie
function tree(x, z, sc = 1){
  const g = grp(scene, x, 0, z); g.scale.setScalar(sc);
  cyl(g, .05, .07, .35, P.wood, 0, .17, 0, 6);
  cone(g, .28, .75, P.leaf, 0, .65, 0, 7);
}
[[-10.1, -3.8, 1.1], [-10.0, -1.6, .9], [-10.1, 1.6, 1.15], [-10.0, 4.6, .95], [-6.8, -6.7, 1.0], [-3.2, -6.7, .85], [.2, -6.4, 1.0]].forEach(([x, z, s]) => tree(x, z, s));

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
const FLY_GEO = new THREE.BoxGeometry(.55, .025, .28);

// ---------- la pile d'argent ----------
const TOWER = {x: -4.2, z: 0, slab: .24, base: 5.2};
const tower = grp(scene, TOWER.x, 0, TOWER.z);
// Socle sous la pile
box(scene, 3.4, .08, 2.0, P.paper2, TOWER.x, .04, TOWER.z);
const slabs = [];
const ref = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[-1.78, -1.08], [1.78, -1.08], [1.78, 1.08], [-1.78, 1.08]].map(([x, z]) => new THREE.Vector3(x, 0, z))), new THREE.LineBasicMaterial({color: P.red}));
ref.position.set(TOWER.x, TOWER.base, TOWER.z); scene.add(ref);
const flag = grp(scene, TOWER.x + 1.78, TOWER.base, TOWER.z + 1.08);
cyl(flag, .03, .03, .95, P.ink, 0, .47, 0, 6); box(flag, .56, .32, .03, P.red, .29, .78, 0);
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
  slabs.forEach((s, i) => {
    const last = i === n - 1, hh = last ? h - i * TOWER.slab : TOWER.slab;
    s.scale.y = Math.max(.05, hh / TOWER.slab);
    s.position.y = i * TOWER.slab + hh / 2 + .08;
  });
  top.set(TOWER.x, h + .08, TOWER.z);
}

// ---------- les objets 3D détaillés ----------
const CAR_COLS = [P.red, P.gold, P.white, '#2f5d8a', '#e0662b', P.dark];
const MAKE = {
  yacht(g){
    // Coque + proue effilée + pont teck + 3 ponts + piscine + mât radar
    box(g, 1.55, .26, .58, P.white, -.1, .14, 0);
    const bow = cone(g, .34, .65, P.white, .9, .16, 0, 4); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, .82);
    box(g, 1.45, .04, .5, P.wood, -.08, .28, 0, 0);
    box(g, .95, .22, .46, P.paper, -.05, .40, 0);
    box(g, .72, .09, .48, P.glass, .04, .44, 0, 0);
    box(g, .52, .18, .36, P.white, -.12, .60, 0);
    box(g, .32, .07, .38, P.ink, -.06, .63, 0, 0);
    box(g, .26, .04, .26, P.shallow, -.65, .315, 0, 0); // piscine arrière
    box(g, 1.57, .045, .6, P.blue, -.1, .2, 0, 0); // liseré de coque
    for(let x = -.7; x <= .45; x += .16) [.302, -.302].forEach(z => box(g, .055, .03, .012, P.ink, x, .11, z, 0)); // hublots
    box(g, .97, .05, .47, P.ink, -.05, .37, 0, 0); // vitrages pont inférieur
    box(g, .3, .07, .16, P.white, -.5, .33, .14); // annexe
    box(g, .22, .03, .12, P.red, -.5, .38, .14, 0);
    cyl(g, .02, .025, .36, P.ink, -.08, .86, 0, 6, 0);
    addMesh(g, 'sph:.07', () => new THREE.SphereGeometry(.07, 10, 8), P.white, -.08, 1.0, 0, 0); // dôme satellite
    box(g, .26, .03, .03, P.white, -.08, .92, 0, 0);   // radar
    box(g, .16, .1, .02, P.red, -.82, .45, 0, 0);      // pavillon
  },
  jet(g){
    // Fuselage + nez + ailes en flèche + réacteurs + dérive bleu/rouge
    const f = cyl(g, .12, .13, 1.45, P.white, -.05, .32, 0, 10); f.rotation.z = Math.PI / 2;
    const nose = cone(g, .12, .36, P.white, .85, .32, 0, 10); nose.rotation.z = -Math.PI / 2;
    box(g, .16, .08, .18, P.ink, .68, .38, 0, 0); // cockpit
    const w1 = box(g, .34, .035, 1.55, P.white, .05, .28, 0); w1.rotation.y = .12;
    const e1 = cyl(g, .06, .06, .34, P.grey, -.45, .35, .2, 8); e1.rotation.z = Math.PI / 2;
    const e2 = cyl(g, .06, .06, .34, P.grey, -.45, .35, -.2, 8); e2.rotation.z = Math.PI / 2;
    box(g, .30, .38, .04, P.blue, -.66, .52, 0);
    box(g, .30, .07, .05, P.red, -.66, .66, 0, 0);
    box(g, .14, .03, .56, P.white, -.70, .70, 0);
    for(let x = -.3; x <= .45; x += .15) [.126, -.126].forEach(z => box(g, .05, .035, .012, P.ink, x, .36, z, 0)); // hublots
    box(g, .1, .14, .02, P.blue, .14, .34, .77); box(g, .1, .14, .02, P.blue, -.04, .34, -.77); // winglets
    [[.6, 0], [-.1, .16], [-.1, -.16]].forEach(([x, z]) => { cyl(g, .012, .012, .2, P.ink, x, .1, z, 5, 0); cyl(g, .035, .035, .03, P.ink, x, .035, z, 8, 0).rotation.x = Math.PI / 2; });
  },
  heli(g){
    // Hélipad + patins + cabine vitrée + poutre + rotor 4 pales
    cyl(g, .50, .52, .03, P.grey, 0, .025, 0, 16);
    box(g, .12, .02, .44, P.white, -.14, .05, 0, 0);
    box(g, .12, .02, .44, P.white, .14, .05, 0, 0);
    box(g, .28, .02, .10, P.white, 0, .05, 0, 0);
    [-.16, .16].forEach(z => box(g, .62, .03, .03, P.ink, 0, .08, z, 0));
    box(g, .58, .30, .34, P.blue, .04, .28, 0);
    box(g, .26, .18, .35, P.glass, .22, .32, 0, 0);
    box(g, .68, .09, .09, P.blue, -.55, .32, 0);
    box(g, .08, .22, .04, P.red, -.88, .40, 0);
    const tail = grp(g, -.88, .42, .04); box(tail, .02, .22, .02, P.ink, 0, 0, 0, 0); box(tail, .02, .02, .22, P.ink, 0, 0, 0, 0);
    g.userData.tail = tail;
    const rot = grp(g, 0, .48, 0);
    cyl(g, .03, .03, .1, P.ink, 0, .44, 0, 6, 0);
    box(rot, 1.35, .02, .06, P.ink, 0, 0, 0, 0);
    box(rot, .06, .02, 1.35, P.ink, 0, 0, 0, 0);
    g.userData.rotor = rot;
  },
  car(g){
    // Hypercar basse + aileron + roues + phares
    const col = CAR_COLS[Math.floor(Math.random() * CAR_COLS.length)];
    box(g, .74, .15, .34, col, 0, .12, 0);
    box(g, .3, .1, .3, col, -.06, .245, 0);
    const ws = box(g, .16, .012, .28, P.glass, .14, .25, 0, 0); ws.rotation.z = -.55; // pare-brise
    box(g, .2, .06, .312, P.ink, -.08, .25, 0, 0); // vitres latérales
    box(g, .03, .04, .3, P.red, -.375, .15, 0, 0); // feux
    box(g, .1, .02, .36, P.ink, .32, .055, 0, 0); // lame avant
    box(g, .08, .03, .34, P.ink, -.34, .24, 0); // aileron
    [[-.22, .17], [.22, .17], [-.22, -.17], [.22, -.17]].forEach(([x, z]) => {
      const w = cyl(g, .07, .07, .05, P.ink, x, .07, z, 8, 0); w.rotation.x = Math.PI / 2;
    });
    box(g, .03, .05, .26, P.gold, .37, .12, 0, 0); // phares
  },
  tableau(g){
    // Mini-musée néoclassique + colonnes + fronton + toile encadrée dorée
    box(g, 1.6, .12, 1.2, P.paper2, 0, .06, 0);
    box(g, 1.4, .08, 1.05, P.paper, 0, .16, 0);
    box(g, 1.3, .62, .9, P.paper, 0, .50, 0);
    [-.52, -.26, 0, .26, .52].forEach(x => cyl(g, .05, .055, .62, P.white, x, .50, .50, 6));
    box(g, 1.44, .10, 1.08, P.paper2, 0, .86, 0);
    const r = cone(g, 1.05, .34, P.paper2, 0, 1.08, 0, 4); r.rotation.y = Math.PI / 4; r.scale.z = .75;
    // cadre doré sur le fronton
    box(g, .34, .26, .04, P.gold, 0, .52, .47);
    box(g, .24, .18, .05, P.blue, 0, .52, .47, 0);
    box(g, 1.2, .05, .16, P.paper2, 0, .025, .68); box(g, 1.0, .05, .12, P.paper2, 0, .075, .62, 0); // marches
  },
  immeuble(g){
    // Immeuble haussmannien : pierre crème, balcons, toit mansardé zinc
    const h = 1.65 + Math.random() * 1.1;
    box(g, 1.0, h, .95, P.paper, 0, h / 2, 0);
    box(g, 1.06, .06, 1.02, P.dark, 0, .42, 0, 0); // balcon 1er
    box(g, 1.06, .06, 1.02, P.dark, 0, h - .25, 0, 0); // balcon dernier
    for(let y = .45; y < h - .2; y += .36) [-.28, 0, .28].forEach(x => box(g, .15, .22, .03, P.glass, x, y, .48, 0));
    box(g, 1.02, .34, .97, P.dark, 0, .17, 0, 0); // rez-de-chaussée commerçant
    box(g, .7, .2, .02, P.gold, 0, .19, .49, 0); // vitrine
    box(g, 1.08, .05, 1.04, P.paper2, 0, h, 0, 0); // corniche
    box(g, .92, .36, .88, P.roof, 0, h + .18, 0); // toit mansardé
    [[-.3, -.2], [.3, .2]].forEach(([x, z]) => box(g, .1, .22, .14, P.paper2, x, h + .46, z)); // cheminées
    [-.24, .24].forEach(x => box(g, .14, .16, .05, P.paper2, x, h + .18, .45, 0)); // lucarnes
  },
  chateau(g){
    // Château à 4 tourelles + fronton central + cour
    box(g, 1.35, .72, .82, P.paper, 0, .36, 0);
    box(g, 1.4, .24, .86, P.roof, 0, .84, 0);
    box(g, .36, .34, .12, P.paper2, 0, .92, .40); // fronton horloge
    box(g, .24, .34, .04, P.wood, 0, .18, .42, 0); // porte
    [-.45, -.25, .25, .45].forEach(x => [.28, .56].forEach(y => box(g, .09, .14, .02, P.glass, x, y, .42, 0))); // fenêtres
    cyl(g, .012, .012, .4, P.ink, 0, 1.16, 0, 5, 0); box(g, .2, .12, .02, P.blue, .1, 1.3, 0, 0); // drapeau
    [[-.68, -.42], [.68, -.42], [-.68, .42], [.68, .42]].forEach(([x, z]) => {
      cyl(g, .17, .18, 1.02, P.paper, x, .51, z, 8);
      cone(g, .23, .42, P.red, x, 1.22, z, 8);
    });
  },
  club(g){
    // Stade complet : anneau, pelouse marquée, 4 mâts de projecteurs
    addMesh(g, 'stad:outer', () => new THREE.CylinderGeometry(1.18, 1.34, .48, 18, 1, true), P.paper2, 0, .24, 0);
    cyl(g, 1.16, 1.16, .04, P.green, 0, .03, 0, 18, 0);
    addMesh(g, 'stad:inner', () => new THREE.CylinderGeometry(1.02, 1.17, .3, 18, 1, true), P.red, 0, .2, 0, 0); // gradins
    [-.5, 0, .5].forEach(x => box(g, .22, .012, 1.5, P.grass2, x, .053, 0, 0)); // rayures de tonte
    [-.72, .72].forEach(x => box(g, .03, .1, .26, P.white, x, .1, 0, 0)); // buts
    box(g, 1.25, .012, .03, P.white, 0, .062, 0, 0);
    box(g, .03, .012, .85, P.white, 0, .066, 0, 0);
    [[-.95, -.95], [.95, -.95], [-.95, .95], [.95, .95]].forEach(([x, z]) => {
      cyl(g, .03, .03, .95, P.ink, x, .48, z, 6, 0);
      box(g, .22, .12, .06, P.white, x * .92, .96, z * .92, 0);
    });
  },
  journal(g){
    // Siège de presse + enseigne rouge + antenne parabolique rotative
    box(g, 1.15, .88, .82, P.paper, 0, .44, 0);
    box(g, .95, .45, .04, P.glass, 0, .52, .42, 0);
    box(g, 1.18, .28, .08, P.red, 0, 1.04, .22);
    box(g, .78, .08, .09, P.white, 0, 1.04, .23, 0);
    [.3, .62].forEach(y => [-.2, .2].forEach(z => [.582, -.582].forEach(x => box(g, .02, .16, .26, P.glass, x, y, z, 0))));
    box(g, 1.2, .05, .86, P.dark, 0, .9, 0, 0); // acrotère
    const dish = grp(g, -.32, 1.06, -.22);
    cyl(dish, .03, .03, .26, P.ink, 0, .05, 0, 6, 0);
    const d = cone(dish, .22, .12, P.white, 0, .24, 0, 10); d.rotation.x = .9;
    g.userData.dish = dish;
  },
  ile(g){
    // Île privée : lagon turquoise + sable + palmier + petite villa
    cyl(g, 1.18, 1.22, .04, P.shallow, 0, -.21, 0, 14, 0);
    cone(g, .92, .36, P.sand, 0, -.04, 0, 10);
    const tr = cyl(g, .04, .06, .78, P.wood, -.18, .44, .05, 6); tr.rotation.z = .16;
    for(let a = 0; a < 5; a++){
      const ang = a * Math.PI * 2 / 5;
      const f = box(g, .44, .04, .14, P.leaf, -.26 + Math.cos(ang) * .2, .84, .05 + Math.sin(ang) * .2, 0);
      f.rotation.y = -ang; f.rotation.z = -.25;
    }
    const tr2 = cyl(g, .035, .05, .6, P.wood, .32, .24, .42, 6); tr2.rotation.z = -.2;
    for(let a = 0; a < 5; a++){ const ang = a * Math.PI * 2 / 5 + .4; const f = box(g, .36, .035, .12, P.leaf, .38 + Math.cos(ang) * .16, .54, .42 + Math.sin(ang) * .16, 0); f.rotation.y = -ang; f.rotation.z = -.25; }
    box(g, .7, .03, .14, P.wood, -.95, -.16, -.3); // ponton
    [-.1, .08].forEach(x => box(g, .1, .03, .2, P.red, x, -.05, .55, 0)); // transats
    box(g, .34, .22, .28, P.white, .26, .20, -.05);
    cone(g, .26, .16, P.red, .26, .39, -.05, 4);
  }
};

const SLOTS = {
  jet: [], heli: [], car: [],
  land: [[-1.1, .7], [-1.1, 3.6], [-7.4, -2.5], [-7.5, 2.8], [-2.8, 3.8], [-5.5, 3.8], [-9.0, .2], [-2.2, -3.2], [-9.0, -2.8], [-9.0, 3.8], [-6.8, .3], [-1.0, 4.9]]
};
for(let i = 0; i < 6; i++) SLOTS.jet.push([-8.8 + i * 1.55, -5.6]);
for(let i = 0; i < 6; i++) SLOTS.heli.push([-8.8 + (i % 2) * 1.15, -1.2 + Math.floor(i / 2) * 1.15]);
for(let i = 0; i < 12; i++) SLOTS.car.push([-9.5 + i * .84, 6.2]);

const things = [], flyers = [], bursts = [];
let used = {};
// Emprise au sol de chaque type (rayon) et hauteur pour l'empilement
const RAD = {jet: .85, heli: .6, car: .45, tableau: .85, immeuble: .7, chateau: .9, club: 1.35, journal: .75};
const HGT = {jet: .5, heli: .62, car: .32, tableau: 1.3, immeuble: 3, chateau: 1.5, club: .5, journal: 1.2};
const STATIC_OCC = [{x: -4.2, z: 0, r: 2.1}, {x: .1, z: -3.4, r: 1.2}, {x: -.55, z: -3.95, r: .4}, {x: -9.9, z: -6.6, r: .6},
  {x: -10.1, z: -3.8, r: .35}, {x: -10, z: -1.6, r: .35}, {x: -10.1, z: 1.6, r: .35}, {x: -10, z: 4.6, r: .35}, {x: -6.8, z: -6.7, r: .35}, {x: -3.2, z: -6.7, r: .35}, {x: .2, z: -6.4, r: .35}];
let occ = STATIC_OCC.slice();
function place(kind){
  const u = used[kind] = (used[kind] || 0) + 1;
  if(kind === 'yacht' || kind === 'ile'){
    let best = [2.4 + Math.random() * 5.6, (Math.random() - .5) * 11], bestD = -1;
    const sea = things.filter(t => t.userData.kind === 'yacht' || t.userData.kind === 'ile');
    // on tire plusieurs points et on garde le plus éloigné des autres : la mer se remplit sans entassement
    for(let k = 0; k < 40; k++){
      const c = [2.4 + Math.random() * 5.6, (Math.random() - .5) * 11];
      const d = sea.reduce((m, t) => Math.min(m, Math.hypot(t.position.x - c[0], t.position.z - c[1])), 99);
      if(d > bestD){ bestD = d; best = c; if(d >= 1.8) break; }
    }
    return bestD < 1.05 ? null : best; // mer pleine : on n'ajoute plus de bateau (évite les superpositions)
  }
  const list = SLOTS[kind] || SLOTS.land, key = SLOTS[kind] ? kind : 'land';
  const k = key === 'land' ? (used.__land = (used.__land || 0) + 1) : u;
  const r = RAD[kind] || .75;
  if(k <= list.length){ occ.push({x: list[k - 1][0], z: list[k - 1][1], r}); return list[k - 1]; }
  for(let n = 0; n < 60; n++){
    const x = -9.9 + Math.random() * 10.3, z = -6.6 + Math.random() * 13.2;
    if(occ.every(o => Math.hypot(o.x - x, o.z - z) >= o.r + r)){ occ.push({x, z, r}); return [x, z]; }
  }
  // Plus de place au sol : on empile sur un objet du même type
  const same = things.filter(t => t.userData.kind === kind);
  const low = same.filter(t => (t.userData.stack || 0) < 4 && !t.userData.onTop);
  if(low.length){ const b = low[Math.floor(Math.random() * low.length)]; b.userData.stack = (b.userData.stack || 0) + 1; return [b.position.x, b.position.z, b.userData.y0 + (HGT[kind] || 1.2) * b.userData.stack]; }
  return null;
}
function spawn(kind){
  if(things.length > 260) return null;
  const pos = place(kind); if(!pos) return null;
  const [x, z, y] = pos, g = grp(scene, x, y ?? (kind === 'yacht' ? -.22 : 0), z);
  MAKE[kind](g);
  if(kind === 'yacht') g.rotation.y = (Math.random() - .5) * .9;
  if(kind === 'immeuble' || kind === 'chateau' || kind === 'journal' || kind === 'tableau') g.rotation.y = (Math.random() - .5) * .25;
  g.scale.setScalar(.01);
  g.userData = Object.assign(g.userData, {kind, born: performance.now(), y0: g.position.y, ph: Math.random() * 6, onTop: y !== undefined});
  if(things.length > 90) g.traverse(o => { if(o.isMesh) o.castShadow = false; });
  things.push(g);
  return g;
}
function chips(to, n = 6, color = P.cash, up = false, back = false){
  for(let i = 0; i < n; i++){
    const m = new THREE.Mesh(FLY_GEO, color === P.cash ? BILL_FLY_MAT : mat(color));
    const fromTop = top.clone().add(new THREE.Vector3((Math.random() - .5) * 1.6, .1, (Math.random() - .5) * 1.2));
    const atObj = to ? to.clone().add(new THREE.Vector3((Math.random() - .5) * .6, .35, (Math.random() - .5) * .6)) : fromTop.clone();
    m.position.copy(back ? atObj : fromTop); scene.add(m);
    const end = up ? new THREE.Vector3(top.x + (Math.random() - .5) * 8, 18, top.z + 6 + Math.random() * 4) : (back ? fromTop : atObj);
    flyers.push({m, a: m.position.clone(), b: end, t: -i * .04, d: up ? 1.15 : .55, spin: Math.random() * 10});
  }
}
function rocket(){
  const g = grp(scene, .1, .06, -3.4);
  cyl(g, .16, .20, 1.35, P.white, 0, .72, 0, 10);
  cone(g, .16, .44, P.red, 0, 1.62, 0, 10);
  box(g, .10, .10, .18, P.glass, 0, 1.05, .11, 0);
  [0, 1.57, 3.14, 4.71].forEach(a => { const f = box(g, .04, .36, .30, P.red, Math.sin(a) * .20, .20, Math.cos(a) * .20); f.rotation.y = a; });
  const fl = cone(g, .15, .58, P.gold, 0, -.18, 0, 8, 0); fl.rotation.x = Math.PI;
  g.userData = {kind: 'rocket', born: performance.now()}; things.push(g);
  // Panache de fumée au décollage
  for(let i = 0; i < 14; i++){
    const m = new THREE.Mesh(geo('puff', () => new THREE.BoxGeometry(.22, .22, .22)), mat(P.white));
    m.position.set(.1 + (Math.random() - .5) * .5, .15, -3.4 + (Math.random() - .5) * .5); scene.add(m);
    bursts.push({m, v: new THREE.Vector3((Math.random() - .5) * 1.4, .5 + Math.random() * .8, (Math.random() - .5) * 1.4), t: 0, grav: -.4});
  }
}
function fireworks(){
  for(let b = 0; b < 2; b++){
    const c = new THREE.Vector3(2.8 + Math.random() * 5, 3.8 + Math.random() * 2.2, (Math.random() - .5) * 8);
    const col = [P.red, P.gold, P.blue, P.white][Math.floor(Math.random() * 4)];
    const sm = new THREE.MeshBasicMaterial({color: col});
    for(let i = 0; i < 20; i++){
      const m = new THREE.Mesh(geo('spark', () => new THREE.BoxGeometry(.11, .11, .11)), sm);
      m.position.copy(c); scene.add(m);
      const v = new THREE.Vector3(Math.random() - .5, Math.random() - .25, Math.random() - .5).normalize().multiplyScalar(2.4 + Math.random() * 1.6);
      bursts.push({m, v, t: -b * .15, grav: 3});
    }
  }
}

window.V3 = {
  fortune: r => setTower(r),
  buy(id, k){
    if(id === 'orbite'){ rocket(); chips(new THREE.Vector3(.1, 0, -3.4)); return; }
    if(id === 'fete'){ fireworks(); chips(new THREE.Vector3(4, 0, 0), 4); return; }
    const g = spawn(id);
    if(!g){ chips(null, 4); return; }
    chips(g.position, k === 'd' ? 6 : 4, k === 'd' ? P.cash : P.blue, false, k === 'p');
  },
  tax(){ chips(null, 45, P.red, true); },
  reset(){
    things.splice(0).forEach(t => scene.remove(t));
    flyers.splice(0).forEach(f => scene.remove(f.m));
    bursts.splice(0).forEach(b => scene.remove(b.m));
    used = {}; occ = STATIC_OCC.slice();
  }
};
setTower(1);

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let camBase = {x: -.5, y: 11, z: 17};
function resize(){
  const w = canvas.clientWidth, h = canvas.clientHeight; if(!w || !h) return;
  const pr = R.getPixelRatio();
  if(canvas.width === Math.round(w * pr) && canvas.height === Math.round(h * pr)) return;
  R.setSize(w, h, false); cam.aspect = w / h;
  const a = w / h; cam.fov = a < .8 ? 56 : a < 1.2 ? 46 : 38;
  camBase = {x: -.5, y: a < 1.2 ? 12.6 : 10.8, z: a < 1.2 ? 18.8 : 16.8};
  cam.position.set(camBase.x, camBase.y, camBase.z); cam.lookAt(-.5, 1.35, 0);
  cam.updateProjectionMatrix();
}

let last = 0;
function loop(t){
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  resize();
  if(!reducedMotion){
    cam.position.x = camBase.x + Math.sin(t * .00025) * .35;
    cam.position.y = camBase.y + Math.cos(t * .0003) * .15;
    cam.lookAt(-.5, 1.35, 0);
  }
  clouds.forEach(c => { c.position.x += c.userData.sp * dt; if(c.position.x > 13) c.position.x = -13; });
  waves.forEach(w => { w.position.x = w.userData.x0 + Math.sin(t * .0016 + w.userData.ph) * .12; });

  const now = performance.now();
  for(let i = things.length - 1; i >= 0; i--){
    const g = things[i], u = g.userData, age = (now - u.born) / 1000;
    if(u.kind === 'rocket'){ g.position.y = .06 + Math.max(0, age - .25) ** 2 * 4.5; if(age > 3){ scene.remove(g); things.splice(i, 1); } continue; }
    if(age < .42){ const k = age / .42, s = k < .7 ? k / .7 * 1.15 : 1.15 - (k - .7) / .3 * .15; g.scale.setScalar(Math.max(.01, s)); } else if(g.scale.x !== 1) g.scale.setScalar(1);
    if(u.kind === 'yacht'){ g.position.y = u.y0 + Math.sin(t / 600 + u.ph) * .04; g.rotation.z = Math.sin(t / 800 + u.ph) * .03; }
    if(u.rotor) u.rotor.rotation.y += dt * 18;
    if(u.tail) u.tail.rotation.z += dt * 24;
    if(u.dish) u.dish.rotation.y += dt * 1.4;
  }
  for(let i = flyers.length - 1; i >= 0; i--){
    const f = flyers[i]; f.t += dt; const k = Math.min(1, Math.max(0, f.t / f.d));
    if(f.b){ f.m.position.lerpVectors(f.a, f.b, k); f.m.position.y += Math.sin(k * Math.PI) * 2.2; }
    f.m.rotation.set(f.spin * k, f.spin * k * .7, 0);
    if(k >= 1){ scene.remove(f.m); flyers.splice(i, 1); }
  }
  for(let i = bursts.length - 1; i >= 0; i--){
    const b = bursts[i]; b.t += dt; if(b.t < 0) continue;
    b.v.y -= dt * (b.grav ?? 3); b.m.position.addScaledVector(b.v, dt);
    b.m.scale.setScalar(Math.max(.01, 1 - b.t / 1.25));
    if(b.t > 1.25){ scene.remove(b.m); bursts.splice(i, 1); }
  }
  R.render(scene, cam);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
