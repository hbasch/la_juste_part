// Deux dioramas en 3D (la plage ; la maison et l'usine) éclairés par le même soleil.
// Style : maquette imprimée, pas de rendu « réaliste ». Ombres en aplats (2 tons),
// contours à l'encre, palette réduite du site (papier, encre, rouge, bleu, jaune).
// La teinte jour/nuit et la trame de points sont ajoutées par-dessus en CSS (index.html).
// Le jeu appelle window.S3D(heure, etatToi, tapisEnMarche) à chaque image.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const P = {paper: '#efe6d0', paper2: '#ddd0b4', sand: '#e6d2a2', ink: '#1c1d20', grey: '#9b958a', dark: '#4a4b50',
  red: '#c4001a', blue: '#14228f', sea: '#2f4fb0', yellow: '#ffd23f', skin: '#e9c3a0', wood: '#8a5a2b'};

// deux tons seulement : lumière ou ombre, sans dégradé
const GRAD = new THREE.DataTexture(new Uint8Array([110, 110, 110, 255, 255, 255, 255, 255]), 2, 1);
GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true;
const INK = new THREE.LineBasicMaterial({color: P.ink});
const mat = (c, e) => new THREE.MeshToonMaterial({color: c, gradientMap: GRAD, emissive: e || 0x000000});
const add = (parent, geo, m, x, y, z, edges = 30) => {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
  if(edges) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edges), INK));
  parent.add(o); return o;
};
const box = (p, w, h, d, c, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), typeof c === 'object' ? c : mat(c), x, y, z);
const cyl = (p, rt, rb, h, c, x, y, z, seg = 8) => add(p, new THREE.CylinderGeometry(rt, rb, h, seg), mat(c), x, y, z);
const ball = (p, r, c, x, y, z) => add(p, new THREE.SphereGeometry(r, 8, 6), typeof c === 'object' ? c : mat(c), x, y, z, 0);
const group = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

// une figurine en bois peint, les pieds à l'origine
function person(p, shirt, legs, skin = P.skin){
  const g = new THREE.Group(); p.add(g);
  box(g, .16, .7, .22, legs, -.1, .35, 0); box(g, .16, .7, .22, legs, .1, .35, 0);
  box(g, .46, .62, .28, shirt, 0, 1.02, 0);
  box(g, .12, .55, .14, shirt, -.3, 1.05, 0); box(g, .12, .55, .14, shirt, .3, 1.05, 0);
  ball(g, .19, skin, 0, 1.52, 0);
  return g;
}

function setup(canvas){
  const r = new THREE.WebGLRenderer({canvas, antialias: true});
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(P.paper);
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 100);
  cam.position.set(0, 4.8, 11.2); cam.lookAt(0, 1, -.4);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, .9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: .5, far: 40});
  sun.shadow.bias = -.002; scene.add(sun); scene.add(sun.target);
  // le soleil : un disque rouge, comme sur une affiche ; la lune : un disque papier cerclé d'encre
  const disc = new THREE.Mesh(new THREE.CircleGeometry(.6, 32), new THREE.MeshBasicMaterial({color: P.red}));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(.45, 32), new THREE.MeshBasicMaterial({color: '#fffaf0'}));
  moon.add(new THREE.LineLoop(new THREE.EdgesGeometry(new THREE.CircleGeometry(.45, 32)), INK));
  scene.add(disc, moon);
  return {r, scene, cam, hemi, sun, disc, moon, canvas, mixers: []};
}

// ---------- la plage ----------
const L = setup(document.getElementById('c3l'));
{
  const s = L.scene;
  box(s, 11, .5, 6, P.sand, 0, -.25, 1.6);
  box(s, 11, .3, 6, P.sea, 0, -.4, -4.2);
  // trois vagues dessinées
  [[-3, -2.2], [0.5, -3.6], [-1, -5]].forEach(([x, z]) => box(s, 1.2, .02, .06, '#ffffff', x, -.24, z));
  L.parasol = group(s, -2.3, 0, .7);
  cyl(L.parasol, .05, .05, 2.3, P.wood, 0, 1.15, 0);
  add(L.parasol, new THREE.ConeGeometry(1.4, .6, 8), mat(P.red), 0, 2.45, 0);
  L.transat = group(s, -.1, 0, .9);
  box(L.transat, 2.3, .12, .8, P.paper, 0, .45, 0);
  [-1, 1].forEach(x => box(L.transat, .08, .4, .7, P.wood, x, .2, 0));
  box(L.transat, .9, .12, .8, P.paper, 1.45, .75, 0).rotation.z = .6;
  L.riche = person(s, P.skin, P.red); L.riche.rotation.z = -Math.PI / 2 + .22; L.riche.position.set(-.45, .76, .9);
  box(L.riche, .05, .32, .07, P.ink, .19, 1.56, .19);
  L.table = group(s, -1.6, 0, 1.6);
  cyl(L.table, .35, .35, .5, P.paper2, 0, .25, 0, 10);
  box(L.table, .2, .3, .2, P.red, 0, .65, 0);
  L.yacht = group(s, 2.6, -.1, -3.2);
  box(L.yacht, 3.2, .55, 1, '#ffffff', 0, 0, 0);
  box(L.yacht, 1.6, .5, .8, P.paper, .3, .5, 0);
  box(L.yacht, .9, .26, .7, P.ink, .4, .5, .03);
  box(L.yacht, .8, .3, .6, '#ffffff', .4, .9, 0);
}

// ---------- la maison et l'usine ----------
const T = setup(document.getElementById('c3t'));
T.shift = -.6; // sur écran étroit, on décale vers la maison pour ne pas la couper
{
  const s = T.scene;
  box(s, 11, .5, 6, P.grey, 0, -.25, 1.2);
  // la maison (une maison de poupée sans façade)
  box(s, 3.6, .12, 3, P.paper2, -2.6, .06, .4);
  box(s, 3.6, 2.6, .15, P.paper, -2.6, 1.3, -1.1);
  box(s, .15, 2.6, 3, P.paper2, -4.4, 1.3, .4);
  T.win = box(s, 1, .8, .06, mat(P.blue), -2.2, 1.6, -1.0);
  T.lit = group(s, -3.1, .12, .4);
  box(T.lit, 2, .35, 1, P.paper, 0, .17, 0);
  box(T.lit, 1.4, .14, 1.02, P.blue, .3, .4, 0);
  box(T.lit, .45, .14, .7, '#ffffff', -.75, .4, 0);
  box(s, .9, .5, .5, P.wood, -1.4, .3, -.6);
  T.lamp = new THREE.PointLight('#ffcf7a', 0, 6); T.lamp.position.set(-2.4, 2.2, .3); s.add(T.lamp);
  // l'usine
  box(s, 4.2, .12, 3, P.dark, 2.3, .06, .4);
  box(s, 4.2, 3, .15, P.paper2, 2.3, 1.5, -1.1);
  box(s, .15, 3, 3, P.grey, 4.4, 1.5, .4);
  T.fwins = [1, 2.3, 3.6].map(x => box(s, .9, .6, .06, mat(P.blue), x, 2.3, -1.0));
  T.tapis = group(s, 2.3, .12, .5);
  box(T.tapis, 3.8, .45, .7, P.dark, 0, .38, 0);
  [-1.7, 0, 1.7].forEach(x => box(T.tapis, .1, .4, .6, P.ink, x, .08, 0));
  box(T.tapis, .5, .8, .5, P.ink, 1.2, 1.13, 0);
  T.laser = box(s, .05, .05, .6, mat(P.red, P.red), 3.5, .95, .5);
  T.parcels = [0, 1, 2, 3].map(i => { const g = group(s, .6 + i * 1.1, .84, .5); box(g, .4, .32, .4, '#c8a06a', 0, .16, 0); return g; });
  T.flamp = new THREE.PointLight('#fff6e0', 0, 7); T.flamp.position.set(2.3, 2.8, .6); s.add(T.flamp);
  T.me = person(s, P.blue, P.ink);
  T.helmet = new THREE.Mesh(new THREE.SphereGeometry(.21, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(P.yellow));
  T.helmet.position.set(0, 1.58, 0); T.me.add(T.helmet);
}

// ---------- modèles .glb (facultatifs) ----------
// Tout modèle listé dans models/manifest.json remplace la forme correspondante.
const SLOTS = {
  yacht:   {g: () => L.yacht, fit: 3.4, by: 'l', y: -.28},
  transat: {g: () => L.transat, fit: 2.4, by: 'l'},
  parasol: {g: () => L.parasol, fit: 2.8, by: 'h'},
  table:   {g: () => L.table, fit: .95, by: 'h'},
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
  loader.loadAsync(`models/${name}.glb`).then(gltf => {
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
    V.cam.fov = w / h < 1 ? 46 : 34;
    const sx = w / h < 1.3 ? (V.shift || 0) : 0; V.cam.position.x = sx; V.cam.lookAt(sx, 1, -.4); V.cam.updateProjectionMatrix();
  }
}

const POSE = {
  work: {p: [2.0, .12, -.35], r: [0, 0, 0], helmet: true, anim: /work|scan|type|idle/i},
  home: {p: [-1.4, .12, .9], r: [0, .4, 0], helmet: false, anim: /idle|stand/i},
  sleep: {p: [-2.15, .58, .4], r: [0, 0, Math.PI / 2], helmet: false, anim: /sleep|lie|idle/i}
};
let state = {h: 0, toi: 'sleep', belt: false}, last = 0;
window.S3D = (h, toi, belt) => { state = {h, toi, belt}; };
const WARM = new THREE.Color('#ffcf4a'), OFF = new THREE.Color(0);

function loop(t){
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  const h = state.h, hh = ((h % 24) + 24) % 24, asleep = hh < 7 || hh >= 23;
  size(L); light(L, h);
  L.yacht.position.y = -.1 + Math.sin(t / 700) * .05; L.yacht.rotation.z = Math.sin(t / 900) * .03;
  play('riche', asleep ? /sleep|lie|idle/i : /drink|sip|idle/i);
  L.mixers.forEach(m => m.update(dt));
  L.r.render(L.scene, L.cam);
  size(T); const day = light(T, h);
  const Q = POSE[state.toi] || POSE.home;
  T.me.position.set(...Q.p); T.me.rotation.set(...Q.r); T.helmet.visible = Q.helmet && !T.noHelmet;
  play('ouvrier', Q.anim);
  const home = state.toi === 'home', dark = day < .5, working = state.toi === 'work';
  T.lamp.intensity = home && dark ? 4 : 0;
  T.win.material.emissive.copy(home && dark ? WARM : OFF);
  // la fenêtre allumée : un halo en CSS au-dessus de la teinte de nuit, placé là où la fenêtre apparaît à l'écran
  const lit = home && dark, sc = document.getElementById('toisc');
  sc.classList.toggle('lit', lit);
  if(lit){ const v = T.win.getWorldPosition(new THREE.Vector3()).project(T.cam); sc.style.setProperty('--wx', ((v.x + 1) / 2 * 100).toFixed(1) + '%'); sc.style.setProperty('--wy', ((1 - v.y) / 2 * 100).toFixed(1) + '%'); }
  T.flamp.intensity = working ? 3 : 0;
  T.fwins.forEach(w => w.material.emissive.copy(working && dark ? WARM : OFF));
  T.laser.visible = state.belt;
  if(state.belt) T.parcels.forEach(p => { p.position.x += dt * .9; if(p.position.x > 4.2) p.position.x -= 4.4; });
  T.mixers.forEach(m => m.update(dt));
  T.r.render(T.scene, T.cam);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.querySelector('.app').classList.add('has3d');
