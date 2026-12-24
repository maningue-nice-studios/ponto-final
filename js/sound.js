// Ponto Final. Every sound is calculated here from numbers, so there are no recordings to credit.
// PF.Synth makes the samples (a test script can check them); PF.Sound plays them in the browser.
(() => {
const { clamp, lerp, TAU } = PF, SR = 22050;
const buf = s => new Float32Array(Math.ceil(s * SR));
const make = (sec, f) => { const b = buf(sec); for (let i = 0; i < b.length; i++) b[i] = f(i / SR, i); return b; };
let seed = 9; const noise = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
const env = (t, a, d) => t < a ? t / a : Math.exp(-(t - a) / d);
// two-pole band filter
const band = (b, f, q) => { let l = 0, h = 0, x = 0; const o = new Float32Array(b.length); for (let i = 0; i < b.length; i++) { const F = 2 * Math.sin(Math.PI * Math.min(typeof f === 'function' ? f(i / SR) : f, SR / 6.5) / SR); l += F * x; h = b[i] - l - x / q; x += F * h; o[i] = x; } return o; };
const low = (b, f) => { let y = 0; const k = 1 - Math.exp(-TAU * f / SR), o = new Float32Array(b.length); for (let i = 0; i < b.length; i++) { y += k * (b[i] - y); o[i] = y; } return o; };
const add = (a, b, g = 1, at = 0) => { const o = Math.floor(at * SR); for (let i = 0; i < b.length && i + o < a.length; i++) a[i + o] += b[i] * g; return a; };
const norm = (b, p = .85) => { let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < b.length; i++) b[i] *= p / m; return b; };
const loop = (b, f = .08) => { const n = Math.floor(f * SR), o = b.slice(0, b.length - n); for (let i = 0; i < n; i++) o[i] = o[i] * (i / n) + b[b.length - n + i] * (1 - i / n); return o; };
const tone = (f, sec, d, h = [1]) => make(sec, t => h.reduce((s, a, k) => s + a * Math.sin(TAU * f * (k + 1) * t), 0) * env(t, .004, d));
// a plucked string
const pluck = (f, sec, bright = .5) => { const n = Math.round(SR / f), d = new Float32Array(n), o = buf(sec); let p = 0; for (let i = 0; i < n; i++) d[i] = noise(); for (let k = 0; k < 2 - bright * 2; k++) for (let i = 0; i < n; i++) d[i] = (d[i] + d[(i + 1) % n]) / 2; let last = 0; for (let i = 0; i < o.length; i++) { const v = d[p], nx = d[(p + 1) % n]; o[i] = v; d[p] = (v * (.5 + bright * .2) + nx * (.5 - bright * .2)) * .9955; p = (p + 1) % n; last = v; } const e = Math.floor(.02 * SR); for (let i = 0; i < e; i++) o[o.length - 1 - i] *= i / e; void last; return o; };
// a small throat: buzz through two vowel bands
const V = { a: [760, 1250], e: [480, 1900], i: [310, 2250], o: [470, 880], u: [340, 760] };
const voice = (f0, seq, sec, breath = .06) => { let ph = 0; const at = (t, k) => { const x = clamp(t / sec, 0, .999) * (seq.length - 1), i = Math.floor(x); return lerp(V[seq[i]][k], V[seq[Math.min(i + 1, seq.length - 1)]][k], x - i); }; const src = make(sec, t => { const f = f0(t / sec) * (1 + .012 * Math.sin(TAU * 5.6 * t)); ph += f / SR; ph -= Math.floor(ph); return ((1 - ph * 2) * .8 + noise() * breath); }); const A = band(src, t => at(t, 0), 5), B = band(src, t => at(t, 1), 8), o = buf(sec); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = (A[i] + B[i] * .6) * Math.min(1, t / .03) * Math.min(1, (sec - t) / .09); } return o; };
const crowd = (n, f, seq, sec) => { const o = buf(sec + .25); for (let i = 0; i < n; i++) { const k = .75 + i * .13 + (i % 3) * .06; add(o, voice(t => f(t) * k, seq, sec * (.8 + .2 * ((i * 7) % 5) / 5), .1), 1, (i * 37 % 11) / 60); } return o; };

const SFX = PF.SFX = {
  step: () => norm(low(make(.09, t => noise() * env(t, .002, .016) + Math.sin(TAU * 95 * t) * env(t, .002, .02) * .9), 2100), .5),
  jump: () => norm(make(.2, t => Math.sin(TAU * (260 * t + 900 * t * t)) * env(t, .01, .07)), .35),
  land: () => norm(low(make(.18, t => noise() * env(t, .001, .03) + 1.5 * Math.sin(TAU * (120 * t - 180 * t * t)) * env(t, .002, .05)), 1200), .6),
  whoosh: () => norm(band(make(.45, () => noise()), t => 380 + 2600 * Math.sin(Math.PI * Math.min(1, t / .42)), 1.6).map((v, i) => v * Math.sin(Math.PI * Math.min(1, i / SR / .45))), .55),
  thud: () => norm(low(make(.3, t => Math.sin(TAU * (105 * t - 110 * t * t)) * env(t, .002, .08) * 1.6 + noise() * env(t, .001, .03)), 1500), .8),
  pat: () => norm(low(make(.12, t => noise() * env(t, .002, .02)), 1400), .4),
  careca: () => { const o = buf(.75), tap = f => make(.09, t => Math.sin(TAU * f * t * (1 - t * 2)) * env(t, .001, .018) + noise() * .25 * env(t, .001, .006)); add(o, tap(620), 1); add(o, tap(700), 1, .14); add(o, tap(560), .9, .27); add(o, make(.38, t => Math.sin(TAU * (190 * t + 260 * t * t) + 5 * Math.sin(TAU * 17 * t)) * env(t, .004, .13)), .5, .3); return norm(o, .6); },   // a light pat, and a boing
  splash: () => norm(band(make(.5, t => noise() * env(t, .004, .13)), t => 2600 - 2800 * t, .9), .6),
  plink: () => norm(add(tone(988, .4, .09, [1, .4, .15]), tone(1976, .3, .04), .3), .5),
  ding: () => norm(add(add(tone(1319, .8, .2, [1, .3]), tone(1568, .7, .2, [1, .3]), 1, .09), tone(2093, .6, .18), .8, .18), .5),
  bread: () => norm(band(make(.22, t => noise() * (Math.sin(t * 160) > .1 ? 1 : .2) * env(t, .01, .07)), 1800, 1.2), .35),
  coins: () => { const o = buf(.6); for (let i = 0; i < 6; i++) add(o, tone(2600 + (i * 733) % 1900, .25, .03, [1, 0, .5]), .8, .02 + i * .055 + (i % 2) * .02); return norm(o, .35); },
  brake: () => norm(make(.55, t => (Math.sin(TAU * (1750 - 500 * t) * t) * .4 + noise() * .16) * Math.sin(Math.PI * Math.min(1, t / .55))), .16),
  door: () => { const o = buf(.65); add(o, low(make(.4, t => noise() * Math.min(1, t / .05) * (1 - t / .4)), 900), 1); add(o, low(make(.18, t => noise() * env(t, .001, .025) + Math.sin(TAU * 140 * t) * env(t, .001, .04)), 1700), 1.6, .38); return norm(o, .6); },
  green: () => norm(add(tone(784, .4, .1, [1, .5, .2]), tone(1175, .5, .14, [1, .5, .2]), 1, .1), .5),
  honk: () => norm(make(.42, t => { const s = f => 2 * ((f * t) % 1) - 1; return (s(392) + s(494)) * (t > .15 && t < .2 ? 0 : 1) * Math.min(1, t / .01) * Math.min(1, (.42 - t) / .03); }), .36),
  honk2: () => norm(make(.3, t => { const s = f => ((f * t) % 1) < .4 ? 1 : -1; return (s(620) + s(740)) * Math.min(1, t / .01) * Math.min(1, (.3 - t) / .03); }), .24),
  beep: () => norm(make(.26, t => (((830 * t) % 1) < .5 ? 1 : -1) * (t > .1 && t < .15 ? 0 : 1) * Math.min(1, t / .008) * Math.min(1, (.26 - t) / .02)), .22),
  revs: () => { let ph = 0; return norm(low(make(1.3, t => { const f = 48 + 58 * Math.pow(Math.sin(Math.PI * ((t * 1.55) % 1)), 2); ph += f / SR; ph -= Math.floor(ph); return (ph * 2 - 1 + noise() * .15) * Math.min(1, t / .05) * Math.min(1, (1.3 - t) / .2); }), 700), .75); },
  grab: () => { const o = buf(.7); add(o, SFX.whoosh(), .8); add(o, SFX.land(), 1.2, .16); add(o, tone(196, .5, .16, [1, .6, .4]), .6, .17); add(o, tone(392, .5, .2, [1, .4]), .5, .17); return norm(o, .8); },
  cheer: () => norm(add(crowd(9, t => 235 + 120 * Math.sin(Math.PI * Math.min(1, t * 1.3)), ['e', 'e', 'a', 'a'], 1.15), band(make(1.2, t => noise() * Math.max(0, Math.sin(t * 58)) * Math.min(1, t / .2) * (1.2 - t)), 1700, .8), .5), .7),
  aww: () => norm(crowd(7, t => 260 - 95 * t, ['a', 'o', 'o', 'u'], 1.1), .5),
  start: () => { const o = buf(1); [523, 659, 784, 1047].forEach((f, i) => add(o, pluck(f, .6, .8), .8, i * .075)); return norm(o, .6); },
  end: () => { const o = buf(1.5); [659, 587, 494, 523].forEach((f, i) => add(o, pluck(f, .8, .6), .8, i * .16)); return norm(o, .55); },
  record: () => { const o = buf(1.7); [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => add(o, pluck(f, .8, .8), .8, i * .11)); return norm(add(o, SFX.cheer(), .5, .3), .7); },
  zito: () => norm(voice(t => 205 + 60 * Math.sin(Math.PI * t), ['a', 'e', 'o'], .34), .5),
  mama: () => norm(voice(t => 285 + 40 * Math.sin(Math.PI * t * 1.5), ['o', 'a', 'i'], .4), .42),
  driver: () => norm(voice(t => 128 + 34 * Math.sin(Math.PI * t), ['i', 'o', 'a'], .42), .55),
  people: () => norm(crowd(4, t => 240 + 45 * Math.sin(Math.PI * t), ['a', 'a', 'e', 'a'], .42), .5),
};
const LOOPS = PF.LOOPS = {
  engine: () => { let ph = 0; const f = 44, b = make(1 + .08, (t) => { ph += f / SR; ph -= Math.floor(ph); const k = Math.sin(TAU * f * t * .5); return (ph * 2 - 1) * .6 + k * .5 + noise() * .12; }); return norm(loop(low(b, 480)), .7); },
  bike: () => { let ph = 0; const b = make(1.08, () => { ph += 118 / SR; ph -= Math.floor(ph); return (ph < .3 ? 1 : -.45) + noise() * .25; }); return norm(loop(band(b, 900, .8)), .5); },
  sizzle: () => { const b = band(make(2.08, () => noise() * (.5 + .5 * Math.abs(noise())) + (Math.abs(noise()) > .9993 ? 5 : 0)), 5200 / 1.7, .8); return norm(loop(b), .4); },
  street: () => { const b = low(make(4.1, t => noise() * (.7 + .3 * Math.sin(TAU * t / 4))), 260); add(b, band(make(4.1, () => noise()), 900, .7), .05); for (const [at, f] of [[.6, 2900], [.75, 3300], [2.4, 3100], [2.52, 2700], [2.66, 3200]]) add(b, make(.1, t => Math.sin(TAU * (f * t + 2500 * t * t)) * Math.sin(Math.PI * t / .1)), .025, at); return norm(loop(b), .5); },
};
// The chapa's radio: a small tune written for this game, two bright guitars in the spirit of marrabenta, bass, shaker and drum.
PF.tune = () => {
  const bpm = 138, S16 = 60 / bpm / 4, bars = 16, len = bars * 16 * S16, o = buf(len + 1), N = m => 440 * Math.pow(2, (m - 69) / 12), C = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]], bank = {};
  const str = (m, s, b) => bank[m + '/' + s + '/' + b] || (bank[m + '/' + s + '/' + b] = pluck(N(m), s, b));
  const shaker = low(make(.05, t => noise() * env(t, .004, .012)), 9000), kick = make(.22, t => Math.sin(TAU * (105 * t - 190 * t * t)) * env(t, .002, .06)), snare = band(make(.13, t => noise() * env(t, .001, .03)), 1900, .8);
  const riffA = [2, -1, 1, 2, -1, 0, 1, -1, 2, 1, -1, 0, 1, 2, -1, 1], riffB = [0, 1, 2, -1, 3, 2, -1, 1, 2, -1, 3, -1, 2, 1, 0, -1], lead = [[76, 0], [79, 3], [81, 6], [79, 8], [76, 11], [74, 14], [72, 16], [74, 19], [76, 22], [72, 24], [69, 27], [67, 30]], lead2 = [[84, 0], [83, 2], [81, 4], [79, 6], [81, 8], [79, 11], [76, 14], [77, 16], [76, 18], [74, 20], [71, 22], [74, 24], [72, 27], [72, 30]];
  for (let b = 0; b < bars; b++) {
    const c = C[Math.floor(b / 1) % 4], t0 = b * 16 * S16, part = Math.floor(b / 4);
    for (let i = 0; i < 16; i++) {
      const t = t0 + (i + (i % 2 ? .12 : 0)) * S16, a = (b % 2 ? riffB : riffA)[i]; if (a >= 0) add(o, str((a === 3 ? c[0] + 12 : c[a]) + 12, .32, .9), .2 + (i % 4 === 0 ? .06 : 0), t);
      if (i % 4 === 2) for (const n of c) add(o, str(n + 0, .16, .7), .13, t + .004 * (n % 3)); add(o, shaker, i % 4 === 2 ? .32 : .15, t); if (i % 8 === 0 || i === 14 && b % 2) add(o, kick, .6, t); if (i % 8 === 4) add(o, snare, .3, t);
      const root = c[0] - 24, bl = { 0: root, 3: root + 7, 6: root + 12, 8: root, 11: root + 7, 14: root + 4 }[i]; if (bl !== undefined) add(o, str(bl, .42, .25), .55, t);
    }
    if (part === 1 && b % 2 === 0) for (const [m, i] of lead) add(o, str(m, .5, .8), .26, t0 + i * S16); if (part === 3 && b % 2 === 0) for (const [m, i] of lead2) add(o, str(m, .5, .8), .26, t0 + i * S16);
  }
  const n = Math.round(len * SR), r = o.slice(0, n); for (let i = n; i < o.length; i++) r[i - n] += o[i]; return norm(r, .8);
};

PF.Sound = class {
  constructor() { this.b = {}; this.muted = false; this.todo = [...Object.keys(SFX).map(k => [k, SFX[k]]), ...Object.keys(LOOPS).map(k => [k, LOOPS[k]]), ['radio', PF.tune]]; }
  // Works through the sounds a few at a time while the title screen is showing.
  prepare() { const next = () => { const q = this.todo.shift(); if (!q) return; this.raw = this.raw || {}; this.raw[q[0]] = q[1](); if (this.c) this.load(q[0]); setTimeout(next, 4); }; next(); }
  load(k) { const d = this.raw[k], a = this.c.createBuffer(1, d.length, SR); a.copyToChannel ? a.copyToChannel(d, 0) : a.getChannelData(0).set(d); this.b[k] = a; if (LOOPS[k] || k === 'radio') this.loopStart(k); }
  // Browsers only allow sound after a click or a key.
  wake() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { this.c = new A(); } catch (e) { return; } const c = this.c; this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : .8; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; this.out.connect(k); k.connect(c.destination); this.L = {}; for (const n of Object.keys(this.raw || {})) this.load(n); if (c.state === 'suspended') c.resume();
  }
  loopStart(k) { const c = this.c, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null, f = c.createBiquadFilter(); s.buffer = this.b[k]; s.loop = true; g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 9000; s.connect(f); f.connect(g); if (p) { g.connect(p); p.connect(this.out); } else g.connect(this.out); s.start(); this.L[k] = { s, g, p, f }; }
  mute(m) { this.muted = m; if (this.out) this.out.gain.setTargetAtTime(m ? 0 : .8, this.c.currentTime, .03); }
  play(k, o = {}) {
    if (!this.c || this.c.state !== 'running') return; let rate = 1, v = o.v === undefined ? 1 : o.v;
    if (k === 'step') { v = .3 + .5 * (o.hard || 0); rate = (o.road ? 1.12 : .92) + Math.random() * .16; } if (k === 'plink') rate = Math.pow(2, [0, 2, 4, 5, 7, 9][Math.min(5, o.n - 1)] / 12);
    if (k === 'voice') { k = { z: 'zito', m: 'mama', d: 'driver', v: 'people', o: 'driver', j: 'zito', c: 'driver' }[o.who]; rate = .92 + Math.random() * .18; v = .7; } if (k === 'honk') { if (o.kind === 'txopela' || o.kind === 'hatch') k = 'honk2'; rate = .94 + Math.random() * .12; v *= .7; } if (k === 'cheer') rate = .96 + Math.random() * .1;
    const b = this.b[k]; if (!b) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate * lerp(.6, 1, this.slow === undefined ? 1 : this.slow); g.gain.value = v; s.connect(g); if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); p.connect(this.out); } else g.connect(this.out); s.start();
  }
  // Steady sounds: the radio and the engine fade as the chapa gets away from you.
  set(m) {
    if (!this.c || !this.L) return; const t = this.c.currentTime, go = (k, v, rate, pan, f) => { const l = this.L[k]; if (!l) return; l.g.gain.setTargetAtTime(v, t, .06); if (rate) l.s.playbackRate.setTargetAtTime(rate, t, .05); if (l.p) l.p.pan.setTargetAtTime(pan || 0, t, .08); if (f) l.f.frequency.setTargetAtTime(f, t, .08); }; this.slow = m.slow;
    go('radio', .42 * m.radio, lerp(.55, 1, m.slow), m.radioPan * .7, 700 + 8300 * m.radio * m.radio); go('engine', .3 * m.engine, (.85 + m.rev * .13) * lerp(.6, 1, m.slow), m.radioPan); go('bike', .5 * m.moto, 1.1 - m.motoPan * .16, m.motoPan); go('sizzle', .32 * m.sizzle, 1, m.sizzlePan); go('street', .22 * m.street, 1, 0);
  }
};
})();
