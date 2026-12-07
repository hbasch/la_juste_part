// Deux dioramas en 3D (la plage ; la maison et l'entrepôt) éclairés par le même soleil.
// Style : maquette imprimée, pas de rendu « réaliste ». Ombres en aplats (2 tons),
// contours à l'encre, palette réduite du site (papier, encre, rouge, bleu, jaune).
// La teinte jour/nuit et la trame de points sont ajoutées par-dessus en CSS (index.html).
// Le jeu appelle window.S3D(heure, etatToi, tapisEnMarche) à chaque image.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const P = {paper: '#efe6d0', paper2: '#ddd0b4', sand: '#e6d2a2', wet: '#d2b987', ink: '#1c1d20', grey: '#9b958a', dark: '#4a4b50',
  red: '#c4001a', blue: '#14228f', sea: '#2f4fb0', yellow: '#ffd23f', skin: '#e9c3a0', wood: '#8a5a2b', wood2: '#c89a62',
  card: '#c68d52', tape: '#f1dfb3', green: '#3f8f45', orange: '#ff7a1a', steel: '#b9bcc2', white: '#ffffff', hair: '#3a2a1e'};

// deux tons seulement : lumière ou ombre, sans dégradé
const GRAD = new THREE.DataTexture(new Uint8Array([110, 110, 110, 255, 255, 255, 255, 255]), 2, 1);
GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true;
const INK = new THREE.LineBasicMaterial({color: P.ink});
const MATS = {};
const mat = (c, e) => e ? new THREE.MeshToonMaterial({color: c, gradientMap: GRAD, emissive: e})
  : (MATS[c] = MATS[c] || new THREE.MeshToonMaterial({color: c, gradientMap: GRAD}));
const fresh = c => new THREE.MeshToonMaterial({color: c, gradientMap: GRAD, emissive: 0x000000});
const add = (parent, geo, m, x, y, z, edges = 30) => {
  const o = new THREE.Mesh(geo, typeof m === 'object' ? m : mat(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
  if(edges) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edges), INK));
  parent.add(o); return o;
};
const box = (p, w, h, d, c, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
const cyl = (p, rt, rb, h, c, x, y, z, seg = 10) => add(p, new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z);
const ball = (p, r, c, x, y, z) => add(p, new THREE.SphereGeometry(r, 12, 8), c, x, y, z, 0);
const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

// une figurine en bois peint, les pieds à l'origine ; bras articulés à l'épaule
function person(p, shirt, legs, hair = P.hair){
  const g = new THREE.Group(); p.add(g);
  box(g, .17, .7, .22, legs, -.11, .35, 0); box(g, .17, .7, .22, legs, .11, .35, 0);
  box(g, .2, .08, .3, P.ink, -.11, .04, .04); box(g, .2, .08, .3, P.ink, .11, .04, .04);
  box(g, .48, .62, .28, shirt, 0, 1.02, 0);
  g.arms = [-1, 1].map(s => { const a = group(g, s * .31, 1.3, 0); box(a, .13, .56, .15, shirt, 0, -.26, 0); ball(a, .075, P.skin, 0, -.58, 0); return a; });
  box(g, .12, .1, .12, P.skin, 0, 1.38, 0);
  ball(g, .19, P.skin, 0, 1.56, 0);
  g.hair = add(g, new THREE.SphereGeometry(.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2.2), hair, 0, 1.58, -.02, 0);
  return g;
}

// un carton de livraison : scotch sur le dessus, étiquette blanche sur la face avant
function parcel(p, w, h, d, c = P.card, tape = P.tape){
  const g = group(p);
  box(g, w, h, d, c, 0, h / 2, 0);
  box(g, w * .22, .012, d + .01, tape, 0, h + .006, 0);
  box(g, w * .4, h * .42, .01, P.white, w * .18, h * .4, d / 2 + .006);
  return g;
}

function setup(canvas, fog){
  const r = new THREE.WebGLRenderer({canvas, antialias: true});
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(P.paper);
  if(fog) scene.fog = new THREE.Fog(P.paper, 22, 46);
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 120);
  cam.position.set(0, 4.8, 11.2); cam.lookAt(0, 1, -.4);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, .9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.castShadow = true;
  // téléphone : ombres moins détaillées, pour garder un rendu fluide
  const small = Math.min(innerWidth, innerHeight) < 600 || matchMedia('(pointer: coarse)').matches;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(sun.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: .5, far: 40});
  sun.shadow.bias = -.0015; sun.shadow.normalBias = .02; scene.add(sun); scene.add(sun.target);
  // le soleil : un disque rouge, comme sur une affiche ; la lune : un disque papier cerclé d'encre
  const disc = new THREE.Mesh(new THREE.CircleGeometry(.6, 32), new THREE.MeshBasicMaterial({color: P.red, fog: false}));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(.45, 32), new THREE.MeshBasicMaterial({color: '#fffaf0', fog: false}));
  moon.add(new THREE.LineLoop(new THREE.EdgesGeometry(new THREE.CircleGeometry(.45, 32)), INK));
  scene.add(disc, moon);
  return {r, scene, cam, hemi, sun, disc, moon, canvas, mixers: []};
}

// ---------- la plage ----------
const L = setup(document.getElementById('c3l'));
{
  const s = L.scene;
  box(s, 11, .5, 6, P.sand, 0, -.25, 1.6);
  box(s, 11, .02, .7, P.wet, 0, .01, -1.05);
  // la mer s'arrête net à l'horizon, comme sur une affiche
  box(s, 80, .3, 30, P.sea, 0, -.4, -16.4);
  box(s, 11, .04, .14, P.white, 0, -.22, -1.45);
  [[-3.4, -2.4, 1.4], [.2, -3.3, 1], [-1.6, -4.6, 1.2], [3.8, -5.6, .9], [-4.6, -6.4, 1]].forEach(([x, z, w]) => box(s, w, .02, .07, P.white, x, -.24, z));

  // le parasol rayé rouge et blanc
  L.parasol = group(s, -2.3, 0, .7);
  cyl(L.parasol, .05, .05, 2.4, P.wood, 0, 1.2, 0, 8);
  {
    const R = 1.45, H = .62, N = 10, y0 = 2.18, rim = [];
    for(let i = 0; i < N; i++){
      const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute([0, y0 + H, 0, R * Math.cos(a1), y0, R * Math.sin(a1), R * Math.cos(a0), y0, R * Math.sin(a0)], 3));
      geo.computeVertexNormals();
      const m = new THREE.MeshToonMaterial({color: i % 2 ? P.white : P.red, gradientMap: GRAD, side: THREE.DoubleSide});
      const o = new THREE.Mesh(geo, m); o.castShadow = true; L.parasol.add(o);
      rim.push(0, y0 + H, 0, R * Math.cos(a0), y0, R * Math.sin(a0), R * Math.cos(a0), y0, R * Math.sin(a0), R * Math.cos(a1), y0, R * Math.sin(a1));
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(rim, 3));
    L.parasol.add(new THREE.LineSegments(lg, INK));
    ball(L.parasol, .07, P.ink, 0, y0 + H + .03, 0);
  }

  // le transat et sa serviette
  L.transat = group(s, -.1, 0, .9);
  box(L.transat, 2.3, .12, .8, P.wood2, 0, .45, 0);
  [-1, 1].forEach(x => [-.32, .32].forEach(z => box(L.transat, .08, .4, .08, P.wood, x, .2, z)));
  box(L.transat, .9, .12, .8, P.wood2, 1.45, .75, 0).rotation.z = .6;
  box(L.transat, 1.6, .03, .7, P.blue, -.25, .52, 0);
  [-.7, -.35, 0, .35].forEach(x => box(L.transat, .1, .031, .7, P.white, x - .25, .535, 0));
  L.riche = person(s, P.white, P.red, '#b9b4aa'); L.riche.rotation.z = -Math.PI / 2 + .22; L.riche.position.set(-.45, .78, .9);
  L.riche.arms[0].rotation.x = -.3; L.riche.arms[1].rotation.z = .5;
  box(L.riche, .34, .07, .05, P.ink, 0, 1.58, .19);

  // la table basse, le seau à champagne, la coupe
  L.table = group(s, -1.55, 0, 1.75);
  cyl(L.table, .06, .1, .5, P.wood, 0, .25, 0, 8);
  cyl(L.table, .4, .4, .06, P.white, 0, .53, 0, 16);
  cyl(L.table, .13, .1, .26, P.steel, -.1, .69, 0, 12);
  cyl(L.table, .04, .05, .34, '#1f5a32', -.12, .84, .02, 8);
  cyl(L.table, .02, .02, .08, P.yellow, -.12, 1.03, .02, 6);
  cyl(L.table, .055, .015, .1, P.white, .2, .71, .08, 10);
  cyl(L.table, .008, .008, .1, P.white, .2, .61, .08, 4);

  // le palmier, penché au-dessus du transat
  {
    const g = L.palm = group(s, 3.75, 0, .6);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-.15, 1, 0), new THREE.Vector3(-.5, 2, .05), new THREE.Vector3(-.95, 2.9, .1)]);
    add(g, new THREE.TubeGeometry(curve, 10, .13, 7), '#9a6a3a', 0, 0, 0, 40);
    for(let i = 1; i < 9; i++){ const q = curve.getPoint(i / 9), r = new THREE.Mesh(new THREE.TorusGeometry(.13, .025, 4, 10), mat('#6e4a26')); r.position.copy(q); r.rotation.x = Math.PI / 2; g.add(r); }
    const top = curve.getPoint(1);
    [0, 1, 2, 3, 4, 5, 6].forEach(i => {
      const a = group(g, top.x, top.y, top.z); a.rotation.y = i / 7 * Math.PI * 2 + .3;
      const b = group(a); b.rotation.z = -.42 - (i % 2) * .12;
      const leaf = box(b, 1.15, .04, .3, i % 2 ? P.green : '#2f7337', .55, 0, 0); leaf.rotation.x = .15;
    });
    [[.12, -.15, .05], [-.1, -.17, .1], [0, -.16, -.12]].forEach(([x, y, z]) => ball(g, .1, '#6e4a26', top.x + x, top.y + y, top.z + z));
  }

  // le yacht : coque taillée, bande bleue, hublots, deux ponts
  L.yacht = group(s, 1.0, -.15, -4.2);
  {
    const y = L.yacht; y.rotation.y = -.12;
    const sh = new THREE.Shape();
    sh.moveTo(-1.9, .62); sh.lineTo(1.7, .62); sh.lineTo(2.35, .78); sh.lineTo(1.45, 0); sh.lineTo(-1.6, 0); sh.lineTo(-1.9, .25); sh.lineTo(-1.9, .62);
    const hull = new THREE.ExtrudeGeometry(sh, {depth: 1.1, bevelEnabled: false}); hull.translate(0, 0, -.55);
    add(y, hull, P.white, 0, 0, 0, 25);
    box(y, 3.2, .1, 1.12, P.blue, -.1, .3, 0);
    [-1.2, -.8, -.4, 0, .4, .8].forEach(x => box(y, .1, .08, .02, P.ink, x, .46, .56));
    box(y, 3.4, .04, 1.08, P.wood2, .05, .64, 0);
    box(y, 2.2, .42, .86, P.white, -.25, .87, 0);
    box(y, 2.22, .14, .88, P.ink, -.25, .92, 0);
    box(y, 1.3, .34, .7, P.white, -.45, 1.25, 0);
    box(y, 1.32, .12, .72, P.ink, -.45, 1.28, 0);
    cyl(y, .025, .025, .5, P.ink, -.6, 1.65, 0, 6);
    box(y, .4, .05, .05, P.ink, -.6, 1.8, 0);
    box(y, .22, .14, .01, P.red, -1.95, .92, 0);
    cyl(y, .015, .015, .4, P.ink, -1.85, .82, 0, 4);
  }
}

// ---------- la maison et l'entrepôt ----------
const T = setup(document.getElementById('c3t'));
T.shift = -.2; T.fitW = 8.6; // la maison et l'entrepôt doivent tenir en entier
L.fitW = 7.6;
{
  const s = T.scene;
  box(s, 11, .5, 6, P.grey, 0, -.25, 1.2);
  // la maison (une maison de poupée sans façade)
  box(s, 3.6, .12, 3, '#d9b98a', -2.6, .06, .4);
  [-3.9, -3.3, -2.7, -2.1, -1.5].forEach(x => box(s, .01, .121, 3, '#b8915c', x, .065, .4));
  box(s, 3.6, 2.6, .15, P.paper, -2.6, 1.3, -1.1);
  box(s, .15, 2.6, 3, P.paper2, -4.4, 1.3, .4);
  box(s, 1.6, .02, 1.1, P.red, -2.2, .13, .7);
  // la fenêtre, son cadre et ses rideaux
  T.win = box(s, 1, .8, .06, fresh(P.blue), -2.2, 1.6, -1.0);
  [[-2.2, 2.04, 1.16, .08], [-2.2, 1.16, 1.16, .08]].forEach(([x, y, w, h]) => box(s, w, h, .1, P.white, x, y, -1.0));
  [-2.76, -1.64].forEach(x => box(s, .08, .96, .1, P.white, x, 1.6, -1.0));
  box(s, .08, .8, .07, P.white, -2.2, 1.6, -.98);
  [-2.95, -1.45].forEach(x => box(s, .3, 1.1, .06, P.red, x, 1.5, -.95));
  // le lit
  T.lit = group(s, -3.1, .12, .4);
  box(T.lit, 2.1, .25, 1.1, P.wood, 0, .12, 0);
  box(T.lit, 2, .2, 1, P.white, 0, .33, 0);
  box(T.lit, 1.35, .12, 1.04, P.blue, .32, .48, 0);
  box(T.lit, .45, .14, .7, P.white, -.72, .5, 0);
  box(T.lit, .12, .9, 1.1, P.wood, -1.1, .45, 0);
  // la table de nuit et le réveil
  box(s, .5, .5, .5, P.wood2, -3.6, .37, -.6);
  T.clock = box(s, .26, .14, .1, fresh(P.ink), -3.6, .69, -.56);
  // la table et la chaise
  box(s, .9, .06, .6, P.wood2, -1.3, .72, -.4);
  [[-1.7, -.65], [-.9, -.65], [-1.7, -.15], [-.9, -.15]].forEach(([x, z]) => box(s, .06, .6, .06, P.wood, x, .42, z));
  box(s, .4, .05, .4, P.wood, -1.3, .45, .15); box(s, .4, .5, .05, P.wood, -1.3, .72, .33);
  box(s, .3, .22, .02, P.yellow, -4.32, 1.75, .2).rotation.y = Math.PI / 2;
  T.lamp = new THREE.PointLight('#ffcf7a', 0, 6); T.lamp.position.set(-2.4, 2.2, .3); s.add(T.lamp);

  // l'entrepôt
  box(s, 4.2, .12, 3, P.dark, 2.3, .06, .4);
  box(s, 4.2, .01, .1, P.yellow, 2.3, .125, 1.5);
  box(s, .1, .01, 2.4, P.yellow, .3, .125, .4);
  box(s, 4.2, 3, .15, P.paper2, 2.3, 1.5, -1.1);
  box(s, .15, 3, 3, P.grey, 4.4, 1.5, .4);
  T.fwins = [1, 2.3, 3.6].map(x => box(s, .9, .6, .06, fresh(P.blue), x, 2.4, -1.0));
  // l'horloge de la pointeuse
  {
    const c = group(s, 2.95, 1.75, -.99);
    add(c, new THREE.CylinderGeometry(.32, .32, .05, 24), P.white, 0, 0, 0).rotation.x = Math.PI / 2;
    box(c, .03, .22, .02, P.ink, 0, .09, .04);
    T.hand = group(c, 0, 0, .05); box(T.hand, .025, .26, .02, P.red, 0, .12, 0);
  }
  // les étagères chargées de cartons
  {
    const r = group(s, 1.05, .12, -.65);
    [-.75, .75].forEach(x => [-.2, .2].forEach(z => box(r, .07, 1.9, .07, P.blue, x, .95, z)));
    [.5, 1.15, 1.8].forEach(y => box(r, 1.6, .07, .48, P.orange, 0, y, 0));
    [[-.45, .54, .42, .32], [.05, .54, .5, .38], [.52, .54, .36, .28], [-.4, 1.19, .5, .36], [.3, 1.19, .55, .42], [0, 1.84, .5, .3]].forEach(([x, y, w, h]) => {
      const g = parcel(r, w, h, .36); g.position.set(x, y, 0);
    });
  }
  // le tapis roulant : châssis, rouleaux, garde-corps jaunes, portique de scan
  T.tapis = group(s, 2.3, .12, .5);
  {
    const t = T.tapis;
    [-1.7, -.6, .6, 1.7].forEach(x => [-.28, .28].forEach(z => box(t, .08, .5, .08, P.ink, x, .25, z)));
    box(t, 3.8, .14, .66, P.dark, 0, .6, 0);
    box(t, 3.8, .03, .58, '#2b2d31', 0, .685, 0);
    [-1.9, 1.9].forEach(x => { const c = cyl(t, .08, .08, .64, P.steel, x, .6, 0, 10); c.rotation.x = Math.PI / 2; });
    [-.35, .35].forEach(z => box(t, 3.8, .08, .04, P.yellow, 0, .74, z));
    const arch = group(t, .6, 0, 0);
    [-.42, .42].forEach(z => box(arch, .1, 1.3, .1, P.ink, 0, .65, z));
    box(arch, .14, .14, .94, P.ink, 0, 1.3, 0);
    box(arch, .1, .05, .1, P.red, 0, 1.2, 0);
  }
  T.laser = box(s, .03, .55, .03, fresh(P.red), 2.9, 1.08, .5); T.laser.material.emissive.set(P.red);
  // les colis qui défilent
  T.parcels = [[.42, .3, .36, P.card], [.34, .22, .3, '#ece8df'], [.5, .34, .4, P.card], [.3, .2, .3, P.card]].map(([w, h, d, c], i) => {
    const g = group(s, .6 + i * .925, .81, .5);
    parcel(g, w, h, d, c, c === P.card ? P.tape : '#2b4fc6');
    return g;
  });
  // la lampe d'atelier au-dessus du tapis
  cyl(s, .01, .01, .5, P.ink, 2.3, 2.95, .55, 4);
  add(s, new THREE.ConeGeometry(.32, .26, 12, 1, true), new THREE.MeshToonMaterial({color: '#2f7337', gradientMap: GRAD, side: THREE.DoubleSide}), 2.3, 2.6, .55);
  T.flamp = new THREE.PointLight('#fff6e0', 0, 7); T.flamp.position.set(2.3, 2.4, .6); s.add(T.flamp);

  // toi : figurine, gilet orange à bandes, casque jaune
  T.me = person(s, P.blue, P.ink);
  T.vest = group(T.me);
  box(T.vest, .5, .5, .3, P.orange, 0, 1.06, 0);
  [.92, 1.12].forEach(y => box(T.vest, .51, .05, .31, '#e8e8e8', 0, y, 0));
  T.helmet = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(P.yellow));
  T.helmet.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(.22, .22, .001, 12)), INK));
  T.helmet.position.set(0, 1.6, 0); T.me.add(T.helmet);
}

// ---------- modèles .glb (facultatifs) ----------
// Tout modèle listé dans models/manifest.json remplace la forme correspondante.
const SLOTS = {
  yacht:   {g: () => L.yacht, fit: 4.2, by: 'l', y: -.28},
  transat: {g: () => L.transat, fit: 2.4, by: 'l'},
  parasol: {g: () => L.parasol, fit: 2.8, by: 'h'},
  table:   {g: () => L.table, fit: 1.05, by: 'h'},
  riche:   {g: () => L.riche, fit: 1.75, by: 'h', anim: true},
  lit:     {g: () => T.lit, fit: 2.1, by: 'l'},
  tapis:   {g: () => T.tapis, fit: 3.9, by: 'l'},
  colis:   {g: () => T.parcels, fit: .45, by: 'l', many: true},
  ouvrier: {g: () => T.me, fit: 1.75, by: 'h', anim: true, hide: () => { T.noHelmet = true; }}
};
function place(target, model, S){
  model.rotation.y = S.ry || 0;
  model.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(model), sz = b.getSize(new THREE.Vector3());
  model.scale.multiplyScalar(S.fit / (S.by === 'h' ? sz.y : Math.max(sz.x, sz.z)));
  model.updateMatrixWorld(true); b.setFromObject(model);
  const c = b.getCenter(new THREE.Vector3());
  model.position.set(-c.x, -b.min.y + (S.y || 0), -c.z);
  model.traverse(o => { if(o.isMesh) o.castShadow = o.receiveShadow = true; });
  target.children.forEach(ch => { ch.visible = false; });
  target.add(model);
}
const ANIM = {};
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
fetch('../models/manifest.json').then(r => r.ok ? r.json() : []).then(list => list.forEach(name => {
  const S = SLOTS[name]; if(!S) return;
  loader.loadAsync(`../models/${name}.glb`).then(gltf => {
    if(S.many){ S.g().forEach((g, i) => place(g, i ? gltf.scene.clone(true) : gltf.scene, S)); return; }
    place(S.g(), gltf.scene, S); if(S.hide) S.hide();
    if(S.anim && gltf.animations.length){
      const mixer = new THREE.AnimationMixer(gltf.scene), clips = gltf.animations;
      ANIM[name] = {mixer, pick: re => clips.find(c => re.test(c.name)) || clips[0], cur: null};
      (name === 'riche' ? L : T).mixers.push(mixer);
    }
  }).catch(e => console.warn('modèle', name, e));
})).catch(() => {});
const play = (name, re) => {
  const A = ANIM[name]; if(!A) return;
  const clip = A.pick(re); if(A.cur === clip) return;
  if(A.cur) A.mixer.clipAction(A.cur).fadeOut(.3);
  A.mixer.clipAction(clip).reset().fadeIn(.3).play(); A.cur = clip;
};

// ---------- lumière : seule la direction change ; la couleur de nuit vient du calque CSS ----------
function light(V, h){
  const a = (h - 6) / 24 * Math.PI * 2, k = Math.sin(a), up = k >= 0;
  const day = THREE.MathUtils.clamp((k + .1) / .45, 0, 1);
  V.sun.position.set((up ? -Math.cos(a) : Math.cos(a)) * 8, Math.abs(k) * 9 + 1.5, 7);
  V.sun.intensity = up ? .8 + 1.2 * day : .9;
  V.hemi.intensity = .7 + .4 * day;
  V.disc.visible = up; V.moon.visible = !up;
  const sx = -Math.cos(a) * 5;
  V.disc.position.set(sx, Math.max(k, 0) * 2.8 + .5, -12); V.moon.position.set(-sx, Math.max(-k, 0) * 2.8 + .5, -12);
  return day;
}
function size(V){
  const w = V.canvas.clientWidth, h = V.canvas.clientHeight;
  if(!w || !h) return;
  const pr = V.r.getPixelRatio();
  if(V.canvas.width !== Math.round(w * pr) || V.canvas.height !== Math.round(h * pr)){
    V.r.setSize(w, h, false); V.cam.aspect = w / h;
    // l'angle de vue est calculé pour que la scène remplisse la largeur, quel que soit le format
    const d = 12.6, fov = 2 * Math.atan(V.fitW / 2 / (d * w / h)) * 180 / Math.PI;
    V.cam.fov = THREE.MathUtils.clamp(fov, 26, 50);
    const sx = V.shift || 0; V.cam.position.x = sx; V.cam.lookAt(sx, 1, -.4); V.cam.updateProjectionMatrix();
  }
}

const POSE = {
  work: {p: [2.0, .12, -.35], r: [0, 0, 0], helmet: true, arms: -1.05, anim: /work|scan|type|idle/i},
  home: {p: [-1.5, .12, .95], r: [0, .4, 0], helmet: false, arms: 0, anim: /idle|stand/i},
  sleep: {p: [-2.15, .62, .4], r: [0, 0, Math.PI / 2], helmet: false, arms: 0, anim: /sleep|lie|idle/i}
};
let state = {h: 0, toi: 'sleep', belt: false}, last = 0;
window.S3D = (h, toi, belt) => { state = {h, toi, belt}; };
const WARM = new THREE.Color('#ffcf4a'), OFF = new THREE.Color(0), ALARM = new THREE.Color('#ff2a2a');

function loop(t){
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  const h = state.h, hh = ((h % 24) + 24) % 24, asleep = hh < 7 || hh >= 23;
  size(L); light(L, h);
  L.yacht.position.y = -.15 + Math.sin(t / 700) * .05; L.yacht.rotation.z = Math.sin(t / 900) * .025;
  L.palm.rotation.z = Math.sin(t / 1300) * .015;
  L.riche.arms[1].rotation.z = asleep ? .1 : .5;
  play('riche', asleep ? /sleep|lie|idle/i : /drink|sip|idle/i);
  L.mixers.forEach(m => m.update(dt));
  L.r.render(L.scene, L.cam);

  size(T); const day = light(T, h);
  const Q = POSE[state.toi] || POSE.home, working = state.toi === 'work';
  T.me.position.set(...Q.p); T.me.rotation.set(...Q.r);
  T.helmet.visible = T.vest.visible = Q.helmet && !T.noHelmet; T.me.hair.visible = !T.helmet.visible;
  const bob = working && state.belt ? Math.sin(t / 160) * .18 : 0;
  T.me.arms[0].rotation.x = Q.arms + bob; T.me.arms[1].rotation.x = Q.arms - bob;
  play('ouvrier', Q.anim);
  const home = state.toi === 'home', dark = day < .5;
  T.lamp.intensity = home && dark ? 4 : 0;
  T.win.material.emissive.copy(home && dark ? WARM : OFF);
  // le réveil clignote juste avant 7 h
  T.clock.material.emissive.copy(hh >= 6.5 && hh < 7 && Math.floor(t / 300) % 2 ? ALARM : OFF);
  T.hand.rotation.z = -hh / 12 * Math.PI * 2;
  // la fenêtre allumée : un halo en CSS au-dessus de la teinte de nuit, placé là où la fenêtre apparaît à l'écran
  const lit = home && dark, sc = document.getElementById('toisc');
  sc.classList.toggle('lit', lit);
  if(lit){ const v = T.win.getWorldPosition(new THREE.Vector3()).project(T.cam); sc.style.setProperty('--wx', ((v.x + 1) / 2 * 100).toFixed(1) + '%'); sc.style.setProperty('--wy', ((1 - v.y) / 2 * 100).toFixed(1) + '%'); }
  T.flamp.intensity = working ? 3 : 0;
  T.fwins.forEach(w => w.material.emissive.copy(working && dark ? WARM : OFF));
  T.laser.visible = state.belt;
  if(state.belt) T.parcels.forEach(p => { p.position.x += dt * .9; if(p.position.x > 4.15) p.position.x -= 3.7; });
  T.mixers.forEach(m => m.update(dt));
  T.r.render(T.scene, T.cam);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.querySelector('.app').classList.add('has3d');
