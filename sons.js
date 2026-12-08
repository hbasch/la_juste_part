// Sons des deux jeux, fabriqués à la volée dans le navigateur (Web Audio) : aucun fichier à charger,
// donc rien de lourd sur téléphone. Tout passe par un compresseur pour éviter la saturation quand on clique vite.
// Usage : SON.scan(), SON.achat('yacht'), etc. Le premier son est débloqué par un clic (règle des navigateurs).
(function(){
  let ctx = null, out = null, noiseBuf = null;
  const last = {};
  function init(){
    if(ctx) { if(ctx.state === 'suspended') ctx.resume(); return ctx; }
    try{
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .15;
      out = ctx.createGain(); out.gain.value = muted ? 0 : .55; out.connect(comp); comp.connect(ctx.destination);
      setTimeout(load, 0);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }catch(e){ ctx = null; }
    return ctx;
  }
  // un même son ne repart pas avant `ms` millisecondes (clics en rafale)
  const ok = (name, ms) => { const t = performance.now(); if(last[name] && t - last[name] < ms) return false; last[name] = t; return !!init(); };
  const env = (g, t, a, peak, dur) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); };
  function tone(f, at, dur, peak, o = {}){
    const t = ctx.currentTime + at, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if(o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    if(o.detune) osc.detune.value = o.detune;
    env(g, t, o.a || .004, peak, dur);
    let node = osc;
    if(o.lp){ const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; osc.connect(fl); node = fl; }
    node.connect(g); g.connect(out); osc.start(t); osc.stop(t + dur + .05);
  }
  function noise(at, dur, peak, o = {}){
    const t = ctx.currentTime + at, src = ctx.createBufferSource(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
    src.buffer = noiseBuf; src.loop = true;
    fl.type = o.type || 'bandpass'; fl.frequency.setValueAtTime(o.f || 1000, t); fl.Q.value = o.q || 1;
    if(o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    env(g, t, o.a || .003, peak, dur);
    if(o.am){ // modulation d'amplitude (pales d'hélicoptère)
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = o.am; lg.gain.value = peak * .9;
      lfo.connect(lg); lg.connect(g.gain); lfo.start(t); lfo.stop(t + dur + .05);
    }
    src.connect(fl); fl.connect(g); g.connect(out); src.start(t, Math.random() * .5); src.stop(t + dur + .05);
  }
  // Bruitages enregistrés (générés avec ElevenLabs, dossier /sons). Chargés au premier geste ;
  // tant qu'un fichier n'est pas prêt (ou s'il manque), on garde le son synthétisé.
  const BASE = (document.currentScript && document.currentScript.src || location.href).replace(/[^/]*$/, '') + 'sons/';
  const FILES = ['kaching', 'placement', 'yacht', 'jet', 'heli', 'car', 'fete', 'orbite', 'mecenat', 'rupture', 'tampon', 'hausse', 'baisse', 'alerte', 'impot', 'depart', 'cloche'];
  const BUF = {}; let loading = false;
  function load(){
    if(loading || !ctx) return; loading = true;
    FILES.forEach(n => fetch(BASE + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => ctx.decodeAudioData(a)).then(b => { BUF[n] = b; }).catch(() => {}));
  }
  // joue un bruitage enregistré ; renvoie false s'il n'est pas disponible (on synthétise alors)
  function play(n, vol = 1, rate = 1){
    const b = BUF[n]; if(!b || !ctx) return false;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = b; src.playbackRate.value = rate; g.gain.value = vol;
    src.connect(g); g.connect(out); src.start(); return true;
  }
  // petite cloche : partiels inharmoniques qui s'éteignent
  const bell = (f, at, peak, dur = .7) => { [1, 2.76, 5.4].forEach((m, i) => tone(f * m, at, dur / (1 + i * .6), peak / (1 + i * 1.6))); };

  const SON = {
    debloque: () => init(),
    // ---------- Pendant ce temps ----------
    scan(){ if(!ok('scan', 40)) return; tone(2960, 0, .09, .22, {a: .002}); tone(5920, 0, .05, .04); noise(0, .02, .08, {f: 6000, q: .7}); },
    rate(){ if(!ok('rate', 300)) return; tone(155, 0, .16, .22, {type: 'square', lp: 900}); tone(146, .19, .22, .2, {type: 'square', lp: 900}); },
    imprime(){ if(!ok('imprime', 120)) return; for(let i = 0; i < 9; i++) noise(i * .022, .012, .07, {f: 3200 + (i % 3) * 400, q: 4}); tone(95, 0, .2, .03, {type: 'sawtooth', lp: 300}); },
    pieces(){ if(!ok('pieces', 150)) return; [0, .05, .11].forEach((at, i) => tone(3400 + Math.random() * 1600, at, .12, .05 - i * .01)); },
    pointeuse(){ if(!ok('pointeuse', 400)) return; noise(0, .03, .25, {f: 2500, q: .8}); tone(110, .03, .14, .3, {to: 55}); noise(.05, .08, .12, {type: 'lowpass', f: 700}); },
    cloche(){ if(!ok('cloche', 800)) return; if(play('cloche', .8)) return; bell(880, 0, .16, 1.2); bell(660, .28, .14, 1.4); },
    bon(){ if(!ok('bon', 300)) return; tone(660, 0, .12, .14); tone(990, .1, .2, .14); },
    faux(){ if(!ok('faux', 300)) return; tone(330, 0, .16, .14, {type: 'triangle'}); tone(220, .14, .3, .14, {type: 'triangle'}); },
    touche(){ if(!ok('touche', 60)) return; noise(0, .025, .3, {f: 1800, q: 1.2}); tone(300, 0, .04, .08, {type: 'square', lp: 1200}); },
    caisse(){ // touche, tiroir qui s'ouvre, « ka-ching »
      if(!ok('caisse', 500)) return;
      SON.touche(); noise(.12, .18, .22, {type: 'lowpass', f: 500}); tone(70, .12, .18, .25, {to: 45});
      noise(.3, .05, .12, {f: 5000, q: 2}); bell(2093, .32, .12, .9); bell(2637, .4, .1, 1);
    },
    // ---------- Qui arrivera à dépenser ? ----------
    // « ka-ching » léger à chaque achat, puis un bruit propre à l'objet
    achat(kind, placement){
      if(!init()) return;
      if(ok('kaching', 45) && !play('kaching', .55, .96 + Math.random() * .08)){ noise(0, .015, .12, {f: 4000, q: 1}); tone(1568, .01, .09, .07); tone(2093, .06, .18, .07); }
      if(placement){ if(ok('placement', 90) && !play('placement', .8)){ noise(0, .04, .3, {type: 'lowpass', f: 900}); tone(90, 0, .1, .22, {to: 55}); } return; }
      const S = FX[kind]; if(!S) return;
      if(BUF[kind]){ if(ok('s_' + kind, FX_MS[kind] || 250)) play(kind, FX_VOL[kind] || .7); } else S();
    },
    rupture(){ if(!ok('rupture', 150)) return; if(play('rupture')) return; tone(180, 0, .12, .18, {type: 'triangle', lp: 800}); },
    tampon(){ if(!ok('tampon', 1000)) return; if(play('tampon')) return; noise(0, .05, .5, {type: 'lowpass', f: 1200}); tone(70, 0, .35, .5, {to: 38}); noise(.04, .12, .15, {f: 2400, q: .6}); },
    hausse(){ if(!ok('ev', 300)) return; if(play('hausse', .8)) return; [523, 659, 784].forEach((f, i) => tone(f, i * .07, .16, .1, {type: 'triangle'})); },
    baisse(){ if(!ok('ev', 300)) return; if(play('baisse', .8)) return; [784, 659, 523].forEach((f, i) => tone(f, i * .08, .18, .1, {type: 'triangle'})); },
    alerte(){ if(!ok('alerte', 400)) return; if(play('alerte')) return; tone(988, 0, .1, .12, {type: 'square', lp: 2500}); tone(1319, .12, .14, .12, {type: 'square', lp: 2500}); },
    impot(){ if(!ok('impot', 800)) return; if(play('impot')) return; SON.caisse(); [392, 330, 262].forEach((f, i) => tone(f, .5 + i * .14, .3, .12, {type: 'triangle'})); },
    depart(){ if(!ok('depart', 400)) return; if(play('depart')) return; tone(523, 0, .09, .12, {type: 'triangle'}); tone(784, .1, .16, .12, {type: 'triangle'}); }
  };
  // délai minimal entre deux bruitages enregistrés du même objet, et volume
  const FX_MS = {yacht: 600, jet: 450, heli: 400, car: 220, fete: 350, orbite: 900, mecenat: 400};
  const FX_VOL = {yacht: .8, jet: .6, heli: .6, car: .55, fete: .6, orbite: .8, mecenat: .6};
  const FX = {
    yacht(){ if(!ok('yacht', 450)) return; tone(98, 0, .7, .16, {type: 'sawtooth', lp: 520, a: .06}); tone(99.5, 0, .7, .12, {type: 'sawtooth', lp: 520, a: .06, detune: 8}); },
    jet(){ if(!ok('jet', 300)) return; noise(0, .6, .22, {f: 400, to: 3200, q: .9, a: .08}); },
    heli(){ if(!ok('heli', 220)) return; noise(0, .45, .3, {type: 'lowpass', f: 300, am: 14, a: .02}); },
    car(){ if(!ok('car', 120)) return; tone(70, 0, .32, .14, {type: 'sawtooth', to: 210, lp: 900}); },
    fete(){ if(!ok('fete', 200)) return; [0, .12, .2].forEach(at => { noise(at, .09, .28, {type: 'lowpass', f: 2200}); for(let i = 0; i < 4; i++) noise(at + .1 + i * .03, .02, .06, {f: 5000, q: 2}); }); },
    orbite(){ if(!ok('orbite', 500)) return; noise(0, 1.3, .3, {type: 'lowpass', f: 200, to: 900, a: .15}); tone(55, 0, 1.2, .14, {type: 'sawtooth', lp: 200, a: .15}); },
    mecenat(){ if(!ok('mecenat', 300)) return; bell(1047, .05, .08, .8); }
  };
  // ---------- bouton « couper le son », injecté sur chaque page qui charge ce fichier ----------
  let muted = false;
  try{ muted = localStorage.getItem('ljp-muet') === '1'; }catch(e){}
  const applyMute = () => { if(out) out.gain.value = muted ? 0 : .55; };
  function muteBtn(){
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ljp-mute';
    const draw = () => {
      b.innerHTML = muted
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg><span>Son coupé</span>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg><span>Couper le son</span>';
      b.setAttribute('aria-pressed', muted ? 'true' : 'false'); b.setAttribute('aria-label', muted ? 'Remettre le son' : 'Couper le son');
      b.classList.toggle('off', muted);
    };
    b.onclick = e => { e.stopPropagation(); muted = !muted; try{ localStorage.setItem('ljp-muet', muted ? '1' : '0'); }catch(err){} applyMute(); draw(); };
    draw();
    const st = document.createElement('style');
    st.textContent = '.ljp-mute{position:fixed;right:12px;bottom:12px;z-index:9999;display:flex;align-items:center;gap:7px;padding:9px 14px 9px 11px;border:2px solid #1c1d20;background:#ffd23f;color:#1c1d20;font:800 13px/1 Archivo,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em;box-shadow:3px 3px 0 #1c1d20;cursor:pointer}'
      + '.ljp-mute.innav{position:static;margin-left:10px;padding:6px 10px 6px 8px;font-size:12px;box-shadow:2px 2px 0 #c4001a;border-color:#ffd23f}.ljp-mute.innav.off{background:#fff;color:#14228f;border-color:#fff}.ljp-mute svg{width:20px;height:20px}.ljp-mute.off{background:#1c1d20;color:#ffd23f;box-shadow:3px 3px 0 #c4001a}'
      + '.ljp-mute:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #1c1d20}.ljp-mute:focus-visible{outline:3px solid #14228f;outline-offset:2px}'
      + '@media(max-width:899px){.ljp-mute{right:auto;left:10px;bottom:10px;padding:10px}.ljp-mute span{display:none}.ljp-mute svg{width:24px;height:24px}body{padding-bottom:64px}}';
    document.head.appendChild(st);
    // sur ordinateur, s'il y a un menu de site, le bouton s'y range (il ne cache rien du jeu)
    const nav = document.querySelector('[data-mute-slot]') || document.querySelector('.sitenav div');
    const place = () => { const wide = matchMedia('(min-width:900px)').matches; if(nav && wide){ b.classList.add('innav'); nav.appendChild(b); } else { b.classList.remove('innav'); document.body.appendChild(b); } };
    place(); matchMedia('(min-width:900px)').addEventListener('change', place);
  }
  if(document.body) muteBtn(); else addEventListener('DOMContentLoaded', muteBtn);
  // débloque l'audio au premier geste (iOS et Android l'exigent)
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => init(), {once: true, passive: true}));
  window.SON = SON;
})();
