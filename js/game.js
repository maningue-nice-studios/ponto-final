// Ponto Final. One game: runs the rules, turns what happens into pictures, words and sounds, and draws the screen.
(() => {
const { clamp, lerp, damp, ease, back, TAU } = PF, H = 720, PX = 60, TITLE = '"Lilita One", "Arial Black", sans-serif', TEXT = 'Nunito, "Trebuchet MS", sans-serif';

// The light changes as you get further: morning, midday, late afternoon, sunset, night.
const DAY = [
  { sky: ['#6fc1e8', '#d5eef2', '#fff1cf'], mul: [255, 246, 226], night: 0, sun: [.24, 190, '#fff6d0'] },
  { sky: ['#3fa3e0', '#a9dcf0', '#eef6e6'], mul: [255, 253, 246], night: 0, sun: [.4, 70, '#ffffff'] },
  { sky: ['#5b9fd0', '#f2cf9a', '#ffb45e'], mul: [255, 226, 180], night: 0, sun: [.62, 170, '#fff0b0'] },
  { sky: ['#4a3f86', '#e0637a', '#ffab4d'], mul: [238, 176, 170], night: .45, sun: [.7, 285, '#ffd36a'] },
  { sky: ['#0d1238', '#27306b', '#5a4a86'], mul: [128, 128, 190], night: 1, sun: [.7, 420, '#ffd36a'] },
];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t))), rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a === undefined ? 1 : a})`;
const dayAt = n => { const f = clamp((n - 1) / 2.6, 0, DAY.length - 1), i = Math.min(DAY.length - 2, Math.floor(f)), t = f - i, A = DAY[i], B = DAY[i + 1]; return { sky: A.sky.map((c, k) => rgb(mix(hex(c), hex(B.sky[k]), t))), mul: mix(A.mul, B.mul, t), night: lerp(A.night, B.night, t), sun: [lerp(A.sun[0], B.sun[0], t), lerp(A.sun[1], B.sun[1], t), rgb(mix(hex(A.sun[2]), hex(B.sun[2]), t))] }; };

const BALD = { skin: '#6b3f26', top: '#dfe8ea', legs: '#4b4f58', hair: 'bald', size: 1.04, shoe: '#2b201a' }, JOKER = { skin: '#7d4a2c', top: '#2f7fb8', cap: '#d8842a', hair: 'short' }, JOKER2 = { ...JOKER, cap: null }, BALD2 = { ...BALD, cap: JOKER.cap };
const poly0 = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };

PF.Game = class {
  constructor(o) {
    this.o = o; this.lang = o.lang || 'en'; this.best = o.best || 0; this.snd = o.sound || { play() {}, set() {} }; this.W = 1280; this.touch = false; this.muted = false; this.rt = 0; this.runs = 0;
    this.fresh('title');
  }
  get T() { return PF.T[this.lang]; }
  fresh(mode) {
    this.mode = mode; this.sim = new PF.Sim(this.o.seed ? this.o.seed + this.runs : (Math.random() * 1e9) | 0); this.fx = []; this.says = []; this.pops = []; this.acc = 0; this.slow = 0; this.zoom = 1; this.shake = 0; this.cam = this.sim.van.x - 3; this.door = 0; this.shown = 0; this.ph = 0; this.lean = 0; this.day = 1;
    this.board = null; this.mood = 'calm'; this.moodT = 0; this.over = null; this.overT = 0; this.ghost = 0; this.banner = null; this.modeT = 0; this.trail = []; this.treat = false; this.boardedT = 9; this.yaw = 0; this.bald = null; this.baldT = 4;
    this.V = { s: z => .86 + .0255 * z, sy: z => 425 + 24 * z + .23 * z * z, sx: (x, z) => this.W / 2 + (x - this.cam) * PX * (.86 + .0255 * z) };
    // Skip the long approach the first time: start with the light already ahead.
    if (mode === 'title') for (let i = 0; i < 120 * 9 && this.sim.phase !== 'red'; i++) this.sim.step(1 / 120, {}); else for (let i = 0; i < 120 * 2.2; i++) this.sim.step(1 / 120, {});
    this.sim.ev.length = 0; this.cam = mode === 'title' ? this.sim.S + 3.4 : this.sim.van.x - 3;
  }
  start() { if (this.o.tell) this.o.tell('play'); this.runs++; this.fresh('play'); this.snd.play('start'); }

  say(k, who, d = 1.6) { this.says = this.says.filter(s => s.who !== who); this.says.push({ k, who, t: 0, d }); this.snd.play('voice', { who, k }); }
  pop(text, x, z, col, size = 40, y = 130, ride) { this.pops.push({ text, x: ride ? x - this.sim.van.x : x, z, col, size, y, ride, t: 0 }); }
  dust(x, z, n, sp, col, up = 1) { for (let i = 0; i < n; i++) this.fx.push({ x: x + (Math.random() - .5) * .4, z: z + (Math.random() - .5) * .15, y: 0, vx: (Math.random() - .3) * sp, vy: Math.random() * sp * .5 * up, g: up > 1 ? 9 : 0, r: 2 + Math.random() * 4.5, t: 0, d: .35 + Math.random() * .4, col }); }

  // input: {x, z, jump (pressed this frame), ok (start or restart)}
  update(real, inp) {
    this.rt += real; this.modeT += real; const s = this.sim, p = s.p, v = s.van;
    if (this.mode === 'pause') { if (inp.ok || inp.jump) this.mode = 'play'; return; }
    if (this.mode === 'title' && inp.ok && this.modeT > .3) { this.start(); return; }
    if (this.mode === 'over') { this.overT += real; if (inp.ok && this.overT > .55) { this.start(); return; } }
    this.slow = Math.max(0, this.slow - real); const want = this.slow > 0 ? .22 : 1; this.ts = damp(this.ts || 1, want, want < 1 ? 40 : 9, real);
    const dt = Math.min(real, .05) * this.ts; this.acc += dt; let first = true;
    const idle = this.mode !== 'play';
    while (this.acc >= 1 / 120) { this.acc -= 1 / 120; if (this.mode === 'title') { s.rt = 0; } s.step(1 / 120, idle ? {} : { x: inp.x, z: inp.z, jump: first && inp.jump }); first = false; }
    for (const e of s.ev) this.on(e); s.ev.length = 0;
    this.boardedT += dt; if (s.phase === 'leave' && this.boardedT > .9) s.onward();

    // pictures that follow the rules a little behind
    this.door = damp(this.door, s.phase === 'miss' && s.mt > 1.5 || this.mode === 'over' ? 0 : 1, 9, dt);
    const sp = Math.hypot(p.vx, p.vz); this.ph += sp * dt * lerp(3.05, 2.05, p.heat); this.lean = damp(this.lean, p.stumble > 0 ? .7 : p.air ? .25 : Math.abs(p.vx) * .033 * (Math.abs(p.vx) > .5 ? 1 : 0) + p.heat * .06, 12, dt);
    this.shake = damp(this.shake, 0, 7, real); this.shown = damp(this.shown, s.money, 7, real); if (Math.abs(this.shown - s.money) < .4) this.shown = s.money; this.day = damp(this.day, s.n, .5, dt); this.moodT -= dt; if (this.moodT <= 0) this.mood = s.phase === 'green' && !p.inVan ? 'shout' : 'calm';
    for (const f of this.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= f.g * dt; } this.fx = this.fx.filter(f => f.t < f.d);
    for (const q of this.says) q.t += dt; this.says = this.says.filter(q => q.t < q.d); for (const q of this.pops) q.t += real; this.pops = this.pops.filter(q => q.t < 1.5); if (this.banner && (this.banner.t += real) > this.banner.d) this.banner = null;
    if (this.board) { this.board.t += dt / .32; }
    if (!p.inVan && p.heat > .6 && !idle) { this.trail.push({ x: p.x, z: p.z, y: p.y, t: 0 }); } for (const q of this.trail) q.t += dt; this.trail = this.trail.filter(q => q.t < .16);

    // the chapa swings out as it pulls away, and its back comes round
    this.yaw = damp(this.yaw, p.inVan ? 0 : s.phase === 'miss' ? .62 : s.phase === 'green' && v.v > .4 ? .3 : 0, p.inVan ? 16 : 3, dt); if (this.yaw < .004) this.yaw = 0;
    this.careca(dt);

    // camera
    const door = v.x + PF.K.DOOR; let tx, tz = 1, k = 4.5;
    if (p.inVan) { tx = v.x - (s.phase === 'red' ? 0 : 3.4); k = 5; if (this.boardedT < .9) { tz = 1.22; tx = v.x - 1.5; } }
    else if (s.phase === 'miss' || this.mode === 'over') { tx = p.x - 1; tz = 1.28; k = 3; }
    else if (p.took || s.phase === 'green') { tx = p.x + clamp((door - p.x) * .5, -6.2, 4); }
    else { tx = p.x + clamp((s.stall.x - p.x) * .4, -4, 4.6); if (s.stall.here) tz = 1.13; }
    if (this.mode === 'title') { tx = s.S + 3.4; tz = 1; }
    if (this.slow > 0) { tz = 1.5; k = 9; tx = p.x - 1.2; }
    this.cam = damp(this.cam, tx, k, this.slow > 0 ? real : dt); this.cam = p.inVan && v.v > 3 ? this.cam - v.v * dt * .55 : this.cam; this.zoom = damp(this.zoom, tz, this.slow > 0 ? 12 : 3.5, real);
    this.hear(dt);
  }

  // "Careca gelada!" A hand from the window, a bald man walking by. He comes back, and he learns.
  // Only a picture and a sound: the rules never see him, and he keeps to the side Zito does not run on.
  careca(dt) {
    const s = this.sim, v = s.van, b = this.bald; if (!b) { if (this.mode === 'title' && s.phase === 'red' && v.lane === 1 && (this.baldT -= dt) < 0) this.baldComes(); return; }
    b.t += dt; const wx = v.x - 1.98; if (v.v > .3 && !b.done) { b.done = true; b.walk = true; }
    if (!b.met && b.x > wx - .12) { b.met = true; b.at = b.t; b.walk = false; if (b.kind === 1) { b.duck = true; b.ex = 'grin'; this.snd.play('whoosh', { v: .5 }); } else { b.ex = 'gasp'; b.hit = 1; this.snd.play('careca'); if (this.mode !== 'title') this.say('careca', 'j', 1.5); else this.says.push({ k: 'careca', who: 'j', t: 0, d: 1.9 }); } }
    if (b.met) { const q = b.t - b.at; b.hit = Math.max(0, 1 - q * 4); if (b.kind === 1 && q > .55 && !b.told) { b.told = b.duck = 0; b.told = 1; this.says.push({ k: 'today', who: 'c', t: 0, d: 1.5 }); } if (b.kind === 2 && q > .5 && !b.cap) { b.cap = true; b.ex = 'grin'; this.snd.play('pat'); this.says = this.says.filter(z => z.who !== 'j'); this.says.push({ k: 'hey', who: 'j', t: 0, d: .9 }, { k: 'hat', who: 'c', t: -.8, d: 1.6 }); } if (q > .75) { b.done = true; b.walk = true; b.ex = 'grin'; } }
    if (b.walk) { const side = b.done && b.z < 9.7 ? 1.5 : 0; b.x += (b.done ? 1.25 : 1.9) * dt; b.z += side * dt; b.ph += dt * 8; } if (b.x > v.x + 17 || b.x < v.x - 30) { this.bald = null; this.baldT = 5; }
  }
  baldComes(near) { this.carecas = (this.carecas | 0) + 1; this.bald = { x: this.sim.van.x - (near ? 3.3 : 8), z: 6.34, t: 0, ph: 0, walk: true, ex: 'calm', kind: (this.carecas - 1) % 3, hit: 0 }; }
  baldHand(g, t, arm) {   // the joker leans out of the front window
    const b = this.bald, v = this.sim.van, V = this.V, z = v.z + v.wid / 2, S = V.s(z), X = V.sx(v.x, z), Y = V.sy(z), d = b.x - (v.x - 1.98), out = b.met ? clamp(1.35 - (b.t - b.at) * 1.5, 0, 1) : ease(clamp((d + 1.7) / 1.1, 0, 1)); if (v.v > .5) return; const L = b.cap ? JOKER2 : JOKER, wx = X - 84 * S, wy = Y - 85 * S;
    if (!arm) { g.save(); g.translate(wx, wy); g.scale(-S * .95, S * .95); g.beginPath(); g.rect(-60, -60, 120, 73); g.clip(); g.fillStyle = L.top; g.beginPath(); g.ellipse(0, 26, 20, 16, 0, Math.PI, TAU); g.fill(); PF.head(g, L, b.cap ? 'gasp' : out > .1 ? 'grin' : 'calm', t); g.restore(); return; } if (out < .02) return;
    const k = V.s(b.z), hx = lerp(wx - 6, V.sx(b.met ? v.x - 1.98 : b.x, b.z) + 3, out), top = V.sy(b.z) - (b.kind === 1 && b.met ? 104 : 121) * k, pat = b.met && b.t - b.at < .5 ? -Math.abs(Math.sin((b.t - b.at) * 19)) * 9 : b.met ? -4 : -13, hy = lerp(wy + 8, top + pat, out), ex = lerp(wx - 2, hx, .5), ey = Math.min(wy + 8, hy) - 7 * out;
    g.lineCap = 'round'; g.strokeStyle = PF.shade(L.skin, -.05); g.lineWidth = 7.5 * S; g.lineJoin = 'round'; g.beginPath(); g.moveTo(wx - 4, wy + 12); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = L.top; g.lineWidth = 10.5 * S; g.beginPath(); g.moveTo(wx - 4, wy + 13); g.lineTo(lerp(wx - 4, ex, .5), lerp(wy + 13, ey, .5)); g.stroke(); g.fillStyle = L.skin; g.beginPath(); g.ellipse(hx + 2, hy, 8.5 * S, 5 * S, .12, 0, TAU); g.fill();
    if (b.hit > 0 && b.kind !== 1) { g.strokeStyle = `rgba(255,240,170,${b.hit})`; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 7; i++) { const a = -Math.PI * (i + .5) / 7; g.moveTo(hx + Math.cos(a) * 20, hy + Math.sin(a) * 16); g.lineTo(hx + Math.cos(a) * (28 + 8 * b.hit), hy + Math.sin(a) * (24 + 8 * b.hit)); } g.stroke(); }
  }

  hear() {   // steady sounds and how loud each one is from here
    const s = this.sim, p = s.p, v = s.van, d = Math.abs(p.x - v.x), near = 1 / (1 + Math.max(0, d - 2) * .16), st = Math.abs(p.x - s.stall.x); let m = 0, mp = 0; for (const q of s.motos) { const g = 1 / (1 + Math.abs(q.x - p.x) * .28); if (g > m) { m = g; mp = clamp((q.x - p.x) / 10, -1, 1); } }
    const on = this.mode === 'pause' ? 0 : 1; this.snd.set({ radio: on * (p.inVan ? 1 : near), radioPan: clamp((v.x - this.cam) / 11, -.9, .9), engine: on * near, rev: v.v + (s.warned && s.phase === 'red' ? 3 + Math.sin(this.rt * 9) * 2 : 0), sizzle: on / (1 + st * .55), sizzlePan: clamp((s.stall.x - this.cam) / 11, -1, 1), moto: on * m, motoPan: mp, street: on, slow: this.ts, night: dayAt(this.day).night });
  }

  on(e) {
    const s = this.sim, p = s.p, S = this.snd; if (this.mode === 'title') return; const pan = e.x === undefined ? 0 : clamp((e.x - this.cam) / 11, -1, 1), far = e.x === undefined ? 1 : 1 / (1 + Math.max(0, Math.abs(e.x - p.x) - 4) * .15);
    switch (e.k) {
      case 'stop': S.play('brake'); S.play('door'); this.banner = s.n <= 2 ? { text: this.T.go, t: 0, d: 2 } : null; if (s.n > 2) this.banner = { text: `${this.T.light} ${s.n}`, t: 0, d: 1.4 }; if (s.van.lane === 1 && (s.n === 1 || s.n % 3 !== 0)) this.baldComes(true); break;
      case 'out': this.say('out', 'z', 1.1); S.play('jump'); break;
      case 'jump': S.play('jump'); this.dust(e.x, e.z, 5, 1.6, '#d9c9ab'); break;
      case 'leap': S.play('whoosh'); this.dust(e.x, e.z, 9, 2.4, '#d9c9ab'); break;
      case 'land': S.play('land'); this.dust(e.x, e.z, 6, 1.8, '#d9c9ab'); break;
      case 'foot': S.play('step', { hard: e.heat, road: e.z < PF.K.KERB }); if (e.heat > .4) this.dust(e.x + .2, e.z, 2, 1.4, '#d9c9ab'); break;
      case 'order': this.say('order', 'z', 1.5); break;
      case 'open': S.play('bread'); break;
      case 'badjia': S.play('plink', { n: e.n }); this.pop('+1', s.stall.x - .7, s.stall.z, '#ffd23f', 30, 40); if (e.n === 1) this.say('serve', 'm', 1.5); break;
      case 'full': this.say('full', 'm', 1.5); S.play('ding'); break;
      case 'took': this.say('thanks', 'z', 1.3); S.play('coins'); break;
      case 'warn': S.play('revs'); this.say('hurry', 'd', 1.5); break;
      case 'green': S.play('green'); this.banner = { text: this.T.run, t: 0, d: 1.1, col: '#4be07a' }; this.say('famba', 'v', 1.6); this.mood = 'shout'; this.moodT = 3; this.treat = e.waits; break;
      case 'honk': S.play('honk', { v: far, pan, kind: e.kind }); break;
      case 'moto': S.play('beep', { v: .5, pan: 1 }); break;
      case 'near': S.play('whoosh', { v: .5 }); break;
      case 'splash': S.play('splash'); this.dust(e.x, e.z, 16, 3.4, '#bfe0f0', 3); break;
      case 'brush': this.say('sorry', 'z', 1); S.play('pat'); break;
      case 'thud': S.play('thud'); this.shake = 5; break;
      case 'bump': S.play('thud'); this.shake = 12; this.dust(e.x, e.z, 10, 2.6, '#e8d9b8', 2); this.pop('!', p.x, p.z, '#ff5a3c', 54, 150); if (e.moto) this.say('careful', 'o', 1.2); break;
      case 'almost': this.say('almost', 'z', 1); S.play('land'); break;
      case 'board': {
        this.boardedT = 0; this.board = { dx: e.fromX - s.van.x, dz: e.fromZ - s.van.z, y: e.fromY, t: 0, rank: e.rank }; this.treat = false;
        if (!e.n) { this.say('hungry', 'v', 2.2); S.play('aww'); this.mood = 'sad'; this.moodT = 3; this.pop(this.T.r0, s.van.x, s.van.z, '#ffffff', 44, 190, true); break; }
        S.play(e.rank === 3 ? 'grab' : 'land'); S.play('cheer', { v: [0, .45, .75, 1][e.rank] }); S.play('coins'); this.mood = 'grin'; this.moodT = 4.5; if (e.rank >= 2) this.slow = e.rank === 3 ? .62 : .3;
        this.pop(this.T['r' + e.rank], s.van.x - .6, s.van.z, ['', '#ffffff', '#ffd23f', '#ff6a3c'][e.rank], [0, 40, 52, 66][e.rank], 205, true); setTimeout0(this, .55, () => this.pop(`+${e.pay} MT`, s.van.x + .6, s.van.z, '#7dff9b', 44, 150, true));
        setTimeout0(this, .9, () => { this.say(e.rank === 3 ? 'nice' : e.rank === 2 ? 'good' : 'early', 'v', 1.8); if (e.treat) this.banner = { text: this.T.driver, t: 0, d: 2.4, small: true }; }); break;
      }
      case 'miss': this.say('wait', 'z', 1.4); S.play('aww'); setTimeout0(this, .9, () => this.say('bye', 'v', 1.3)); setTimeout0(this, 1.8, () => { const by = Math.abs(p.x - s.stall.x) < 7; this.end(false); if (s.p.count) this.say(by ? 'stay' : 'yum', by ? 'm' : 'z', 2.6); }); break;
      case 'hungry': setTimeout0(this, 1.6, () => this.end(true)); break;
    }
  }
  end(hungry) { const s = this.sim, n = s.done | 0; this.mode = 'over'; if (this.o.tell) this.o.tell('finish'); this.overT = 0; this.over = { lights: n, money: s.money, total: s.total, hungry, got: s.p.count, record: s.money > this.best }; if (s.money > this.best) { this.best = s.money; if (this.o.save) this.o.save(this.best); } this.snd.play(this.over.record ? 'record' : 'end'); }

  /* ------------------------------ drawing ------------------------------ */
  render(g, W) {
    this.W = W; const s = this.sim, p = s.p, V = this.V, t = this.rt, D = this.D = dayAt(this.day); g.save(); g.clearRect(0, 0, W, H); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    const fx = clamp(V.sx(p.x, p.z), W * .2, W * .8), fy = V.sy(p.z) - 70, Z = Math.max(1, this.zoom), sh = this.shake; g.save();
    g.translate(fx + Math.sin(t * 91) * sh * .6, fy + Math.cos(t * 77) * sh * .5); g.scale(Z, Z); g.translate(-fx, -fy);
    this.far(g, W, t, D); this.ground(g, W, D); this.things(g, W, t, D);
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = rgb(D.mul); g.fillRect(-W, -H, W * 3, H * 3); g.restore();
    if (D.night > .05) { for (const c of s.cars) if (Math.abs(c.x - this.cam) < 18) PF.beam(g, c, V, D.night); this.lampsAtNight(g, D); }
    this.petals(g, W, t); this.bubbles(g, W); this.popsDraw(g); g.restore();
    if (!p.inVan && p.heat > .75 && this.mode === 'play') this.speed(g, W, (p.heat - .75) * 4);
    { const v = g.createRadialGradient(W / 2, H * .5, H * .5, W / 2, H * .5, W * .78); v.addColorStop(0, 'rgba(30,10,40,0)'); v.addColorStop(1, 'rgba(30,10,40,.34)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
    if (this.mode === 'title') this.title(g, W, t); else { this.hud(g, W, t); if (this.mode === 'over') this.results(g, W, t); if (this.mode === 'pause') { g.fillStyle = 'rgba(25,12,40,.5)'; g.fillRect(0, 0, W, H); this.big(g, this.T.paused, W / 2, H / 2, 76, '#fff'); } }
    g.restore();
  }
  far(g, W, t, D) {
    const sky = g.createLinearGradient(0, -20, 0, 330); D.sky.forEach((c, i) => sky.addColorStop([0, .62, 1][i], c)); g.fillStyle = sky; g.fillRect(-W, -H, W * 3, H + 420);
    const [sx, sy, sc] = D.sun; if (D.night > .6) { g.fillStyle = `rgba(255,255,255,${(D.night - .6) * 1.6})`; for (let i = 0; i < 60; i++) { const x = (i * 197.3) % W, y = (i * 71.7) % 200; g.fillRect(x, y, 1.6 + i % 2, 1.6 + i % 2); } }
    { const X = W * sx, gr = g.createRadialGradient(X, sy, 10, X, sy, 230); gr.addColorStop(0, sc); gr.addColorStop(.16, sc); gr.addColorStop(.2, 'rgba(255,240,190,.45)'); gr.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = gr; g.fillRect(X - 230, sy - 230, 460, 460); }
    g.fillStyle = 'rgba(255,255,255,.72)'; for (let i = 0; i < 6; i++) { const x = ((i * 331 - this.cam * 3 + t * 4) % (W + 400) + W + 400) % (W + 400) - 200, y = 44 + (i * 47) % 120; g.beginPath(); g.ellipse(x, y, 74, 13, 0, 0, TAU); g.ellipse(x - 20, y - 11, 34, 16, 0, 0, TAU); g.ellipse(x + 22, y - 8, 28, 13, 0, 0, TAU); g.fill(); }
    // a hazy city behind
    g.fillStyle = 'rgba(120,130,150,.32)'; const c1 = this.cam * PX * .12; for (let i = Math.floor((c1 - W) / 70); i < (c1 + W) / 70; i++) { const h = 50 + ((i * 7919) % 13 + 13) % 13 * 9; g.fillRect(W / 2 + i * 70 - c1, 330 - h, 40 + ((i * 31) % 5 + 5) % 5 * 7, h); }
    g.fillStyle = '#6f8a62'; g.fillRect(-W, 316, W * 3, 40); g.fillStyle = '#c3a47e'; g.fillRect(-W, 346, W * 3, 14); g.fillStyle = '#6f6c75'; g.fillRect(-W, 360, W * 3, 40);
    // the real north side, laid out from the lights we have met
    const J = this.sim.J; if (this.jj !== J) { this.jj = J; this.places = PF.layout(J); } const c2 = this.cam * PF.BG; for (const b of this.places) { const x = W / 2 + b.x - c2; if (x > W * 1.05 || x + b.w < -W * .05) continue; PF.building(g, b.name, x, 350, D.night); }
    g.fillStyle = 'rgba(150,105,72,.5)'; for (let i = Math.floor((c2 - W) / 90); i < (c2 + W) / 90; i++) { const h = ((i * 7919) % 11 + 11) % 11; g.beginPath(); g.ellipse(W / 2 + i * 90 - c2 + h * 4, 354 + h % 3, 24 + h * 3, 2.4, 0, 0, TAU); g.fill(); } g.fillStyle = '#e3dac6'; g.fillRect(-W, 357, W * 3, 3);
    for (const j of J) { const x0 = W / 2 + (j.S - 13.2) * PF.BG - c2; if (x0 > W || x0 < -700) continue; g.fillStyle = '#7b7880'; poly0(g, [[x0 + 12, 349], [x0 + 156, 349], [x0 + 166, 361], [x0 + 1, 361]]); this.corner(g, x0, PF.lightAt(j.n), t); }
    // the other half of the avenue, going the other way
    for (let i = 0; i < 9; i++) { const v = 7 + (i * 3 % 4), R = 120, x = ((i * 27.3 + t * v) % R + R) % R - R / 2 + this.cam * .6, X = W / 2 + (x - this.cam * .6) * PX * .56; if (X < -160 || X > W + 160) continue; const kind = ['hatch', 'sedan', 'chapa2', 'pickup', 'txopela'][i % 5]; g.save(); g.translate(X, 384 + (i % 2) * 3); g.scale(-.56, .56); PF.vehicleSide(g, kind, i * 7 + 2, x); g.restore(); }
  }
  // People on the far corner. At Ponto Final there are always more of them.
  corner(g, x0, L, t) {
    const who = (i, x, y, o, f = 1) => { g.save(); g.translate(x, y); g.scale(.37 * f, .37); PF.person(g, PF.look(i), { t: t + i, ...o }); g.restore(); }, walk = (i, v, a, b, y) => { const n = b - a, q = ((t * v * 20 + i * 97) % (2 * n)), x = q < n ? a + q : b - (q - n); who(i, x0 + x, y, { ph: t * v * 4.4 + i, run: 1 }, q < n ? 1 : -1); };
    if (L.stop) { [[-40, 3, 1], [-58, 17, -1], [-92, 24, 1], [-128, 41, -1], [-146, 8, 1]].forEach(([x, i, f]) => who(i, x0 + x, 352, { mode: i === 24 ? 'offer' : i === 41 && Math.sin(t * .7) > .3 ? 'wave' : '' }, f)); walk(33, .9, -330, -170, 353); walk(12, 1.1, -20, 190, 354);
      g.lineWidth = 2.4; for (let i = 0; i < 6; i++) { const x = x0 - 168 + i * 27; g.strokeStyle = '#c9322e'; g.beginPath(); g.roundRect(x, 340, 23, 16, 2); g.stroke(); g.strokeStyle = '#f1ede2'; g.beginPath(); g.moveTo(x + 1.5, 347); g.lineTo(x + 21.5, 347); g.stroke(); } }
    else { walk(L.name.length + 5, .9, -240, -30, 353); walk(L.name.length + 14, 1.1, -10, 260, 354); who(28, x0 - 66, 352, { mode: Math.sin(t * .6) > .5 ? 'wave' : '' }); }
  }
  ground(g, W, D) {
    const V = this.V, s = this.sim, S = s.S, X0 = this.cam - W / PX, X1 = this.cam + W / PX, y = V.sy, quad = (x1, x2, z1, z2) => { g.beginPath(); g.moveTo(V.sx(x1, z1), y(z1)); g.lineTo(V.sx(x2, z1), y(z1)); g.lineTo(V.sx(x2, z2), y(z2)); g.lineTo(V.sx(x1, z2), y(z2)); g.closePath(); g.fill(); };
    // strip in the middle of the avenue
    g.fillStyle = '#b48f68'; g.fillRect(-W, 392, W * 3, 40); g.fillStyle = '#8d8f58'; for (let i = Math.floor(X0 / 1.3); i < X1 / 1.3; i++) { const h = ((i * 7919) % 11 + 11) % 11; g.beginPath(); g.ellipse(V.sx(i * 1.3 + h * .05, -.7), 409 + h % 4, 14 + h * 2, 3 + h % 3, 0, 0, TAU); g.fill(); } g.fillStyle = '#cfc4b0'; g.fillRect(-W, 418, W * 3, 6); g.fillStyle = '#94897c'; g.fillRect(-W, 424, W * 3, 5); g.fillStyle = 'rgba(80,60,55,.35)'; for (let i = Math.floor(X0 / 1.6); i < X1 / 1.6; i++) g.fillRect(V.sx(i * 1.6, -.25), 418, 1.4, 11);
    const road = g.createLinearGradient(0, 428, 0, 596); road.addColorStop(0, '#6f6b72'); road.addColorStop(1, '#7d777c'); g.fillStyle = road; g.fillRect(-W, 428, W * 3, 172);
    for (let i = Math.floor(X0 / 3); i < X1 / 3; i++) { const h = ((i * 104729) % 97 + 97) % 97; g.fillStyle = h % 3 ? 'rgba(40,35,50,.16)' : 'rgba(255,240,220,.08)'; g.beginPath(); g.ellipse(V.sx(i * 3, 1 + h % 5), y(1 + h % 5), 40 + h, 6 + h % 7, 0, 0, TAU); g.fill(); }
    for (const j of s.J) { if (j.S > X1 + 14 || j.S < X0 - 2) continue; g.fillStyle = '#75717a'; g.beginPath(); g.moveTo(V.sx(j.S - 12.6, -1.4), 390); g.lineTo(V.sx(j.S - 5, -1.4), 390); g.lineTo(V.sx(j.S - 4.2, 0), 430); g.lineTo(V.sx(j.S - 13.4, 0), 430); g.fill(); }   // the strip opens at each side street
    // tar patches, cracks and red sand blown in from the kerb
    for (let i = Math.floor(X0 / 5); i < X1 / 5; i++) { const h = ((i * 48271) % 53 + 53) % 53, z = .6 + h % 5, x = i * 5 + h * .05; if (h % 3 === 0) { g.fillStyle = 'rgba(52,46,56,.33)'; quad(x, x + 1.2 + h % 3 * .5, z, z + .7); } else { g.strokeStyle = 'rgba(48,42,52,.32)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(V.sx(x, z), y(z)); g.lineTo(V.sx(x + .7, z + .22), y(z + .22)); g.lineTo(V.sx(x + 1.3, z + .05), y(z + .05)); g.lineTo(V.sx(x + 2.2, z + .34), y(z + .34)); g.stroke(); } }
    g.fillStyle = 'rgba(186,126,84,.4)'; for (let i = Math.floor(X0 / 1.5); i < X1 / 1.5; i++) { const h = ((i * 7907) % 17 + 17) % 17; g.beginPath(); g.ellipse(V.sx(i * 1.5, 6.5), 588 - h * .2, 60 + h * 3, 5 + h * .5, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(V.sx(i * 1.5 + .6, .15), 431, 50 + h * 3, 3 + h * .15, 0, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(250,244,226,.72)'; for (let i = Math.floor(X0 / 4.4); i < X1 / 4.4; i++) { const x = i * 4.4; if (x < S - .5 && x > S - 13) continue; quad(x, x + 2, 3.28, 3.42); }
    // pavement
    const pv = g.createLinearGradient(0, 600, 0, 730); pv.addColorStop(0, '#cdb48f'); pv.addColorStop(1, '#bf9a72'); g.fillStyle = '#857a70'; g.fillRect(-W, 594, W * 3, 10); g.fillStyle = '#d9ceb9'; g.fillRect(-W, 590, W * 3, 7); g.fillStyle = pv; g.fillRect(-W, 603, W * 3, H);
    g.strokeStyle = 'rgba(120,85,60,.28)'; g.lineWidth = 1.6; g.beginPath(); for (let x = Math.floor(X0); x < X1; x++) { g.moveTo(V.sx(x, 7), y(7)); g.lineTo(V.sx(x, 12.5), y(12.5)); if (x % 2) { g.moveTo(V.sx(x, 6.7), 590); g.lineTo(V.sx(x, 6.7), 597); } } for (const z of [8, 9, 10, 11]) { g.moveTo(-W, y(z)); g.lineTo(W * 2, y(z)); } g.stroke();
    for (let i = Math.floor(X0 / 2.2); i < X1 / 2.2; i++) { const h = ((i * 7907) % 31 + 31) % 31; g.fillStyle = h % 2 ? 'rgba(178,112,72,.42)' : 'rgba(120,80,58,.17)'; g.beginPath(); g.ellipse(V.sx(i * 2.2, 7.2 + h % 4), y(7.2 + h % 4), 34 + h * 2, 6 + h % 7, 0, 0, TAU); g.fill(); if (h % 4 === 1) { g.fillStyle = 'rgba(178,112,72,.55)'; quad(i * 2.2, i * 2.2 + 1, 7 + h % 3, 8 + h % 3); g.fillStyle = 'rgba(214,190,156,.8)'; quad(i * 2.2 + .12, i * 2.2 + .5, 7.12 + h % 3, 7.6 + h % 3); } if (h % 5 === 0) { g.fillStyle = h % 2 ? '#e5452c' : '#e9b92c'; for (let j = 0; j < 9; j++) { const a = Math.sin(i * 12.9 + j * 78.2) * 43758.5, u = a - Math.floor(a), q = Math.sin(i * 39.3 + j * 11.1) * 24634.6, w = q - Math.floor(q); g.fillRect(V.sx(i * 2.2 + u * 2.6, 7.1 + w * 3.2), y(7.1 + w * 3.2), 5, 2.4); } } }
    // crossing street, zebra and stop line
    g.fillStyle = '#77737d'; quad(S - 13, S - 4.6, 6.6, 13); g.fillStyle = '#d9ceb9'; quad(S - 13.2, S - 13, 6.6, 13); quad(S - 4.6, S - 4.4, 6.6, 13);
    g.fillStyle = 'rgba(250,246,232,.92)'; for (let z = .3; z < 6.5; z += .95) quad(S - 4, S - 1.2, z, z + .5); quad(S - .45, S - .1, .1, 6.6);
    // shade of the trees
    g.fillStyle = 'rgba(40,24,70,.15)'; for (let i = Math.floor(X0 / 12); i <= X1 / 12 + 1; i++) { const x = i * 12 + 5; for (let j = 0; j < 7; j++) { g.beginPath(); g.ellipse(V.sx(x + j * .9 - 1.5, 1 + j % 3), y(.6 + (j * 1.7) % 3.2), 62, 12, 0, 0, TAU); g.fill(); } }
  }
  things(g, W, t, D) {
    const s = this.sim, p = s.p, V = this.V, L = [], vis = (x, m = 13) => Math.abs(x - this.cam) < W / PX / 2 / .86 + m - 9; const add = (z, f) => L.push([z, f]);
    const open = x => s.J.some(j => x < j.S - 2.6 && x > j.S - 14.6);
    for (let i = Math.floor((this.cam - 18) / 14); i <= (this.cam + 18) / 14; i++) { const x = i * 14 + 2, p2 = x + 7, u = (i % 5 + 5) % 5; if (!open(x)) add(-.8, () => PF.tree(g, u, V.sx(x, -.8), 414, .66, t)); if (i % 2 === 0 && !open(p2)) add(-.7, () => PF.lampPost(g, V.sx(p2, -.7), 413, .74, D.night)); }
    const sig = s.phase === 'red' || s.phase === 'arrive' ? 'red' : 'green';
    add(-.5, () => PF.signal(g, V.sx(s.S - .5, -.5), 416, .74, sig, t)); const L0 = PF.lightAt(s.n); add(6.95, () => PF.signal(g, V.sx(s.S - .3, 6.95), V.sy(6.95), 1.02, sig, t, ['Av. Eduardo Mondlane', L0.street])); for (const j of s.J) if (PF.lightAt(j.n).stop && vis(j.S + 2.3)) add(6.96, () => PF.busStop(g, V.sx(j.S + 2.3, 6.96), V.sy(6.96), 1, 'Ponto Final'));
    const red = sig === 'red'; for (const c of s.cars) if (vis(c.x)) add(c.z, () => { PF.vehicle(g, c, V, { t, red, door: this.door, yaw: c.hero ? this.yaw : 0, inside: c.hero ? G => this.inside(G, t) : c.kind === 'chapa2' ? G => this.others(G, c, t) : null }); if (c.hero && this.bald) this.baldHand(g, t, 0); if (c.hero && p.inVan) this.atDoor(g, t); });
    for (const m of s.motos) if (vis(m.x)) add(m.z, () => PF.moto(g, m, V, t, D.night));
    for (const q of s.props) if (vis(q.x)) add(q.type === 'crate' ? q.z : q.z - 3, () => PF.prop(g, q, V, t));
    const man = (L2, x, z, P, face, y = 0, al) => { const k = V.s(z); g.save(); if (al) g.globalAlpha = al; g.save(); g.globalAlpha *= .27; g.fillStyle = '#1a1430'; g.beginPath(); g.ellipse(V.sx(x, z) + 5, V.sy(z) + 1, (24 - Math.min(10, y * 9)) * k, 6 * k, 0, 0, TAU); g.fill(); g.restore(); g.translate(V.sx(x, z), V.sy(z) - y * PX * k); g.scale(face * k, k); PF.person(g, L2, P); g.restore(); };
    for (const q of s.peds) if (vis(q.x)) add(q.z, () => man(PF.look(q.look), q.x, q.z, { ph: q.ph, run: q.hit > .7 ? 0 : 1, t: t + q.look, ex: q.hit > 0 ? 'gasp' : 'calm' }, Math.sign(q.v)));
    for (const q of s.cross) if (vis(q.x) && q.z < 11) add(q.z, () => man(PF.look(q.look), q.x, Math.max(-1, q.z), { ph: q.ph, run: Math.abs(q.v) > 2 ? 1.5 : 1, t: t + q.look }, q.look % 2 ? 1 : -1));
    if (vis(s.stall.x)) { add(s.stall.z, () => PF.stall(g, s.stall, V, t, { busy: s.stall.queue.length > 0 || s.stall.here && !p.took && p.count < 6, ex: s.stall.here ? 'grin' : 'calm' })); s.stall.queue.forEach((q, i) => add(s.stall.z - .55 - i * .1, () => man({ ...PF.look(q.look), load: null }, s.stall.x - 1.55 - i * .85, s.stall.z - .6, { t: t + q.look, mode: i ? '' : 'offer' }, 1))); }
    if (this.bald) { const q = this.bald; add(q.z, () => man(q.cap ? BALD2 : BALD, q.x, q.z, { ph: q.ph, run: q.walk ? 1 : 0, t, ex: q.ex, mode: q.duck ? 'knees' : q.cap && q.t > q.at + .5 && q.t < q.at + 1.5 ? 'wave' : '' }, 1)); add(q.z + .02, () => this.baldHand(g, t, 1)); }
    const sitting = this.mode === 'over' || s.phase === 'miss' && s.mt > 1.9;
    if (!p.inVan) {
      const ex = p.stumble > 0 ? 'gasp' : s.phase === 'miss' ? (sitting ? 'chew' : 'gasp') : s.stall.here && !p.took ? 'grin' : p.heat > .5 || s.phase === 'green' ? 'shout' : 'grin', run = clamp(Math.hypot(p.vx, p.vz) / 3, 0, 1) + clamp((Math.hypot(p.vx, p.vz) - 3.5) / 4, 0, 1);
      const P = { ph: this.ph, run: p.air ? 2 : run, air: p.air && !p.leap, lean: this.lean, ex, t, carry: p.count, mode: p.leap && p.air ? 'grab' : s.phase === 'miss' && !sitting && Math.abs(p.vx) < 1 ? 'knees' : sitting && p.count ? 'eat' : s.stall.here && !p.took && !p.count ? 'offer' : null }; if (P.mode === 'grab') P.lean = .5;
      const f = s.stall.here && !p.took && Math.abs(p.vx) < 1 ? 1 : p.face;
      add(p.z, () => { for (const q of this.trail) if (q.t > .03) man(PF.ZITO, q.x, q.z, P, f, q.y, .13 * (1 - q.t / .16)); man(PF.ZITO, p.x, p.z, P, f, p.y); });
      // Seen through a car that stands in front of him.
      const hid = s.cars.some(c => c.z > p.z && Math.abs(c.x - p.x) < c.len / 2 + .3 && c.z - p.z < 3.4); this.ghost = damp(this.ghost, hid ? 1 : 0, 14, .016); if (this.ghost > .04) add(99, () => man(PF.ZITO, p.x, p.z, P, f, p.y, .42 * this.ghost));
    }
    for (const f of this.fx) add(f.z + .05, () => { const k = V.s(f.z); g.globalAlpha = (1 - f.t / f.d) * .7; g.fillStyle = f.col; g.beginPath(); g.arc(V.sx(f.x, f.z), V.sy(f.z) - f.y * PX * k, f.r * k * (f.g ? .7 : .6 + f.t * 2), 0, TAU); g.fill(); g.globalAlpha = 1; });
    L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
  }
  inside(g, t) {   // the driver and the passengers in our chapa
    const m = this.mood, bob = i => m === 'grin' || m === 'shout' ? Math.abs(Math.sin(t * 9 + i * 1.7)) * 5 : Math.sin(t * 2 + i) * .8;
    const head = (x, y, L, k, ex, i, eat) => { g.save(); g.translate(x, y - bob(i)); g.scale(-k, k); g.fillStyle = L.top; g.beginPath(); g.ellipse(0, 34, 21, 17, 0, Math.PI, TAU); g.fill(); g.fillRect(-21, 33, 42, 20); PF.head(g, L, eat ? 'chew' : ex, t + i, {}); if (eat) { g.translate(15, 12); PF.bread(g, 2, .55); } g.restore(); };
    const eat = m === 'grin' && this.boardedT > 1.1, D = { ...PF.look(4), scarf: false, cap: null, hair: 'short', braids: false, top: '#e9f1f5' };
    g.save(); g.globalAlpha = .8; head(-72, -88, D, .88, m === 'sad' ? 'sad' : 'calm', 0); g.restore(); g.strokeStyle = '#1b1820'; g.lineWidth = 4; g.beginPath(); g.ellipse(-100, -74, 4, 11, .3, 0, TAU); g.stroke(); head(-84, -84, PF.look(5), .92, m, 1, eat);
    [[122, 14, 8], [104, 9, 2], [62, 17, 3], [42, 12, 4]].forEach(([x, l, i]) => head(x, -87 + (i % 2) * 2, PF.look(l), .9, m, i, eat && i !== 3));
    if (this.door > .3) { g.fillStyle = '#7a2f35'; PF.rr(g, -46, -58, 24, 32, 5); g.fill(); head(-30, -82, PF.look(20), .88, m, 6, eat); }
  }
  others(g, c, t) { [-84, 46, 64, 98, 120].forEach((x, i) => { const L = PF.look((c.hue * 3 + i * 5) % 90); g.save(); g.translate(x, -86 + Math.sin(t * 2 + i) * .8); g.scale(-.88, .88); g.fillStyle = L.top; g.beginPath(); g.ellipse(0, 34, 21, 17, 0, Math.PI, TAU); g.fill(); PF.head(g, L, 'calm', t + i); g.restore(); }); }
  atDoor(g, t) {   // Zito in the doorway, leaning out, or still flying towards it
    const s = this.sim, c = s.van, V = this.V, z = c.z + c.wid / 2 + .02, k = V.s(z), b = this.board, f = b ? ease(clamp(b.t, 0, 1)) : 1; let x = c.x + PF.K.DOOR, y = 25, zz = z; if (b && f < 1) { x = c.x + lerp(b.dx, PF.K.DOOR, f); zz = lerp(c.z + b.dz, z, f); y = lerp(b.y * PX, 25, f) + Math.sin(f * Math.PI) * 16; }
    g.save(); g.translate(V.sx(x, zz), V.sy(zz) - y * k); g.scale(-k * .96, k * .96); const drive = c.v > 3, P = f < 1 ? { mode: 'grab', lean: lerp(.5, .1, f), ex: 'shout', t } : { t, mode: this.boardedT < 2.4 && this.board ? 'wave' : drive ? 'slap' : 'hang', lean: drive ? .16 : .05, ex: this.boardedT < 2.4 || drive ? 'shout' : 'grin' };
    PF.person(g, PF.ZITO, P); g.restore();
  }
  lampsAtNight(g, D) { const V = this.V; g.save(); g.globalCompositeOperation = 'lighter'; const st = this.sim.stall, p = this.sim.p, spots = [[st.x - .6, st.z, 230, .5]]; if (!p.inVan) spots.push([p.x, p.z, 120, .3]); for (let i = Math.floor((this.cam - 22) / 28); i <= (this.cam + 22) / 28; i++) spots.push([i * 28 + 9, 3.4, 360, .4]); for (const [x, z, r, a] of spots) { const X = V.sx(x, z), Y = V.sy(z), q = g.createRadialGradient(X, Y - 40, 10, X, Y - 40, r); q.addColorStop(0, `rgba(255,190,100,${a * D.night})`); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(X - r, Y - r - 40, r * 2, r * 2); } g.restore(); }
  petals(g, W, t) { for (let i = 0; i < 12; i++) { const x = ((i * 173 - this.cam * PX * .9 + Math.sin(t * .8 + i) * 40 - t * 14) % (W + 80) + W + 80) % (W + 80) - 40, y = (i * 97 + t * (34 + i % 5 * 7)) % 640; g.fillStyle = ['#ff5a2a', '#f0c42d', '#6f9a4a'][i % 3]; g.globalAlpha = .8; g.beginPath(); g.ellipse(x, y, 5, 2.6, t * 1.7 + i, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  speed(g, W, a) { g.save(); g.globalAlpha = Math.min(1, a) * .3; g.strokeStyle = '#fff'; g.lineCap = 'round'; const d = Math.sign(this.sim.p.vx) || -1; for (let i = 0; i < 12; i++) { const y = 60 + (i * 137.7 + Math.floor(this.rt * 16 + i) * 61) % 600, e = i % 2 ? 0 : W, l = 60 + (i * 53) % 150; g.lineWidth = 2 + i % 3; g.beginPath(); g.moveTo(e, y); g.lineTo(e + (e ? -l : l), y); g.stroke(); } g.restore(); void d; }

  bubbles(g, W) {
    const s = this.sim, p = s.p, V = this.V, C = s.van; for (const q of this.says) {
      let x, y; if (q.who === 'z') { x = V.sx(p.x, p.z); y = V.sy(p.z) - 138 - p.y * 60; } else if (q.who === 'm') { if (Math.abs(s.stall.x - this.cam) > 14) continue; x = V.sx(s.stall.x + .1, s.stall.z) - 10; y = V.sy(s.stall.z) - 142; } else if (q.who === 'd') { x = V.sx(C.x - 1.5, C.z); y = V.sy(C.z) - 122; } else if (q.who === 'j') { x = V.sx(C.x - 1.45, C.z); y = V.sy(C.z) - 118; } else if (q.who === 'c') { if (!this.bald) continue; x = V.sx(this.bald.x, this.bald.z); y = V.sy(this.bald.z) - 134; } else if (q.who === 'v') { x = V.sx(C.x + 1.2, C.z); y = V.sy(C.z) - 116; } else { x = V.sx(p.x + 1, p.z); y = V.sy(p.z) - 175; }
      const [pt, en] = PF.SAY[q.k], two = this.lang === 'en', a = back(q.t / .22) * (q.t > q.d - .15 ? (q.d - q.t) / .15 : 1); if (a <= 0) continue; const sh = q.k === 'famba' || q.k === 'hurry' || q.k === 'nice' ? Math.sin(q.t * 40) * 1.6 : 0;
      g.save(); g.font = `23px ${TITLE}`; let w = g.measureText(pt).width; g.font = `800 14px ${TEXT}`; if (two) w = Math.max(w, g.measureText(en).width); w += 34; const h = two ? 58 : 42, half = W / 2 / Math.max(1, this.zoom);
      const mid = clamp(V.sx(p.x, p.z), W * .2, W * .8), z = Math.max(1, this.zoom), lo = mid - mid / z + w / 2 + 10, hi = mid + (W - mid) / z - w / 2 - 10; let bx = clamp(x, lo, hi); void half; if (q.who === 'j' && this.says.some(o => o.who === 'z')) { bx = Math.max(lo, bx - w * .42); y += 34; } g.translate(bx, y + sh); g.scale(a, a); g.lineJoin = 'round';
      const tip = clamp(x - bx, -w / 2 + 20, w / 2 - 20); g.fillStyle = 'rgba(30,14,44,.28)'; g.beginPath(); g.roundRect(-w / 2 + 3, -h - 9, w, h, 15); g.fill(); g.fillStyle = q.who === 'z' ? '#fff3c4' : '#fff'; g.strokeStyle = '#2a1c3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(tip - 9, -14); g.lineTo(tip, 2); g.lineTo(tip + 11, -14); g.stroke(); g.beginPath(); g.roundRect(-w / 2, -h - 13, w, h, 15); g.stroke(); g.fill(); g.beginPath(); g.moveTo(tip - 8.5, -15); g.lineTo(tip, 0); g.lineTo(tip + 10, -15); g.fill();
      g.fillStyle = '#2a1c3a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `23px ${TITLE}`; g.fillText(pt, 0, two ? -h + 8 : -33); if (two) { g.font = `800 14px ${TEXT}`; g.fillStyle = '#7a6a86'; g.fillText(en, 0, -h + 30); } g.restore();
    }
  }
  popsDraw(g) { const V = this.V; for (const q of this.pops) { const a = q.t < .2 ? back(q.t / .2) : 1, o = q.t > 1.15 ? (1.5 - q.t) / .35 : 1; g.save(); g.globalAlpha = clamp(o, 0, 1); g.font = `${q.size}px ${TITLE}`; const w = g.measureText(q.text).width / 2 + 30, m = clamp(V.sx(this.sim.p.x, this.sim.p.z), this.W * .2, this.W * .8), z = Math.max(1, this.zoom); g.translate(clamp(V.sx(q.ride ? this.sim.van.x + q.x : q.x, q.z), m - m / z + w, m + (this.W - m) / z - w), V.sy(q.z) - q.y - q.t * (q.size < 35 ? 80 : 26)); g.scale(a, a); g.rotate(-.04); this.big(g, q.text, 0, 0, q.size, q.col); g.restore(); } }
  big(g, text, x, y, size, col, align = 'center') { g.font = `${size}px ${TITLE}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#2a1238'; g.lineWidth = size * .2; g.strokeText(text, x, y + size * .05); g.fillStyle = col; g.fillText(text, x, y); }
  small(g, text, x, y, size, col, align = 'center') { g.font = `800 ${size}px ${TEXT}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(text, x, y); }

  hud(g, W, t) {
    const s = this.sim, p = s.p, T = this.T, red = s.phase === 'red' || s.phase === 'arrive';
    if (this.mode === 'over') return;
    // the light, always in sight
    g.save(); g.translate(W / 2, 62); g.scale(.98, .98); g.rotate(-Math.PI / 2); g.translate(0, 0); g.fillStyle = '#3a3a42'; g.fillRect(20, -3, 60, 6); PF.lamps(g, red ? 'red' : 'green', t); g.restore();
    // money and lights
    const pill = (x, w, al) => { g.fillStyle = 'rgba(42,18,56,.72)'; g.beginPath(); g.roundRect(al < 0 ? x : x - w, 22, w, 54, 27); g.fill(); };
    pill(24, 172, -1); g.fillStyle = '#ffc83d'; g.beginPath(); g.arc(52, 49, 17, 0, TAU); g.fill(); g.fillStyle = '#d99520'; g.beginPath(); g.arc(52, 49, 12.5, 0, TAU); g.fill(); g.fillStyle = '#ffe28a'; g.font = `13px ${TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MT', 52, 50); g.font = `32px ${TITLE}`; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(String(Math.round(this.shown)), 80, 50);
    pill(W - 24, 190, 1); g.textAlign = 'right'; g.font = `28px ${TITLE}`; g.fillStyle = '#fff'; g.fillText(`${T.light} ${s.n}`, W - 46, 50);
    // bread being filled
    if (!p.inVan && s.stall.here && !p.took) {
      const V = this.V, z = Math.max(1, this.zoom), fx = clamp(V.sx(p.x, p.z), W * .2, W * .8), fy = V.sy(p.z) - 70, X = fx + (V.sx(p.x, p.z) - fx) * z, Y = Math.min(H - 14, fy + (V.sy(p.z) - fy) * z + 46), n = 6, w = 172; g.fillStyle = 'rgba(42,18,56,.8)'; g.beginPath(); g.roundRect(X - w / 2, Y - 26, w, 38, 19); g.fill();
      for (let i = 0; i < n; i++) { const x = X - w / 2 + 24 + i * 25, on = i < p.count, f = i === p.count ? (p.bread < 1 ? 0 : s.stall.serve) : 0; g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(x, Y - 7, 10, 0, TAU); g.fill(); if (on) { g.fillStyle = '#8d4d14'; g.beginPath(); g.arc(x, Y - 7, 10, 0, TAU); g.fill(); g.fillStyle = '#d98d2f'; g.beginPath(); g.arc(x - 1, Y - 8.4, 7, 0, TAU); g.fill(); } else if (f > 0) { g.strokeStyle = '#ffd23f'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(x, Y - 7, 8, -1.57, -1.57 + TAU * f); g.stroke(); } }
    }
    this.where(g, W, t);
    // jump hint while you learn
    if (!p.inVan && s.phase === 'green' && s.van.v > .8 && s.n < 5) { const dx = p.x - (s.van.x + PF.K.DOOR); if (Math.abs(dx) < 3.2 && p.z - s.van.z < 3) { const a = 1 + Math.sin(t * 16) * .07; g.save(); g.translate(W / 2, 178); g.scale(a, a); this.big(g, T.jump, 0, 0, 58, '#ffd23f'); g.restore(); } }
    if (this.banner) { const b = this.banner, a = back(b.t / .25), o = clamp((b.d - b.t) / .25, 0, 1); g.save(); g.globalAlpha = o; g.translate(W / 2, 158); g.scale(a, a); this.big(g, b.text, 0, 0, b.small ? 32 : 54, b.col || '#fff'); g.restore(); }
    if (this.touch) { const J = this.stick || { x: 0, y: 0 }; g.save(); g.globalAlpha = .45; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(130, H - 130, 74, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(130 + J.x * 46, H - 130 + J.y * 46, 32, 0, TAU); g.fill(); g.beginPath(); g.arc(W - 120, H - 130, 66, 0, TAU); g.stroke(); g.font = `22px ${TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T.jump.replace('!', ''), W - 120, H - 129); g.restore(); }
  }
  where(g, W, t) {   // arrows to the chapa, the stall and any motorbike you cannot see yet
    const s = this.sim, p = s.p, V = this.V; if (p.inVan || s.phase === 'miss') return; const edge = (x, z) => { const X = V.sx(x, z); return X < 30 ? -1 : X > W - 30 ? 1 : 0; };
    const tag = (side, y, col, draw, puls) => { const x = side < 0 ? 62 : W - 62, k = 1 + (puls ? Math.sin(t * 14) * .08 : 0); g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = col; g.strokeStyle = '#2a1238'; g.lineWidth = 4; g.beginPath(); g.moveTo(side * 54, 0); g.lineTo(side * 28, -24); g.lineTo(side * 28, 24); g.closePath(); g.stroke(); g.fill(); g.beginPath(); g.arc(0, 0, 36, 0, TAU); g.stroke(); g.fill(); draw(); g.restore(); };
    const e = edge(s.van.x + 1.5, s.van.z); if (e) tag(e, 300, s.phase === 'green' ? '#4be07a' : s.warned ? '#ffd23f' : '#fff', () => { g.scale(.21, .21); g.translate(0, 62); PF.vehicleSide(g, 'chapa', 0, 0, true); }, s.phase === 'green' || s.warned);
    if (!p.took && s.phase === 'red') { const f = edge(s.stall.x - .8, s.stall.z); if (f) tag(f, 560, '#fff', () => PF.bread(g, 4, 1.7)); }
    for (const m of s.motos) if (m.x > p.x) { const f = edge(m.x, m.z); if (f) tag(f, V.sy(m.z) - 40, '#ff5a3c', () => { g.scale(.36, .36); g.translate(0, 52); PF.moto(g, { ...m, x: 0, z: 5.5 }, { s: () => 1, sx: () => 0, sy: () => 0 }, t, 0); }, true); }
  }

  sign(g, x, y, k) {   // the name of the game, lettered like the stripe on the side of the chapa
    g.save(); g.translate(x, y); g.scale(k, k); g.rotate(-.035); g.fillStyle = 'rgba(30,10,40,.35)'; g.beginPath(); g.roundRect(-6, 10, 560, 150, 14); g.fill(); g.fillStyle = '#f7f4ea'; g.beginPath(); g.roundRect(-14, -4, 560, 150, 14); g.fill(); g.fillStyle = '#d3202f'; g.fillRect(-14, 17, 560, 108); g.fillStyle = '#ffc21f'; g.fillRect(-14, 10, 560, 5); g.fillRect(-14, 127, 560, 5);
    g.fillStyle = '#fff'; g.font = `96px ${TITLE}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('PONTO', 8, 74, 268); g.fillText('FINAL', 292, 74, 236); g.restore();
  }
  title(g, W, t) {
    const T = this.T, x = Math.max(44, W / 2 - 590), sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(42,14,56,.55)'); sh.addColorStop(.42, 'rgba(42,14,56,0)'); sh.addColorStop(.7, 'rgba(42,14,56,0)'); sh.addColorStop(1, 'rgba(42,14,56,.78)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
    this.sign(g, x + 10, 52, .98); g.save(); g.translate(x + 300, 199); g.rotate(-.035); this.big(g, T.sub, 0, 0, 34, '#ffe08a'); g.restore();
    // three steps
    const bx = Math.min(W - 44, W / 2 + 590) - 416; [T.how1, T.how2, T.how3].forEach((h, i) => { const y = 84 + i * 70; g.fillStyle = 'rgba(42,18,56,.74)'; g.beginPath(); g.roundRect(bx, y - 29, 416, 58, 29); g.fill(); g.fillStyle = ['#ff5a3c', '#ffd23f', '#4be07a'][i]; g.beginPath(); g.arc(bx + 31, y, 21, 0, TAU); g.fill(); g.fillStyle = '#2a1238'; g.font = `26px ${TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), bx + 31, y + 1); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `25px ${TITLE}`; g.fillText(h, bx + 66, y + 1, 336); });
    const a = 1 + Math.sin(t * 4.4) * .035; g.save(); g.translate(W / 2, H - 122); g.scale(a, a); this.big(g, this.touch ? T.play : T.keyplay, 0, 0, 50, '#ffffff'); g.restore(); this.small(g, this.touch ? T.touch : T.keys, W / 2, H - 74, 19, '#ffe9b8'); this.small(g, T.safe, W / 2, H - 42, 15, 'rgba(255,255,255,.86)');
    if (this.best) this.big(g, `${T.best}: ${this.best} MT`, bx + 208, 278, 24, '#fff'); this.small(g, T.by, W - 28, H - 36, 14, 'rgba(255,255,255,.8)', 'right'); this.small(g, T.map, W - 28, H - 18, 11, 'rgba(255,255,255,.7)', 'right'); this.buttons(g, W);
  }
  buttons(g, W) { const b = this.hit = [{ id: 'lang', x: 28, y: H - 60, w: 104, h: 40 }, { id: 'mute', x: 142, y: H - 60, w: 92, h: 40 }]; for (const q of b) { g.fillStyle = 'rgba(42,18,56,.8)'; g.beginPath(); g.roundRect(q.x, q.y, q.w, q.h, 20); g.fill(); } g.font = `19px ${TITLE}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = this.lang === 'pt' ? '#ffd23f' : 'rgba(255,255,255,.6)'; g.fillText('PT', 56, H - 39); g.fillStyle = this.lang === 'en' ? '#ffd23f' : 'rgba(255,255,255,.6)'; g.fillText('EN', 102, H - 39); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(78, H - 50, 2, 20); g.fillStyle = this.muted ? 'rgba(255,255,255,.5)' : '#fff'; g.fillText(this.T.m, 188, H - 39); if (this.muted) { g.fillRect(160, H - 40, 56, 3); } void W; }
  results(g, W, t) {
    const o = this.over, T = this.T, a = back(clamp(this.overT / .35, 0, 1)), sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(42,14,56,.86)'); sh.addColorStop(.5, 'rgba(42,14,56,.35)'); sh.addColorStop(.75, 'rgba(42,14,56,0)'); sh.addColorStop(1, 'rgba(42,14,56,.8)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, 74); g.scale(a, a); this.big(g, o.hungry ? T.r0 : T.missed, 0, 0, 52, '#fff'); g.restore(); this.small(g, o.hungry ? T.hungry2 : o.got ? T.missed2 : T.sooner, W / 2, 120, 21, '#ffe9b8');
    const n = Math.min(1, this.overT / .8), items = [[T.lights, Math.round(o.lights * n)], [T.got, Math.round(o.total * n)], [T.money, Math.round(o.money * n)]]; items.forEach(([l, v], i) => { const x = W / 2 + (i - 1) * 190; g.fillStyle = i === 2 ? '#d3202f' : 'rgba(58,26,80,.92)'; g.beginPath(); g.roundRect(x - 84, 150, 168, 104, 18); g.fill(); g.fillStyle = '#fff'; g.font = `56px ${TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(v), x, 192); this.small(g, l, x, 234, 17, 'rgba(255,255,255,.9)'); });
    if (o.record && o.money) { const k = 1 + Math.sin(t * 9) * .05; g.save(); g.translate(W / 2, 292); g.scale(k, k); this.big(g, T.newbest, 0, 0, 36, '#ffd23f'); g.restore(); } else this.small(g, `${T.best}: ${this.best} MT`, W / 2, 286, 19, '#fff');
    const b = 1 + Math.sin(t * 5) * .04; g.save(); g.translate(W / 2, H - 42); g.scale(b, b); this.big(g, T.again + (this.touch ? '' : this.lang === 'pt' ? ' (Espaço)' : ' (Space)'), 0, 0, 40, '#fff'); g.restore(); this.buttons(g, W);
  }
};
// A pause counted in game time, so slow motion stretches it too.
function setTimeout0(game, s, f) { (game.later = game.later || []).push({ s, f, sim: game.sim }); }
const up = PF.Game.prototype.update; PF.Game.prototype.update = function (real, inp) { up.call(this, real, inp); if (this.later && this.mode !== 'pause') { const l = this.later; this.later = []; for (const q of l) { if (q.sim !== this.sim) continue; q.s -= Math.min(real, .05); if (q.s <= 0) q.f(); else this.later.push(q); } } };
})();
