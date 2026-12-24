// Ponto Final. The rules, with no drawing and no sound, so the game can also be played by a test script.
// x runs along the avenue in metres. The chapa drives towards smaller x (Mozambique drives on the left,
// so from the pavement its door side faces us and it goes from right to left). z runs from the
// middle of the avenue (0) over two lanes to the kerb (6.7) and the pavement (to 10.6).
PF.K = {
  LANE: [1.7, 5.0], KERB: 6.7, ZMAX: 10.5, ZMIN: 0.25,
  WALK: 5.4, SPRINT: 9.2, HEAT: 1.05, ACC: 46, STOP: 34, ZF: 0.72,
  JUMP: 5.3, GRAV: 17, LEAP: 1.5, BUFFER: 0.14,
  REACH: 2.05, REACHZ: 1.75, DOOR: -0.25,
  OPEN: 0.65, EACH: 0.72, MAXB: 6, PRICE: 5,
};
PF.VEH = {
  chapa:  { len: 4.7, wid: 1.72, h: 2.0 }, chapa2: { len: 4.7, wid: 1.72, h: 2.0 },
  hatch:  { len: 3.7, wid: 1.6, h: 1.45 }, sedan: { len: 4.4, wid: 1.65, h: 1.42 },
  pickup: { len: 4.9, wid: 1.7, h: 1.7 },  txopela: { len: 2.7, wid: 1.3, h: 1.75 },
};

PF.Sim = class {
  constructor(seed) {
    this.rng = new PF.Rng(seed || 7); this.ev = []; this.t = 0; this.n = 0; this.money = 0; this.total = 0;
    this.dry = 0; this.kind = 0; this.phase = 'arrive'; this.lamp = 'red'; this.cars = []; this.motos = []; this.peds = []; this.props = [];
    this.van = this.car('chapa', 40, 1, 0); this.van.hero = true; this.van.v = 13;
    this.p = { x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, heat: 0, face: -1, stumble: 0, safe: 0, buf: 0, air: false, leap: false, inVan: true, count: 0, bread: 0, step: 0, jumpT: 9 };
    this.nextLight(); this.ride();
  }
  emit(k, o) { this.ev.push(Object.assign({ k }, o)); }
  car(kind, x, lane, hue) {
    const d = PF.VEH[kind];
    const c = { kind, x, lane, z: PF.K.LANE[lane], len: d.len, wid: d.wid, h: d.h, v: 0, v0: 10, a: 1.7, b: 4, s0: 1.1, hue: hue | 0, hold: 0, honk: 0, id: this.id = (this.id | 0) + 1 };
    this.cars.push(c); return c;
  }

  // How hard light number n is. All the tuning lives here.
  level(n) {
    const r = this.rng, k = Math.min(n - 1, 12), far = n >= 4 && n % 3 === 1;   // far: our chapa waits in the lane away from the kerb
    return {
      dist: Math.min(12.5 + k * 0.9 + r.r(-0.8, 0.8), 23) - (far ? 2.5 : 0),
      ahead: n < 3 ? 1 : r.i(1, 2),
      slack: r.r(n < 3 ? 1.4 : 0.5, 4.4 - k * 0.06) + (far ? 1.8 : 0),
      accel: Math.min(2.2 + k * 0.25, 4.8) * (far ? 0.62 : 1), hold: Math.max(0.1, 0.45 - k * 0.05),
      queue: n < 3 ? 0 : r.i(0, n < 6 ? 1 : 2),
      lane: far ? 0 : 1,
      motos: n < 2 ? 0 : n < 5 ? 1 : n < 9 ? 2 : 3,
      peds: Math.min(2 + (n >> 1), 6), props: n < 2 ? 0 : Math.min(1 + (n >> 2), 4),
    };
  }

  // Puts the next red light, its queue, the seller and the people on the avenue ahead, out of sight.
  nextLight() {
    const r = this.rng, K = PF.K; this.n++; const L = this.L = this.level(this.n), S = this.S = Math.min(this.van.x - 56, this.n > 1 ? this.S - 62 : 1e9);   // at least one real block further on
    this.J = [...(this.J || []).slice(-2), { S, n: this.n }];
    for (const c of this.cars) if (c !== this.van && c.x < this.van.x) { c.gone = true; c.v0 = 34; c.a = 9; }
    this.van.lane = L.lane; const kinds = ['hatch', 'sedan', 'pickup', 'txopela', 'hatch', 'chapa2'];
    const other = 1 - L.lane; let x = S + 0.7;
    for (let i = 0; i < L.ahead; i++) { const c = this.car(r.pick(kinds), 0, L.lane, r.i(0, 99)); c.x = x + c.len / 2; x += c.len + r.r(1, 1.5); c.a = Math.max(r.r(2, 2.6), L.accel); }
    this.stopX = x + this.van.len / 2;
    x = S + r.r(0.7, 2); const low = L.lane === 0 ? ['hatch', 'sedan', 'txopela', 'hatch'] : kinds, m = r.i(3, 5);
    for (let i = 0; i < m; i++) { const c = this.car(r.pick(low), 0, other, r.i(0, 99)); c.x = x + c.len / 2; x += c.len + r.r(1.2, r.n() < 0.35 ? 5 : 2.2); c.a = r.r(1.5, 2.2) * (L.lane === 0 ? .5 : 1); }
    const door = this.stopX + K.DOOR;
    if (L.lane === 0) {   // leave a gap in the near lane beside our door, wide enough to run through
      const near = this.cars.filter(c => c.lane === 1 && c.x < S + 40 && !c.gone).sort((a, b) => a.x - b.x); let edge = -1e9;
      for (const c of near) { const lo = c.x - c.len / 2, hi = c.x + c.len / 2; if (hi > door - .6 && lo < door + 2.4 && edge < door) { if (lo < door - 2.5) c.x = door - .7 - c.len / 2; else c.x = door + 2.5 + c.len / 2; } edge = -1e9; }
      let e = -1e9; for (const c of near) { if (c.x - c.len / 2 < e + .6) c.x = e + .9 + c.len / 2; e = c.x + c.len / 2; }
      for (const c of near) if (c.x - c.len / 2 < S + .5) this.cars.splice(this.cars.indexOf(c), 1);
    }
    for (const c of this.cars) if (c !== this.van && !c.gone && c.x < S + 40) c.still = true;
    this.follow = r.i(1, 3);
    this.stall = { x: door + L.dist, z: 8.55, queue: [], qt: 0, serve: 0, told: false };
    for (let i = 0; i < L.queue; i++) this.stall.queue.push({ look: r.i(0, 99), t: 1.5 });
    this.oldPeds = this.peds; this.oldProps = this.props;
    this.peds = this.peds.filter(p => p.x > S + 40); this.props = this.props.filter(p => p.x > S + 40);
    for (let i = 0; i < L.peds; i++) {
      const x = r.r(S - 4, this.stall.x + 16); const dir = r.n() < 0.5 ? -1 : 1;
      if (Math.abs(x - this.stall.x) > 3) this.peds.push({ x, z: r.pick([7.35, 8.3, 9.3, 10.2]) + r.r(-.15, .15), v: r.r(0.8, 1.5) * dir, look: r.i(0, 99), hit: 0, ph: r.r(0, 6) });
    }
    // People on the zebra crossing. They hurry off it just before the light changes, which is a hint for sharp eyes.
    this.cross = []; for (let i = 0; i < 5; i++) this.cross.push({ x: S - r.r(1.3, 3.9), z: r.r(-1, 8), v: r.r(0.8, 1.25) * (r.n() < 0.5 ? -1 : 1), look: r.i(0, 99), ph: r.r(0, 6) });
    let last = -99;
    for (let i = 0; i < L.props; i++) {
      const x = PF.lerp(door + 3.4, this.stall.x - 3.6, (i + r.r(.25, .75)) / L.props); if (x - last < 2.6) continue; last = x;
      const type = r.pick(['crate', 'puddle', 'hole', 'crate']);
      this.props.push({ type, x, z: type === 'hole' ? r.r(5.9, 6.4) : r.r(7.0, 8.9), r: type === 'puddle' ? 0.95 : 0.55, done: false });
    }
    this.T = Math.max(5, L.dist / 7 + K.OPEN + K.EACH + L.slack + L.queue * 0.8);
    this.motoT = []; for (let i = 0; i < L.motos; i++) this.motoT.push(r.r(0.8, this.T + 2.5));
    this.motoT.sort((a, b) => a - b); this.rt = 0; this.warned = false; this.gt = 0;
  }
  ride() { this.phase = 'arrive'; this.lamp = 'red'; this.p.inVan = true; this.van.v0 = 19; this.van.a = 6.5; this.van.b = 5; this.van.hold = 0; }

  leader(c) {
    let gap = 99, lv = c.v;
    for (const o of this.cars) if (o !== c && !o.gone && Math.abs(o.z - c.z) < 1.5 && o.x < c.x) { const g = c.x - o.x - (c.len + o.len) / 2; if (g < gap) { gap = g; lv = o.v; } }
    const front = c.x - c.len / 2;
    if (this.lamp === 'red' && !c.gone && front > this.S - 0.5) { const g = front - this.S + 0.5; if (g < gap) { gap = g; lv = 0; } }
    return [gap, lv];
  }
  drive(c, dt) {
    if (c.still) { if (this.lamp === 'red') { c.honk = Math.max(0, c.honk - dt); c.acc = 0; return; } c.still = false; }   // waiting at the light, keeping its gap
    let [gap, lv] = this.leader(c); const p = this.p, front = c.x - c.len / 2;
    c.honk = Math.max(0, c.honk - dt);
    // Everybody but our driver slows down for Zito. No one is ever hurt.
    let cap = c.v0;
    if (!p.inVan && p.y < 1 && Math.abs(p.z - c.z) < c.wid / 2 + 0.35 && p.x < front + 0.2 && p.x > front - 5 - c.v * 0.5) {
      if (!c.hero) cap = 2.2; if (c.v > 1 && c.honk <= 0) { c.honk = 1.2; this.emit('honk', { x: c.x, id: c.id, kind: c.kind }); }
    }
    const sst = c.s0 + Math.max(0, c.v * 0.55 + c.v * (c.v - lv) / (2 * Math.sqrt(c.a * c.b)));
    let acc = c.a * (1 - Math.pow(c.v / Math.max(cap, .5), 4) - Math.pow(sst / Math.max(gap, 0.12), 2));
    acc = PF.clamp(acc, -14, c.a); if (c.hold > 0) { c.hold -= dt; if (this.lamp === 'green') acc = Math.min(acc, 0); }
    c.acc = acc; c.v = Math.max(0, c.v + acc * dt); if (gap < 0.25) c.v = Math.min(c.v, lv);
    c.x -= c.v * dt; c.z = PF.damp(c.z, PF.K.LANE[c.lane], 1.8, dt);
  }

  step(dt, inp) {
    this.t += dt; const K = PF.K, p = this.p, van = this.van, r = this.rng;
    for (const c of this.cars) this.drive(c, dt);

    if (this.phase === 'arrive') {
      if (this.follow > 0 && van.x < this.S + 40) {   // cars that come up behind us
        let x = van.x + 14; for (let i = 0; i < this.follow; i++) { const c = this.car(r.pick(['hatch', 'sedan', 'pickup', 'txopela']), x, this.L.lane, r.i(0, 99)); c.v = van.v * .9; c.v0 = 12; c.a = 2; x += 9 + r.r(0, 4); } this.follow = 0;
      }
      if (van.x < this.S + 50 && van.v < 2.2) { this.phase = 'red'; this.rt = 0; van.v0 = 13; van.b = 3; this.emit('stop', { n: this.n }); }
    } else if (this.phase === 'red') {
      this.rt += dt;
      if (!this.warned && this.rt > this.T - 1.5) { this.warned = true; this.emit('warn', {}); }
      if (this.rt > this.T) {
        this.phase = 'green'; this.lamp = 'green'; this.gt = 0; van.a = this.L.accel; van.hold = this.L.hold + (this.kindNext ? 0.9 : 0);
        for (const c of this.cars) if (c !== van) c.v0 = 13; this.emit('green', { waits: this.kindNext }); this.waiting = this.kindNext; this.kindNext = false;
      }
    } else if (this.phase === 'green') { this.gt += dt; }
    if (this.phase === 'red' || this.phase === 'green') this.sell(dt);
    this.people(dt); this.bikes(dt);

    if (p.inVan) {
      p.x = van.x + K.DOOR; p.z = van.z + van.wid / 2 - 0.12; p.y = 0.42; p.vx = -van.v; p.vz = 0; p.face = -1; p.heat = 0;
      if (this.phase === 'red' && !p.count && (inp.x || inp.z || inp.jump)) {
        p.inVan = false; p.air = true; p.leap = false; p.vy = 2.6; p.vz = 3.4; p.vx = (inp.x || 0) * 4.5 - van.v; p.jumpT = 0; p.outT = 0; this.emit('out', {});
      } else if (this.phase === 'green' && van.v > 2) this.board(0);
    } else this.move(dt, inp);

    if (this.phase === 'miss') { this.mt += dt; }
    // Tidy up what is far behind.
    this.cars = this.cars.filter(c => c === van || (c.x < van.x + 60 && c.x > van.x - (c.gone ? 17 : 110)));
    if (this.phase === 'arrive') { this.peds = this.peds.filter(q => q.x < van.x + 30); this.props = this.props.filter(q => q.x < van.x + 30); }
  }

  move(dt, inp) {
    const K = PF.K, p = this.p, van = this.van; p.jumpT += dt; p.outT = (p.outT || 0) + dt;
    p.safe = Math.max(0, p.safe - dt); p.buf = inp.jump ? K.BUFFER : Math.max(0, p.buf - dt);
    let ix = inp.x || 0, iz = inp.z || 0; const m = Math.hypot(ix, iz); if (m > 1) { ix /= m; iz /= m; }
    if (this.phase === 'miss' || this.phase === 'over') { ix = 0; iz = 0; p.buf = 0; }
    if (p.stumble > 0) { p.stumble -= dt; ix *= 0.42; iz *= 0.42; p.heat = 0; }
    // Running straight builds up speed. A sharp turn or a bump costs it.
    const sp = Math.hypot(p.vx, p.vz), dot = sp > 1 && m > .2 ? (p.vx * ix + p.vz * iz) / (sp * Math.min(1, m)) : 1;
    if (m > .5 && dot > 0.3) p.heat = Math.min(1, p.heat + dt / K.HEAT); else if (!p.air) p.heat = Math.max(0, p.heat - dt * 5);
    const top = PF.lerp(K.WALK, K.SPRINT, PF.ease(p.heat)), tx = ix * top, tz = iz * top * K.ZF, grip = p.air ? 0.28 : 1;
    const go = (v, t) => { const a = (Math.abs(t) > .1 ? K.ACC : K.STOP) * grip * dt; return Math.abs(t - v) < a ? t : v + Math.sign(t - v) * a; };
    if (!(p.leap && p.air)) { p.vx = go(p.vx, tx); p.vz = go(p.vz, tz); }
    if (Math.abs(p.vx) > .6) p.face = Math.sign(p.vx);
    if (p.buf > 0 && !p.air && p.stumble < .15) {
      p.air = true; p.vy = K.JUMP; p.buf = 0; p.jumpT = 0; p.leap = false;
      // Jumping beside our own chapa becomes a leap for the door.
      const dx = p.x - (van.x + K.DOOR), dz = p.z - (van.z + van.wid / 2);
      if (this.phase === 'green' && Math.abs(dx) < 5 && dz > -.5 && dz < 3.2) { p.leap = true; p.vx = Math.min(p.vx, -4) - K.LEAP; if (dz > .5) p.vz = -2.6; p.vy = 4.6; }
      this.emit(p.leap ? 'leap' : 'jump', { x: p.x, z: p.z });
    }
    if (p.air) { p.vy -= K.GRAV * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.air = false; this.emit('land', { x: p.x, z: p.z, hard: p.leap }); if (p.leap) { p.stumble = .3; this.emit('almost', {}); } p.leap = false; } }
    p.x += p.vx * dt; p.z = PF.clamp(p.z + p.vz * dt, K.ZMIN, K.ZMAX);
    if (!p.air) { const d = Math.hypot(p.vx, p.vz) * dt; p.step += d; const st = 1.0 + p.heat * .55; if (p.step > st) { p.step -= st; this.emit('foot', { x: p.x, z: p.z, heat: p.heat }); } }
    this.solid(); this.door(dt);
  }

  trip(time, dir) {
    const p = this.p; if (p.safe > 0) return false;
    p.stumble = time; p.safe = time + 0.8; p.vx *= .25; p.heat = 0; if (dir) p.vz = dir * 4; return true;
  }
  solid() {
    const p = this.p, R = .26;
    for (const c of this.cars) {
      const hx = c.len / 2 + R, hz = c.wid / 2 + R * .8, dx = p.x - c.x, dz = p.z - c.z;
      if (p.y > c.h || Math.abs(dx) > hx || Math.abs(dz) > hz) continue;
      const px = hx - Math.abs(dx), pz = hz - Math.abs(dz);
      if (dx < 0 && px < .9 && c.v > 1.2) {     // nudged aside by a moving front bumper
        const d = dz >= 0 ? 1 : -1; if (this.trip(.35, d)) this.emit('bump', { x: p.x, z: p.z, car: true }); p.x = c.x - hx; p.vx = Math.min(p.vx, -c.v); p.z += d * .06; continue;
      }
      if (px < pz) { p.x = c.x + Math.sign(dx || 1) * hx; if (Math.sign(p.vx) !== Math.sign(dx)) { if (Math.abs(p.vx) > 6 && !p.air) this.emit('thud', { x: p.x, z: p.z }); p.vx = -c.v * (dx > 0 ? 1 : 0); p.heat *= .8; } }
      else { p.z = c.z + Math.sign(dz || 1) * hz; if (Math.sign(p.vz) !== Math.sign(dz)) p.vz = 0; }
    }
    const s = this.stall;   // the table is solid too
    { const dx = p.x - s.x, dz = p.z - s.z, hx = 1.05, hz = .55; if (Math.abs(dx) < hx && Math.abs(dz) < hz) { if (hx - Math.abs(dx) < hz - Math.abs(dz)) { p.x = s.x + Math.sign(dx || -1) * hx; p.vx = 0; } else { p.z = s.z + Math.sign(dz || 1) * hz; p.vz = 0; } } }
    for (const q of this.props) {
      if (q.done || p.y > .28 || Math.abs(p.x - q.x) > q.r + .12 || Math.abs(p.z - q.z) > q.r * .62 + .1) continue;
      q.done = true;
      if (q.type === 'puddle') { p.heat *= .35; p.vx *= .55; this.emit('splash', { x: q.x, z: q.z }); }
      else if (this.trip(.5)) this.emit('bump', { x: q.x, z: q.z, prop: q });
    }
    for (const q of this.peds) if (q.hit <= 0 && p.y < 1 && Math.abs(p.x - q.x) < .42 && Math.abs(p.z - q.z) < .36) {
      q.hit = 1.2; p.heat *= .35; p.vx *= .4; const d = p.z >= q.z ? 1 : -1; p.z += d * .2; p.vz = d * 2.5; this.emit('brush', { x: q.x, z: q.z, q });
    }
    for (const q of this.motos) {
      const dx = Math.abs(p.x - q.x), dz = Math.abs(p.z - q.z);
      if (dx < 1.05 && dz < .48 && p.y < .9) { if (this.trip(.6, p.z >= q.z ? 1 : -1)) { q.wob = 1; this.emit('bump', { x: p.x, z: p.z, moto: true }); } }
      else if (!q.near && dx < .9 && dz < .95) { q.near = true; this.emit('near', { x: q.x, z: q.z }); }
    }
    p.z = PF.clamp(p.z, PF.K.ZMIN, PF.K.ZMAX);
  }

  sell(dt) {
    const s = this.stall, p = this.p, K = PF.K;
    if (s.queue.length) { const c = s.queue[0]; c.t -= dt; if (c.t <= 0) { s.queue.shift(); this.emit('served', { x: s.x - 1.5, z: s.z, look: c.look }); } }
    const here = !p.inVan && p.y < .3 && Math.abs(p.x - s.x) < 2.35 && p.z > 6.75 && this.phase !== 'miss';
    if (here && !s.told) { s.told = true; this.emit('order', { queue: s.queue.length }); }
    s.here = here;
    if (here && !s.queue.length && !p.took) {
      if (p.bread < 1) { p.bread += dt / K.OPEN; if (p.bread >= 1) { p.bread = 1; this.emit('open', {}); } }
      else if (p.count < K.MAXB) { s.serve += dt / K.EACH; if (s.serve >= 1) { s.serve = 0; p.count++; this.emit('badjia', { n: p.count }); if (p.count === K.MAXB) this.emit('full', {}); } }
    }
    if (!here && p.count > 0 && !p.took) { p.took = true; this.emit('took', { n: p.count }); }
  }

  door() {
    const p = this.p, van = this.van, K = PF.K; if (p.inVan || (this.phase !== 'red' && this.phase !== 'green')) return;
    const dx = p.x - (van.x + K.DOOR), dz = p.z - (van.z + van.wid / 2), ready = p.count > 0 || this.phase === 'green';
    if (p.outT > .5 && ready && dz > -.4) {
      if (p.leap && p.jumpT > .1 && dx < K.REACH && dx > -1.5 && dz < K.REACHZ) return this.board(1, Math.abs(dx));
      if (van.v < 1.6 && Math.abs(dx) < .75 && dz < .75) return this.board(1, 0);
    }
    if (this.phase === 'green' && van.v > 7.5 && p.x - van.x > 11 + p.heat * 2) { this.phase = 'miss'; this.mt = 0; van.v0 = 15; this.emit('miss', {}); }
  }
  board(ran, dx) {
    const p = this.p, v = this.van.v, n = p.count; p.inVan = true; p.air = p.leap = false; p.stumble = 0;
    const rank = !n ? 0 : v > 5.4 ? 3 : v > 2.6 ? 2 : 1, tip = [0, 0, 10, 25][rank], pay = n * PF.K.PRICE + tip;
    this.money += pay; this.total += n; this.done = (this.done | 0) + (n ? 1 : 0); this.dry = n ? 0 : this.dry + 1;
    this.kindNext = n >= 4;
    this.emit('board', { rank, n, tip, pay, v, dx: dx || 0, treat: this.kindNext, ran, fromX: p.x, fromZ: p.z, fromY: p.y });
    p.count = 0; p.bread = 0; p.took = false;
    if (this.dry >= 2) { this.phase = 'over'; this.emit('hungry', {}); return; }
    this.phase = 'leave'; this.lamp = 'green'; this.S0 = this.S; this.van.hold = 0; this.van.a = 5; this.van.v0 = 18;
    for (const c of this.cars) if (c !== this.van && c.x < this.van.x) { c.v0 = 26; c.a = 5; }
  }
  // Called by the game once the boarding moment has been seen.
  onward() { if (this.phase !== 'leave' || this.van.x > this.S0 - 3) return; this.nextLight(); this.ride(); }

  people(dt) {
    for (const q of this.peds) { q.hit = Math.max(0, q.hit - dt); if (q.hit < .7) { q.x += q.v * dt; q.ph += Math.abs(q.v) * dt * 4.6; } }
    const hurry = this.phase !== 'red' && this.phase !== 'arrive' || this.warned;
    for (const q of this.cross) {
      if (hurry) { const t = q.z < 3 ? -2.6 : 9; const v = Math.sign(t - q.z) * 2.8; if (Math.abs(t - q.z) > .2) { q.z += v * dt; q.ph += dt * 13; q.v = v; } }
      else { q.z += q.v * dt; q.ph += dt * 5; if (q.z > 9 || q.z < -2.4) q.v *= -1; }
    }
  }
  bikes(dt) {
    const time = this.phase === 'red' ? this.rt : this.phase === 'green' ? this.T + this.gt : -1, p = this.p;
    if (time >= 0 && this.motoT.length && time > this.motoT[0]) {
      this.motoT.shift(); const between = this.L.lane === 0 ? this.rng.n() < .65 : this.rng.n() < .25;
      const m = { x: p.x + 24, z: between ? 3.35 : 6.42, v: this.rng.r(8.6, 10.6), look: this.rng.i(0, 99), wob: 0, id: this.id = (this.id | 0) + 1 };
      this.motos.push(m); this.emit('moto', { x: m.x, id: m.id });
    }
    for (const m of this.motos) { m.x -= m.v * dt; m.wob = Math.max(0, m.wob - dt); if (this.lamp === 'red' && m.x < this.S + 6 && m.x > this.S - 2) m.v = Math.max(m.x < this.S + 1.2 ? 0 : 1.5, m.v - 14 * dt); else m.v = Math.min(10.5, m.v + 5 * dt); }
    this.motos = this.motos.filter(m => m.x > p.x - 45 && m.x < p.x + 50);
  }
};
