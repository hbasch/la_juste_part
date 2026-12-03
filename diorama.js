// Deux dioramas en 3D (la plage ; la maison et l'usine) éclairés par le même soleil.
// Le jeu appelle window.S3D(heure, etatToi, tapisEnMarche) à chaque image.
// Les objets sont d'abord des formes simples ; si un modèle .glb est listé dans
// models/manifest.json, il remplace la forme correspondante (voir SLOTS plus bas).
// Si WebGL ou three.js ne se chargent pas, les dessins SVG du jeu restent affichés.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const C = {
  daySky: new THREE.Color('#9fd4e6'), duskSky: new THREE.Color('#f2a66b'), nightSky: new THREE.Color('#141d36'),
  sun: new THREE.Color('#fff4dd'), dusk: new THREE.Color('#ffb070'), moon: new THREE.Color('#8fa6ff')
};
const mat = (c, e) => new THREE.MeshLambertMaterial({color: c, flatShading: true, emissive: e || 0x000000});
const add = (parent, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const box = (p, w, h, d, c, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), typeof c === 'object' ? c : mat(c), x, y, z);
const cyl = (p, rt, rb, h, c, x, y, z, seg = 8) => add(p, new THREE.CylinderGeometry(rt, rb, h, seg), mat(c), x, y, z);
const ball = (p, r, c, x, y, z) => add(p, new THREE.SphereGeometry(r, 10, 8), typeof c === 'object' ? c : mat(c), x, y, z);
const group = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

// une figurine, les pieds à l'origine
function person(p, shirt, legs, skin = '#f2c9a5'){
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
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = C.daySky.clone();
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 100);
  cam.position.set(0, 4.8, 11.2); cam.lookAt(0, 1, -.4);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a60, .6); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: .5, far: 40});
  sun.shadow.bias = -.001; scene.add(sun); scene.add(sun.target);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(.55, 20), new THREE.MeshBasicMaterial({color: '#fff1a8'}));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(.42, 20), new THREE.MeshBasicMaterial({color: '#f3efd6'}));
  scene.add(disc, moon);
  return {r, scene, cam, hemi, sun, disc, moon, canvas, mixers: []};
}

// ---------- la plage ----------
const L = setup(document.getElementById('c3l'));
{
  const s = L.scene;
  box(s, 11, .5, 6, '#e8d3a0', 0, -.25, 1.6);
  box(s, 11, .3, 6, '#2a9fc4', 0, -.4, -4.2);
  L.parasol = group(s, -2.3, 0, .7);
  cyl(L.parasol, .05, .05, 2.3, '#8a5a2b', 0, 1.15, 0);
  add(L.parasol, new THREE.ConeGeometry(1.4, .6, 8), mat('#d1001c'), 0, 2.45, 0);
  L.transat = group(s, -.1, 0, .9);
  box(L.transat, 2.3, .12, .8, '#ffffff', 0, .45, 0);
  [-1, 1].forEach(x => box(L.transat, .08, .4, .7, '#ffffff', x, .2, 0));
  box(L.transat, .9, .12, .8, '#ffffff', 1.45, .75, 0).rotation.z = .6;
  L.riche = person(s, '#f2c9a5', '#2b6e8f'); L.riche.rotation.z = -Math.PI / 2 + .22; L.riche.position.set(-.45, .76, .9);
  box(L.riche, .05, .32, .07, '#111111', .19, 1.56, .19);
  L.table = group(s, -1.6, 0, 1.6);
  cyl(L.table, .35, .35, .5, '#c9b38a', 0, .25, 0, 10);
  box(L.table, .25, .3, .25, '#e94e77', 0, .65, 0);
  L.yacht = group(s, 2.6, -.1, -3.2);
  box(L.yacht, 3.2, .55, 1, '#ffffff', 0, 0, 0);
  box(L.yacht, 1.6, .5, .8, '#e6ebf2', .3, .5, 0);
  box(L.yacht, .9, .3, .7, '#1b2f5e', .4, .5, .02);
  [-.6, -.2, .2, .6].forEach(x => ball(L.yacht, .06, '#1b2f5e', x, .05, .51));
}

// ---------- la maison et l'usine ----------
const T = setup(document.getElementById('c3t'));
{
  const s = T.scene;
  box(s, 11, .5, 6, '#8f8a7e', 0, -.25, 1.2);
  // la maison (une maison de poupée sans façade)
  box(s, 3.6, .12, 3, '#b9a98a', -2.6, .06, .4);
  box(s, 3.6, 2.6, .15, '#e4dccb', -2.6, 1.3, -1.1);
  box(s, .15, 2.6, 3, '#d8cfbc', -4.4, 1.3, .4);
  T.win = box(s, 1, .8, .06, mat('#9fd4e6'), -2.2, 1.6, -1.0);
  T.lit = group(s, -3.1, .12, .4);
  box(T.lit, 2, .35, 1, '#d9d4e6', 0, .17, 0);
  box(T.lit, 1.4, .14, 1.02, '#6b7bb0', .3, .4, 0);
  box(T.lit, .45, .14, .7, '#ffffff', -.75, .4, 0);
  box(s, .9, .5, .5, '#7a4b3a', -1.4, .3, -.6);
  T.lamp = new THREE.PointLight('#ffcf7a', 0, 6); T.lamp.position.set(-2.4, 2.2, .3); s.add(T.lamp);
  // l'usine
  box(s, 4.2, .12, 3, '#7d8088', 2.3, .06, .4);
  box(s, 4.2, 3, .15, '#bdb8ab', 2.3, 1.5, -1.1);
  box(s, .15, 3, 3, '#a9a499', 4.4, 1.5, .4);
  T.fwins = [1, 2.3, 3.6].map(x => box(s, .9, .6, .06, mat('#9fd4e6'), x, 2.3, -1.0));
  T.tapis = group(s, 2.3, .12, .5);
  box(T.tapis, 3.8, .45, .7, '#3a3d42', 0, .38, 0);
  [-1.7, 0, 1.7].forEach(x => box(T.tapis, .1, .4, .6, '#2a2c30', x, .08, 0));
  box(T.tapis, .5, .8, .5, '#2a2c30', 1.2, 1.13, 0);
  T.laser = box(s, .05, .05, .6, mat('#ff1f3d', '#ff1f3d'), 3.5, .95, .5);
  T.parcels = [0, 1, 2, 3].map(i => { const g = group(s, .6 + i * 1.1, .84, .5); box(g, .4, .32, .4, '#c8a06a', 0, .16, 0); return g; });
  T.flamp = new THREE.PointLight('#e8f0ff', 0, 7); T.flamp.position.set(2.3, 2.8, .6); s.add(T.flamp);
  T.me = person(s, '#2f5d8c', '#1f2f45');
  T.helmet = new THREE.Mesh(new THREE.SphereGeometry(.21, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffd23f'));
  T.helmet.position.set(0, 1.58, 0); T.me.add(T.helmet);
}

// ---------- modèles Meshy (facultatifs) ----------
// fit : taille visée en unités de scène (1 unité ≈ 1 m) ; 'h' = hauteur, 'l' = plus grande longueur au sol.
// y : décalage vertical après pose au sol ; ry : rotation autour de la verticale (radians).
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
fetch('models/manifest.json').then(r => r.ok ? r.json() : []).then(list => list.forEach(name => {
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

// ---------- lumière ----------
function light(V, h){
  const a = (h - 6) / 24 * Math.PI * 2, k = Math.sin(a);
  const day = THREE.MathUtils.clamp((k + .1) / .45, 0, 1), dusk = THREE.MathUtils.clamp(1 - Math.abs(k) / .25, 0, 1);
  V.scene.background.copy(C.nightSky).lerp(C.daySky, day).lerp(C.duskSky, dusk * .55);
  const up = k >= 0;
  V.sun.position.set((up ? -Math.cos(a) : Math.cos(a)) * 8, Math.abs(k) * 9 + 1.5, 7);
  V.sun.color.copy(up ? C.sun : C.moon).lerp(C.dusk, up ? dusk * .7 : 0);
  V.sun.intensity = up ? .4 + 2.4 * day : .5;
  V.hemi.intensity = .25 + .65 * day;
  V.hemi.color.copy(V.scene.background);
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
    V.cam.fov = w / h < 1 ? 40 : 32; V.cam.updateProjectionMatrix();
  }
}

const POSE = {
  work: {p: [2.0, .12, -.35], r: [0, 0, 0], helmet: true, anim: /work|scan|type|idle/i},
  home: {p: [-1.4, .12, .9], r: [0, .4, 0], helmet: false, anim: /idle|stand/i},
  sleep: {p: [-2.15, .58, .4], r: [0, 0, Math.PI / 2], helmet: false, anim: /sleep|lie|idle/i}
};
let state = {h: 0, toi: 'sleep', belt: false}, last = 0;
window.S3D = (h, toi, belt) => { state = {h, toi, belt}; };

function loop(t){
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  const h = state.h, hh = ((h % 24) + 24) % 24, asleep = hh < 7 || hh >= 23;
  size(L); light(L, h);
  L.yacht.position.y = -.1 + Math.sin(t / 700) * .05; L.yacht.rotation.z = Math.sin(t / 900) * .03;
  play('riche', asleep ? /sleep|lie|idle/i : /drink|sip|idle/i);
  L.mixers.forEach(m => m.update(dt));
  L.r.render(L.scene, L.cam);
  size(T); const day = light(T, h);
  const P = POSE[state.toi] || POSE.home;
  T.me.position.set(...P.p); T.me.rotation.set(...P.r); T.helmet.visible = P.helmet && !T.noHelmet;
  play('ouvrier', P.anim);
  const home = state.toi === 'home', dark = day < .5, working = state.toi === 'work';
  T.lamp.intensity = home && dark ? 6 : 0;
  T.win.material.color.copy(T.scene.background); T.win.material.emissive.set(home && dark ? '#ffcf7a' : '#000000');
  T.flamp.intensity = working ? 5 : 0;
  T.fwins.forEach(w => { w.material.color.copy(T.scene.background); w.material.emissive.set(working && dark ? '#e8f0ff' : '#000000'); });
  T.laser.visible = state.belt;
  if(state.belt) T.parcels.forEach(p => { p.position.x += dt * .9; if(p.position.x > 4.2) p.position.x -= 4.4; });
  T.mixers.forEach(m => m.update(dt));
  T.r.render(T.scene, T.cam);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.querySelector('.app').classList.add('has3d');
